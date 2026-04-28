# Kiến trúc Tổng thể Hệ thống PeerPrep

Dự án này là một ứng dụng Web hỗ trợ luyện tập phỏng vấn lập trình theo thời gian thực (như LeetCode nhưng dành cho 2 người làm chung). Hệ thống được thiết kế theo kiến trúc **Microservices**, chia nhỏ ứng dụng thành các dịch vụ độc lập để dễ bảo trì, mở rộng và đảm bảo lỗi rơi rớt cục bộ không làm chết toàn hệ thống.

## Danh sách Microservices

1. **User Service**: Quản lý và xác định danh tính (Authentication) người dùng.
2. **Matching Service**: Ghép cặp (Match) 2 người chờ có cùng tiêu chí (chủ đề, độ khó).
3. **Question Service**: Ngân hàng câu hỏi bài tập và đề xuất câu hỏi cho hệ thống.
4. **Collaboration Service**: Quản lý không gian làm chung ("phòng" hay room) để đồng bộ code thời gian thực.
5. **Execution Service**: Nhận đoạn code được gửi lên, yêu cầu API biên dịch và trả kết quả về.
6. **Video Call Service**: Hỗ trợ đàm thoại / video khi đang code chung.
7. **Piston API (Bên thứ 3)**: Môi trường đóng gói (Sandbox) dùng để thực thi code một cách an toàn mà không ảnh hưởng server thật, hỗ trợ nhiều ngôn ngữ lập trình.

*(Ngoài ra hệ thống còn dùng cơ sở hạ tầng như: MongoDB để lưu trữ dữ liệu chính, Redis để cache hàng đợi ghép cặp, RabbitMQ & Kafka/Zookeeper để làm Message Broker)*

## Cách Các Microservices Giao Tiếp (Inter-service Communication)

Một trong những câu hỏi phỏng vấn hay gặp nhất là: "Vì sao lại ứng dụng nhiều phương thức giao tiếp thay vì gọi API bình thường?". Trong hệ thống này, các hình thức giao tiếp được linh hoạt thay đổi tuỳ vào mục đích của dữ liệu:

1. **REST/HTTP (Đồng bộ - Synchronous)**
   - **Cách hoạt động:** Dịch vụ A gọi Dịch vụ B và chờ B trả lời mới đi tiếp (Request-Response).
   - **Tại sao dùng?** Cần cho các hoạt động lấy dữ liệu nhanh và cần kết quả ngay lập tức để xử lý tiếp (như lấy thông tin câu hỏi, gọi API execute code từ Code Engine).
   - **Ví dụ trong dự án:** Frontend gọi User Service để đăng nhập; Collaboration Service gọi Question Service để lấy thông tin bài tập hiện lên phòng.

2. **WebSockets (Thời gian thực - Real-time)**
   - **Cách hoạt động:** Giữ vững một liên kết hai chiều dài hạn liên tục mở giữa Server và Client, cả hai bên đều nói chuyện được lúc nào tuỳ thích, thay vì Client phải liên tục hỏi Server (Polling).
   - **Tại sao dùng?** Dùng cho trải nghiệm thời gian thực để thao tác cảm giác như đang gõ chung một máy. 
   - **Ví dụ trong dự án:** Đồng bộ code trong Collaboration Service; đếm ngược lúc đợi Match và thông báo Match thành công trong Matching Service.

3. **Message Broker bằng Kafka / Pub-Sub (Bất đồng bộ xử lý luồng sự kiện)**
   - **Cách hoạt động:** Dịch vụ A bắn một sự kiện (Event) vào Queue và quên nó đi, ai muốn nghe thì tự đến Queue lấy.
   - **Tại sao dùng?** Chống kẹt cổ chai (Decoupling). Nếu 1 khâu bị sập thì tin nhắn vẫn nằm đó, đợi hồi sinh đọc lại dọn dẹp tiếp.
   - **Ví dụ trong dự án (Luồng nối phòng Code):** 
     Matching Service báo "Đã tìm thấy 2 người -> bắn vào Topic A" -> Question Service nhận để lấy bài tập -> Bắn ra Topic B -> Collab Service nhận và tạo phòng Code -> Bắn ra Topic C báo tạo xong -> Matching Service gửi phản hồi lại cho 2 người kia vào phòng.

4. **Message Queue bằng RabbitMQ (Bất đồng bộ xử lý Tác vụ nặng)**
   - **Tại sao dùng?** Tương tự như trên nhưng RabbitMQ chuyên điều phối công việc tải nặng. Code Execution tốn tài nguyên (CPU), nếu ai cũng bấm Nút "Chạy Code" cùng lúc thì Server dễ "thở oxy". Nhét vào Queue để xếp hàng làm từ từ.
   - **Ví dụ trong dự án:** Collaboration gửi chuỗi code vào `job_execution_queue` trên RabbitMQ -> Execution Service cắn job -> Gửi qua Piston API -> Trả kết quả ngược lại cho Collaboration bằng Webhook.
