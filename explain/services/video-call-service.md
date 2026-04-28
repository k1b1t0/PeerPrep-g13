# Video Call Service

**Chức năng chính**: Cho phép hai người nói chuyện mở Camera/Mic trực tiếp bên trong giao diện viết code giúp rèn kĩ năng ứng xử Soft Skills y hệt vòng thi FAANG.

**Công nghệ sử dụng**:
- Node.js & Socket.io (Đứng vai trò báo hiệu điều hướng tín hiệu ban đầu - WebSocket).
- WebRTC (Web Real-Time Communication) & SDK Agora.

**Sự thật về cổng Call này (Data Flow P2P)**:
1. Thực chế Server này siêu nhẹ (nhẹ nhất hệ thống) gọi là **Signaling Server**. 
2. Chức năng Call Video băng thông truyền tải rất lớn, nếu luồn tín hiệu Audio/Video nặng mấy Megabyte/giây đi xuyên qua Server NodeJs thì Backend rớt mạng toàn bộ (Server sập). 
3. Bù lại công nghệ **WebRTC P2P (Mạng ngang hàng Peer-to-Peer)** được áp dụng. Server Port `8011` này chỉ là gã chỉ đường:
   - Client A gửi gói lệnh SDP (Thông tin về tui xài Browser gì, IP public router ra sao) qua Socket.IO tới cục Server 8011.
   - Server bảo: "Ê Client B, thằng A muốn kết nối, info nó đây". Client B nhận gói SDP sinh ra một gói Trả lời (Answer).
   - Server quăng Answer về cho A qua Socket. Nhờ giao thức ICE (Tìm lỗ hổng gỡ chặn Tường Lửa Firewall Router nhà mạng), hai cái Browser tự lén đục tường bắt tay thẳng vào nhau.
4. **Trao đổi tín hiệu**: Sau khi bắt tay, luồng Video/Mic của hai người truyền chéo nhau thẳng từ máy này qua máy kia trực tiếp (P2P), không đi ngang qua Service này nữa. Tiết kiệm tiền hóa đơn Data Server một cách thần kỳ.
