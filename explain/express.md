# Cẩm Nang Express.js Dưới Backend

Express.js là một Framework tiêu chuẩn công nghiệp nằm trên Node.js. Nó được sử dụng để lập trạm gác điều phối các `API Endpoints` của Microservices. Dưới đây là kiến trúc phân lớp chuẩn mực dùng trong dự án *PeerPrep*, lấy file gốc của **Collaboration Service** làm bài mổ xẻ mẫu.

---

## 1. Cơ cấu Lớp (Architecture Layers)
Cốt lõi để một Web Server không biến thành một đống bùng nhùng (Spaghetti Code) là chia thành 3 lớp hoạt động rõ ràng: `Router` (Tiếp Tân) $\rightarrow$ `Controller` (Kiểm Trưởng) $\rightarrow$ `Service / Manager` (Nhà Kho).

### a. Lớp Routing (Biển chỉ dẫn - `src/http/codeExecutionRoutes.js`)
Dùng `express.Router()` gác các vạch chỉ đường để bắt lấy các cú Request gọi trên Frontend ném xuống. 

```javascript
import express from "express";
const router = express.Router();

/**
 * PATH: POST /api/v1/code/submit-code
 * Mục đích: Nhận Cục Code từ Frontend gửi lên rồi đẩy cho RabbitMQ chạy giùm
 */
router.post("/submit-code", async (req, res) => {
  try {
    // 1. Phanh thây cái Body JSON từ NextJs thành 3 mảng biến
    const { room_id, language, source_code } = req.body;
    
    // ... Bắt đầu logic (Gọi Manager xủ lý)
    const job = { room_id, language, source_code };
    await sendJob(job); // <--- Gọi tầng Manager / Service xử lý giùm

    res.status(202).json({ message: "Job accepted" }); // Phản hồi "Tôi nhận đơn!"
  } catch (error) {
    res.status(500).json({ error: "Lỗi nội bộ Server" }); // Xảy ra cháy nổ, báo 500
  }
});
```

### b. Lớp Middleware (Bảo vệ Cổng - `src/middleware/auth.js`)
Bạn hãy nhìn kỹ cái URL của WebSockets không bao giờ dính được Header. Ta nhét Token dính ngay đuýt URL (`?token=XYZ`). Thì làm sao chặn cửa? Express có một lớp cắt ngang ở giữa gọi là **Middleware Hàm chặn cửa**.

```javascript
// Trích xuất từ websocketServer.js & auth.js
export const authenticateWebSocket = async (req) => {
  try {
    // 1. Chặt bay chuỗi Token khỏi đuôi URL "?token=ey..."
    const url = new URL(req.url, `http://${req.headers.host}`);
    const token = url.searchParams.get("token");

    if (!token) return { success: false, error: "Té ra ngoài, không thẻ Token!" };

    // 2. Gọi Thư viện JWT giải ngã bùa Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Chứng thư hợp lệ -> Cấp Căn cước công dân vào Phòng
    return { success: true, userId: decoded.id };
  } catch (error) {
    return { success: false, error: "Hết Hạn Mệnh Giá Token!" };
  }
};
```

### c. Lớp Service/Manager (Kỹ sư Máy - Trọng tâm Backend)
Đây là nơi thuật toán lên ngôi. Lớp này không dính vóc gì HTTP, nó là các hàm kết nối cơ sở DB Mongo, mở Socket hoặc ném hàng đợi RabbitMQ. Phân tách rõ ràng với tầng ngoài. Ở ví dụ dưới, nó cầm Cục tin gửi sang chuồng Thỏ RabbitMQ.

```javascript
// Trích xuất ruột Hàm sendJob gửi hàng
async function sendJob(job) {
  try {
    // Gọi thẳng cái Config của Máy RabbitMQ ra xài
    await rabbitmqManager.sendJob(job); 
  } catch (error) {
    console.log("Toang đường truyền ống RabbitMQ: ", error.message);
    throw error;
  }
}
```

---

## 3. Cách Express Kéo Cùng Lúc 1 Port Vừa HTTP Vừa WebSockets!
Rất nhiều Newbie nghĩ rằng: Express.js chỉ mở được luồng gửi/nhận `GET/POST` thôi chứ Cáp WebSockets phải mở số Port `8005` gì đó riêng. Không! Dự án này gắp 2 luồng dán chung vào cổng 8004 một cách đại tài.

**File `src/server.js`:**
```javascript
import express from 'express';
import http from 'http';
import webSocketServer from './websocket/websocketServer.js';

// 1. Cài đặt hệ điều hành HTTP chay bằng sức mạnh tay (Không xài tự động)
const app = express();
const httpServer = http.createServer(app); 

// 2. Chặn đánh dấu. Bảo bộ Cáp Dải WS (WebSocket thư viện `ws`) đâm xuyên vào cái cột thu lôi gốc httpServer kia. Nước giếng không phạm nước xông. 
webSocketServer.start(httpServer);

// 3. Khởi Dựng Toàn bộ hệ mạch dưới cái Cổng 8004
httpServer.listen(8004, () => {
   // Console ngầu lòi:
   console.log("REST API Server Express lên lửa trên cổng 8004");
   console.log("WebSocket Server bám mông ở đuôi ws://localhost:8004");
});
```
Nhờ mô thức chắp ngàm này, cổng 8004 ở `Collaboration Service` vừa có khả năng hứng `/api/v1/code/submit-code` (HTTP) mà vừa cho Frontend chọt đường ống Yjs 2 chiều qua link `ws://localhost:8004/ABCD`.
