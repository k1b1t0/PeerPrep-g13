# Flows (Luồng Xử Lý Hệ Thống Chi Tiết)

## 1. Luồng Đăng nhập & Xác thực người dùng (Auth Flow)

Sử dụng JWT để cấp hộ chiếu (Token) đi qua mọi cửa:
1. **Đăng nhập**: Frontend gửi request `POST /v1/login` với chuỗi `username` và `password` chưa mã hóa lên cổng User Service.
2. User Service lục trong MongoDB bảng `users`, so sánh Password bằng hàm băm `bcrypt.compare()`.
3. Nếu đúng, Server trộn `username`, `role` sinh ra 2 Token nhờ thư viện `jsonwebtoken`: 
   - Một chuỗi `access_token` (Hạn 5 phút) -> quăng thẳng vào JSON `res.json({ token })`.
   - Một chuỗi `refresh_token` (Hạn 7 ngày) kèm Version Token -> Set vào HTTP Header `Set-Cookie` đính cờ HttpOnly. (Không thể bị lộ dù Frontend có nhiễm mã nguồn độc Javascript XSS cào cookie).
4. Frontend khi nhận được `access_token`, lưu tạm vào Memory hoặc biến zustand store. Khi đi gọi cổng dịch vụ khác, chèn chuẩn HTTP Header: `Authorization: Bearer <access_token>`.
5. Trong các route cần riêng tư của Collaboration hay Question, Middleware sẽ cắt phần `<access_token>` truyền vào hàm `jwt.verify(token, Secret)`. Nếu nó trả lỗi Expired (hết hạn), Frontend sẽ tự động lấy cái Cookie Refresh giấu ngầm quất lên API `POST /v1/auth/refresh` của User Service xin cái Token Access mới gán lại vào code.

## 2. Luồng gửi mã qua Email (Đăng Kí)

1. **Yêu cầu sinh mã**: User điền form đăng kí. Frontend văng `POST /v1/register` lên User Service.
2. **Cập nhật Database**: User service chèn bản ghi User vào Mongo, để cột `verified: false`. Đồng thời nó gen ngẫu nhiên 6 số OTP (ví dụ 123456) nhét xuống luôn. Cột ngày hết hạn OTP gắn = Giờ hiện hành + 1 tiếng.
3. **Phát thư (Nodemailer)**: User Service xài gói thư viện `nodemailer` mở luồng SMTP. Nó lấy cấu hình môi trường hòm thư quản trị (.env cất `EMAIL_USER` và App Password) xả email đi: "Chào bạn... OTP là 123456". Tác vụ này là bất đồng bộ (Await Promise), xong là nó nhả `200 OK` cho Frontend liền.
4. **Nhập mã**: Form hiển thị nhập 6 ô. User gõ gửi lên `POST /v1/verify`. Hệ thống Mongoose chọc xuống DB tìm User đó, lấy cái OTP trong DB đối chiếu với OTP request. Nếu khớp và `CurrentDate < ExpiryDate` -> update DB `verified: true`. Gửi trả token cho Frontend xem như đăng kí thành công và đăng nhập luôn.

## 3. Luồng Tương tác Frontend - Backend (API Gateway)

Thay vì Frontend có một cục chặn Gateway duy nhất đứng giữa. Dự án này cho phép Frontend gọi thẳng tới các cụm Port Microservice. Để định tuyến, Frontend NextJS dùng gói `axios` gói gọn lại hàm gọi (Interceptors) với `Proxy`. 
Nhưng để giải quyết bài toán UI thông minh: Không phải bốc dữ liệu rồi cắm Loading State chay liên tục, Frontend kết hợp chặt chẽ với:
- Khi bốc list câu hỏi từ Question Service (Port 8003) -> Nó xài React Query để nếu vừa qua 1 trang rồi back lại, dữ liệu lấy từ Cache hiện lên ngay lập tức mà không gọi làm phí tài nguyên mạng.
- Lúc Frontend submit chạy Code -> Gọi API tới Collaboration (Port 8004), nhưng mà để đợi câu trả lời, Frontend không Poll (gọi API hỏi đi hỏi lại "chạy xong chưa?"). Nó vứt tín hiệu đó và chuyển sang hứng sự kiện WebSocket để đợi tín hiệu bắn ngược lại.

## 4. Cách 2 Người Kết Nối và Cơ chế Đồng Bộ Code Thực (The Yjs & Monaco Magic)

Đây là điểm ăn tiền nhất nếu được hỏi kĩ trong phỏng vấn hệ thống Đồng tác giả. "Đừng trả lời chung chung là gửi Kafka rẹt rẹt, mà hãy đi sâu vào Websocket Protocol và thuật toán Yjs".

