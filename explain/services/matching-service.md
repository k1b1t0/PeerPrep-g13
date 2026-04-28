# Matching Service

**Chức năng chính**: Là phòng đợi ghép người dùng vào cặp, dựa trên hai lựa chọn `topic` (chủ đề bài tập) và `difficulty` (độ khó).

**Công nghệ sử dụng**:
- Node.js.
- WebSockets (Socket.IO): Giao tiếp real-time hai chiều với Frontend.
- Redis (Sorted Set, Hash): In-memory database cấu trúc key-value dùng để chứa người chờ, kiểm soát Lock ngăn chặn trùng lặp ghép.
- Kafka: Gọi qua các service khác đằng sau.

**Cấu trúc CSDL tạm (Trong RAM của Redis)**:
Mặc dù không có Database cứng, Redis thiết kế cấu trúc rất hay gọn:
- `matching_queue`: Là một Sorted Set (ZSET) xếp hạng bằng cột Điểm (điểm là timestamp). Ai ấn "Find" trước điểm nhỏ sẽ ưu tiên ghép trước.
- `user:<socketId>`: Map Hash lưu tạm chứa `userId`, `topic`, `difficulty`. Rút phích cắm (disconnect) socket sẽ dựa vào cái hash này xóa khỏi hàng đợi ngay lập tức.
- `<matchId>`: Dữ liệu JSON chứa cặp vừa ghép thành công.
- `lock:matching_worker`: Khoá cơ học. Rất hay vì trên vi mô có nhiều instance Matching Service chung cụm chạy chéo, Set lock này để ngăn 2 con Worker cắn chung 1 người chờ.

**Các API Data Flow quan trọng**:
- Nhận event Socket: `matchStart` (Body `{topic, difficulty}`) -> Nhét User vào Sorted Set hàng chờ Redis.
- Bắn event Socket gửi cho client đang chờ theo tíc tắc: `matchCountdown` -> Cứ vòng 1 giây lại bắn về frontend số giây đếm ngược `59`, `58`...
- Bắn event Socket gửi kết quả: `matchSuccess` -> Nhả cái packet to đùng `{matchId, roomId, topic, difficulty, questionId, userId2}` báo rẽ trang.

**Luồng dữ liệu (Data Flow) Ghép Tham Lam (Greedy Match)**:
- Người A gõ tìm "Dễ", Topic "Tree". B vào Redis ZSET chờ.
- Vòng lặp siêu nhỏ (Worker) chạy lặp vô tận bằng hàm `setInterval(1 sec)`: 
  1. Worker tranh cài Distributed Lock Redis `SETNX`. Trúng khóa mới được xử lý.
  2. Bốc tất cả user từ vòng chờ (ZSCAN). Hàm Match chạy $O(N^2)$ quy mô nhỏ để ghép 2 Object thoả điều kiện: `A.topic == B.topic` (Hoặc 1 trong 2 có quyền wildcard 'all').
  3. Ghép dính! Bốc 2 người đó ra khỏi ZSET (Hủy hàng chờ).
  4. Đẩy JSON sự kiện `{topic, difficulty}` vào Message Broker lane `match_topic`. Giao việc tìm đề và tạo phòng cho ngõ khác làm, còn Worker đi ghép cặp rỗng mới, tối giản thời gian chờ trên server Socket.
