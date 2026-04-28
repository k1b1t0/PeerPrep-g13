# Collaboration Service

**Chức năng chính**: Trái tim cốt lõi của công năng phần mềm. Điều hành các phiên (Session) thời gian thực nơi hai người có thể cùng viết code trong 1 trình soạn thảo. Quản lý vòng đời phòng, tích hợp chạy code qua Execution Service và lấy thông tin câu hỏi.

**Công nghệ sử dụng**:
- Node.js & Express.
- WebSockets (thư viện `ws`).
- Yjs (CRDT Data Structure) & `y-mongodb-provider` để lưu trữ dữ liệu.
- Mongoose (MongoDB): Lưu thông tin meta của phòng.
- Kafka & RabbitMQ: Giao tiếp liên dịch vụ.

## Kiến trúc Hệ Thống (System Architecture)

Sơ đồ tổng quan về cách Collaboration Service giao tiếp với thế giới xung quanh:

```mermaid
graph TB
    Frontend[Frontend Application]
    CS[Collaboration Service]
    MS[Matching Service]
    QS[Question Service]
    ES[Execution Service]
    MQ1[Kafka Broker<br/>(Tạo phòng)]
    MQ2[RabbitMQ<br/>(Chạy Code)]
    MongoDB[(MongoDB)]

    Frontend -->|HTTP API| CS
    Frontend -->|WebSocket (Real-time Code)| CS
    MS -->|1. Bắn yêu cầu match| MQ1
    MQ1 -->|2. Lắng nghe| CS
    CS -->|4. Phản hồi phòng| MQ1
    MQ1 -->|5. Báo phòng thành công| MS
    CS -->|3. Gọi HTTP lấy nội dung câu hỏi| QS
    CS -->|Gửi Code| MQ2
    MQ2 -->|Xử lý Task mệt nhọc| ES
    ES -->|Gọi Callback báo hoàn tất code| CS
    CS -->|Lưu & Lấy dữ liệu Phòng| MongoDB
```

## Các luồng hoạt động (Hoạt động tuần tự theo Step)

### 1. Luồng tạo phòng (Room Creation Flow)

Được kích hoạt tự động theo sự kiện Event Driven khi việc Matching thành công để tạo cơ sở dữ liệu mở phòng không gian làm việc trước.

```mermaid
sequenceDiagram
    participant MS as Matching Service
    participant MQ as Kafka (MQ)
    participant CS as Collaboration Service
    participant DB as MongoDB

    MS->>MQ: Gửi Lệnh Set-up (room_creation_topic)
    MQ->>CS: Consumer nhận Job tạo phòng
    CS->>DB: Tạo Schema Room Document vào Collection 
    CS->>DB: Cắm cờ Khởi tạo Yjs document khởi đầu
    CS->>MQ: Quăng lại ID xác nhận (room_created_topic)
    MQ->>MS: Consumer nhận kết quả Room
    MS->>MS: Chuyển Routing Frontend của 2 Client nhảy trang
```

### 2. Luồng đồng bộ WebSocket (Collaboration Synchronization Flow)

Điểm nhấn xử lý Code liên tục không giật qua CRDT và WebSocket liên mạch:

```mermaid
sequenceDiagram
    participant Client1
    participant Client2
    participant WS as WebSocket Server
    participant YDoc as Yjs Document
    participant DB as MongoDB

    Client1->>WS: Request Connection + Kẹp JWT Token
    WS->>WS: Xác thực quyền & Check danh sách chủ phòng
    WS->>YDoc: Khởi động cây Yjs document trên RAM Server
    YDoc->>DB: Gọi Provider bốc dữ liệu checkpoint cũ
    DB-->>YDoc: Phản hồi Document
    YDoc-->>Client1: Truyền Sync State khơi mào cho Editor

    Client1->>YDoc: Thao tác gõ Code "Gán A = 5"
    YDoc->>DB: Persist Update (Ghi đè phần delta)
    YDoc->>WS: Broadcast Update lệch đẩy sang WS
    WS->>Client2: Sợi cáp đẩy thông báo nhúc nhích con trỏ tới Client2

    Client2->>YDoc: Gõ Code bù vào "Gán B = 10"
    YDoc->>DB: Persist update
    YDoc->>WS: Broadcast update
    WS->>Client1: Máy Client 1 rung lên nhúc nhích chữ ở chuột B
```

### 3. Luồng chạy Code (Tránh treo mạng khi dồn việc - Code Execution Flow)

Sử dụng Message Queue RabbitMQ giúp Server Collab không bị Crash vì lỗi quá tải CPU khi dịch thuật. 

```mermaid
sequenceDiagram
    participant Client
    participant CS as Collaboration Service
    participant MQ as RabbitMQ
    participant ES as Execution Service
    participant Piston as Piston API

    Client->>CS: POST /api/v1/code/submit-code
    CS->>Client: Broadcast báo "execution started" (Websocket) chờ loading
    CS->>MQ: Quăng cục Code vô Hàng đợi (job_execution_queue)
    MQ->>ES: Worker bốc hàng hút Code ra
    ES->>Piston: Post API gửi ngôn ngữ và chuỗi script 
    Piston-->>ES: Trả kết xuất Compile & System out
    ES->>CS: Gọi Callback báo hiệu webhook /api/v1/code/execute-callback
    CS->>Client: Cầm cái JSON đó ném Broadcast khoe qua WebSocket cho 2 tab tắt Vòng Xoay
```

---

**Cấu trúc Cơ sở dữ liệu (Schema)**:
Collection `rooms`:
```javascript
{
  roomId: String (UUID - mã phòng UUID),
  questionId: String (ID câu hỏi từ Question Service),
  userIds: Array of Strings (lưu 2 user ID được phép vào),
  programmingLanguage: String (ngôn ngữ mặc định, ví dụ 'python'),
  isActive: Boolean (phòng đang mở hay đóng),
  closedAt: Date (thời điểm đóng phòng)
}
```
*Lưu ý*: Text code (nội dung người dùng gõ) không lưu thẳng vào schema này. Nó được lưu ở một collection thứ 2 (bên trong MongoDB cùng Database cụm) do bộ đệm `y-mongodb-provider` rải nhện tự quản lý, nơi chứa các gói binary cập nhật (deltas update array) của thuật toán Yjs siêu tốc độ.

**Các API Data Flow quan trọng**:
- Lấy thông tin phòng qua REST API: `GET /api/v1/rooms/:roomId` (Client truyền Auth Token, Server lấy `roomId` check Token User xem `userId` có nằm trong mảng `userIds` phòng không rồi mới cấp JSON).
- Đổi ngôn ngữ lập trình: `PATCH /api/v1/rooms/:roomId/language` -> Nhận JSON `{"language": "javascript"}`. Khi API này gọi thành công, Service sẽ chủ động **Broadcast một thông báo Custom JSON** loại `language-change-notification` qua ngõ WebSocket để Client kia tự chỉnh thẻ màu Code Highlighting.
- Chạy code: `POST /api/v1/code/submit-code` -> Collab Service nhét Code vào rổ chờ RabbitMQ.
- Callback nhận kết quả Code: `POST /api/v1/code/execute-callback` (Được gõ mõ bởi Execution Service) -> Gọi thì nó broadcast tín hiệu loại `code-execution-result` nhả về kết quả Compile (lỗi vỡ mồm dòng 4 hay in ra 1 2 3) ngược về Websocket cho Client tự render.