**Bước 1: Quá trình Ghép cặp (Phân phối Kafka)**
- Hai biến thể Client gọi Websocket lên Matching Service chốt kèo.
- Kèo khớp! Matching service tạo một cục JSON chứa `{tiêu chuẩn độ khó, topic, User1, User2}`. Nó bóp cò đưa gói tin vào mạng **Kafka (Message Broker)** ở lane tên là `match_topic`. Nó quên chuyện đó đi, không chờ kết quả.
- Ở một máy chủ xa hơn, Question Service đang lắng nghe bằng một Kafka Consumer ở `match_topic`. Vừa thấy tin nhắn lòi ra, nó query MongoDB lấy Random 1 tệp đề (ví dụ ID là `Q_001`). Xong nó đóng gói `{ User1, User2, QuestionID: Q_001 }` ấn vào làn Kafka tiếp theo tên là `room_creation_topic`. 
- Kế tiếp, Collaboration Service đang dòm lane này. Đớp được gói tin, nó gọi Mongoose ghi mẹo một cái Record vào bảng `rooms` với trạng thái mở, sinh ra 1 UUID. Dội ngược báo lại bằng chuỗi Kafka cuối về lại cho Matching Service, Matching cầm cục đó báo bằng SocketJS tới 2 Frontend của Client: "Chuyển trang nha anh em, URL `/room/<mã-vừa-tạo>`!". Trải nghiệm người dùng lúc này thấy màn chờ xoay xoay đổi xoẹt sang trang Code.

**Bước 2: Nối Cầu Websocket Phòng Lập Trình**
- Khi giao diện Browser của User A bắt đầu load trang có mã phòng UUID `ABCD`. Giao diện NextJS kích hoạt thư viện `y-websocket` mở cầu liên lạc đặc thù chọt thẳng Websocket (Port 8004) của Collaboration Service theo đường link: `ws://localhost:8004/ABCD?token=Mã_Access`
- Collaboration xác định đây đúng là 1 trong 2 chủ nhân, nó khởi động Object cấp Provider. Provider này là lõi kết nối, giữ State. Nếu Client B bị rớt mạng và vào lại, nó chọc WebSocket xin Provider bắn lại luồng Sync đầy đủ.

**Bước 3: Mối tình tay ba "Monaco Editor - Yjs - y-mongodb-provider"**
- Tác giả dự án không nhúng tay code một dòng Event Socket `onKeyPress` nào để gửi phiếm code lên cả! Thuật toán nằm ở gói `y-monaco`.
- **Phía Frontend**: Giao diện khởi tạo `MonacoEditor` (Lõi giống hệt VS Code cung cấp gợi ý, tô màu). Kèm theo một thực thể trừu tượng `Y.Doc` (Của thư viện Yjs). Cụ thể là biến `Y.Text('monaco')`. 
- Quá trình "Binding" (Buộc): Chức năng `MonacoBinding` được kích kích hoạt. Nó cột cái Data Model của màn hình Editor chập 1 vào dữ liệu `Y.Text`.
- **Cơ chế truyền dội**: User A bấm nút **Delete**. Monaco xóa 1 chữ "L". Cục y-Monaco liền bóc cái thao tác đó biến thành một Delta Vector vô hình (Ví dụ: `{ retain: 5, delete: 1 }`). Nó đẩy rạt cái Vector này qua dây cáp của cái cổng Cầu (Websocket Provider) ném về Server Node.js (Collab Port 8004) chứ không gửi cục String bự.
- **Phía Backend**: Server lúc này cũng giữ một bản `Y.Doc` chép trong bộ nhớ RAM, chạy thư viện Yjs của Node. Nhận được Delta, cái `Y.Doc` nhai nuốt cái Vector một cách chuẩn xác theo logic CRDT (CRDT Toán học giải quyết Conflict - Tức là dù 2 ông chém vào dữ liệu đồng thời thì Yjs giải quyết độ dời vị trí sao cho kết quả mã cuối hai ông giống hệt), rồi WebSocket Server đạn dội tiếp trạm Delta đã xử đẹp sang cho Client B.
- **Lưu dữ liệu dài hạn (Persistence)**: Nếu chỉ giữ bộ RAM Server chép CRDT thì sập điện phát mất hết code. Collaboration cài đặt thêm package `y-mongodb-provider`. Gói này núp ở gầm bàn, hễ yjs ở Server cứ dao động thay đổi bản ghi -> MongoDB Provider này lẳng lặng append cái cục Updates vào 1 Table Database `yjs_updates_collection`. Thế là không mất 1 miếng gạch nào của văn bản.

## Lợi ích chốt lại của luồng Code Sync này:
- Trình độ Kỹ thuật được đánh giá Master. Giải được độ trễ lag mạng: Delta đẩy đi chỉ cỡ 10 byte thay vì chuỗi Text 10,000 ký tự.
- Gõ song song: Xóa mờ cái gọi là thuật toán Khoá Tác (Lock/Unlock file). Cả Server và 2 Client tự resolve được mâu thuẫn kí tự trong một sát-na. Y hệt cách anh em Google Sheets hay Figma hoạt động.
