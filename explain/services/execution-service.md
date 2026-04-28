# Execution Service

**Chức năng chính**: Xử lý việc biên dịch các dòng Code mà người dùng đẩy qua. Đây là con Worker ẩn danh, hoạt động ngầm (Back-channel), không cho Frontend biết trực tiếp địa chỉ cổng của nó.

**Công nghệ sử dụng**:
- Node.js (Worker Consumer).
- RabbitMQ: Hệ thống Message Queue ưu việt nhất cho mô hình Publisher-Consumer xử lý task rác/task nặng.
- HTTP Request (Gọi ra ngoài) sang cục Piston API chạy Local (Docker).

**Tại sao dùng RabbitMQ mà không phải HTTP trực tiếp? Piston API là gì?**
- Compiler Code là cực kỳ nặng CPU + khả năng gặp dính người dùng phá gõ `while(true)` sinh vòng lặp vô tận (Infinite Loop). Gọi API HTTP bắt Collaboration chờ sẽ đứt dây cáp mạng vì Request Timeout chết. Ném gói Code vào RabbitMQ ở Hàng đợi tên `job_execution_queue`, thợ giặt Execution Service rảnh lúc nào lấy dần lúc nấy.
- `Piston API`: Là 1 bộ Image Sandbox được đóng gói trong Docker-Compose cục bộ, cho phép run các code Python/C++/Java cách ly hoàn toàn với Core OS. Dù mã độc đánh lủng Piston thì Server mẹ cũng không sao.

**Chi tiết Luồng Biên Dịch (Data Flow)**:
1. **Push Job**: Collaboration vứt JSON vào RabbitMQ Lane `job_execution_queue`. Gói tin có: `{room_id, language, source_code}`.
2. **Tiêu thụ (Consume)**: Execution nghe tín hiệu từ Queue, xé bọc lấy `source_code`.
3. **Thực thi (Piston Run)**: Đội mũ gửi Request `POST http://piston-api:2000/api/v2/execute` văng qua container Piston kế bên máy. Kèm Timeout cực ngặt nghèo giới hạn max 10 giây (Tránh lặp vô hạn).
4. **Phản hồi (Webhook Callback)**: Piston nôn ra kết quả: Compile ra sao, In dòng Text console gì, Bị lỗi Runtime hay thoát chuẩn. Nhận String Error. Execution lập tức đâm ngược 1 cái dao HTTP REST Call về cổng cũ của Collaboration: `POST http://collaboration-service:8004/api/v1/code/execute-callback` body chứa `{room_id, output, isError}`. Queue giải phóng cái Tick xử lý xong, đi làm việc tiếp.
