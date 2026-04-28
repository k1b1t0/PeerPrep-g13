# Toàn Tập: Công Nghệ Đằng Sau Phòng Code Mượt (Code Room)

Phòng lập trình (Collaboration Room) là tính năng cốt lõi và phức tạp nhất của hệ thống PeerPrep. Thay vì liên tục gửi nguyên toàn bộ mớ chuỗi văn bản code lên server, siêu phẩm ra đời bằng cách kết hợp hoàn hảo hệ sinh thái bộ 3 "thần thánh": **Yjs**, **CRDT** và **Monaco Editor**. 

Dưới đây là một bài phân tích chuyên sâu (Deep-dive) giải đáp các thắc mắc và đi sâu vào mã nguồn (Source code) thực tế.

---

## 1. Yjs là gì? Có tác dụng gì, đóng gói ra sao?

- **Khái niệm**: Yjs là một thư viện Framework chuyên biệt dùng để dựng các ứng dụng chia sẻ trạng thái dùng chung (Shared State). Thuật toán của nó vận hành Data dưới dạng cấu trúc đồng bộ phi tập trung.
- **Tác dụng thực chiến**: Yjs hô biến các biến bình thường thành biến chia sẻ. Thay vì biến `const a = "Hello"` nằm chết ở một browser, Yjs đóng bọc nó thành cấu trúc ảo `Y.Text()`. 
**Bạn thắc mắc: "Nghĩa là cả nội dung phòng code chỉ là 1 cái `Y.Text()` thôi chứ gì?"** 
-> Đúng vậy! Toàn bộ chục ngàn dòng code của phòng thi thực chất chỉ gán chung vào một đối tượng gốc `const yText = ydoc.getText("monaco")`. Khi có thay đổi, Yjs sinh ra một gói siêu nhỏ (Delta Vector) văng qua cáp Websocket, và tự chắp dán ráp vào màn hình người bên kia. Lập trình viên **không cần hiểu sâu toán học CRDT**, chỉ việc viện gọi các hàm của `Y.Text` là xong.

- **Các gói con đang cắm trong dự án và Trả lời câu hỏi `y-websocket`**:
  - `y-websocket`: Làm người lái đò cung cấp WebSockets giữa `Y.Doc` với Server. **Chính xác là ở 2 phía chỉ việc gọi Method của nó là có ngay dây mạng nối vào nhau**. Nó tự động hóa giao thức truyền tải cục nhị phân mượt mà.
  - `y-monaco`: Cái Adapter buộc dây xích cái Vùng nhớ tự thân của màn hình Monaco kéo chập dính với đối tượng `Y.Text`.
  - `y-mongodb-provider` (Ở Server Backend): **Đúng như bạn hiểu**, hễ có Delta trượt qua, Mongoose sẽ rẽ nhánh copy để cất ổ HDD (Log của nhị phân). Nếu Máy chủ Cúp điện $\rightarrow$ Bật lại $\rightarrow$ Provider lôi cái đống Log đó bón lại cho Yjs $\rightarrow$ Text nguyên hình. Tính năng checkpoint hoàn hảo.

---

## 2. CRDT là gì? Sự kiện gõ truyền A-B hay A-collab-B?

- **CRDT (Conflict-free Replicated Data Type)** giúp tự hội tụ (Converge) kết quả khi 2 máy A và B edit cùng dòng mà KHÔNG bị lỗi conflict đè nhau, sửa sai lẹch hàng. Mọi kí tự đều được khắc ID cố định (Vector clock).
- Sự kiện gõ theo kiến trúc của ta là truyền kiểu **A $\rightarrow$ Collab Server $\rightarrow$ B** (Mô hình Client-Server dạng Star Topology, khác với WebRTC là A $\rightarrow$ thẳng B). Collab Server giữ nhiệm vụ chuyển tiếp (Relay) gói tin Delta vì nó cũng đang chạy thư viện `setupWSConnection` nội bộ để hứng, và đẩy cho các máy khác trong phòng, kèm theo khả năng gọi MongoDB lưu log.

---

## 3. Chuyện Monaco Render Chậm & Vụ dùng `useState`

Bạn thắc mắc: *"Tôi không hiểu lắm vụ `useState` làm Monaco chậm, tôi có sử dụng để lấy kết quả gửi cho execution mà?"*

Điểm chết người khi kết hợp React và Monaco Editor là **luồng Binding Value**. 
- Nếu bạn code kiểu React thông thường (Kiểu cùi bắp): 
  `<Editor value={sourceCode} onChange={(val) => setSourceCode(val)} />`
  $\rightarrow$ Điều này nghĩa là MỖI MỘT KÝ TỰ BẠN GÕ (60 phím/giây), React dính Re-render cả cây HTML DOM. Text càng dài, Virtual DOM của React bóp nghẹt Monaco, làm Editor giật đùng đùng.
- **Cách dự án này đang hoạt động với Yjs (Kiểu Chuyên Gia)**:
  Nhìn vào Component `<Editor />`, nó hoàn toàn **không truyền** thuộc tính `value={...}`. Text được giao quyền tự trị bằng `y-monaco` Adapter. Cập nhập Text hoàn toàn đi luồn cổng sau (Bypass React DOM), khung hình max 120 FPS.
- Việc bạn vẫn thấy `setSourceCode` thông qua `useState` (hoặc zustand) để lấy code gửi execution: Nó hoàn toàn hợp lệ vì bạn chỉ lấy Data dán vào trạng thái dự phòng, nhưng luồng gõ (Typing) không thông qua nó để chèn Render ngược lại vào Ô Monaco.

---

## 4. Xâu Chuỗi Bằng Nguồn Code Thực Tế (Source Code Review)

Dưới đây là phần giải thích chi tiết trích từ đúng đường dẫn File Source Code của Project mà bạn đã làm:

### BƯỚC 1: Kết nối Websocket bằng JWT Token (File: Backend `websocketServer.js`)
Tham số JWT token được bạn kẹp vào ngay URL đuôi khi trỏ mạng kết nối. Sự hay ho là gì? Cổng WebSocket rất khó cấu hình Header Authorization chuẩn như REST, nên kẹp trên dây URL Query.

Đường dẫn Backend: `/backend/collaboration-service/src/websocket/websocketServer.js`
```javascript
async handleConnection(ws, req) {
  // 1. Phân tích Token dính ở mông URL `...?token=eyJ...`
  // Middleware authenticateWebSocket sẽ decode nó bằng JWT_SECRET chung của User Service
  const authResult = await authenticateWebSocket(req);
  if (!authResult.success) {
    ws.close(config.WS_CLOSE_CODES.AUTH_FAILED); // Xịt token -> đá văng, cúp điện
    return;
  }
  const userId = authResult.userId;

  // 2. Tách tên Phòng `roomId` (vd: /room-123?... )
  const roomId = req.url.split("?")[0].slice(1);

  // ... (Check xem userId này có thuộc chủ nhân phòng hay không)

  // 3. Sử Dụng y-websocket CHUẨN: 1 DÒNG DUY NHẤT LÀ XONG
  // Biến setupWSConnection lấy thẳng từ ruột thư viện "@y/websocket-server/utils"
  setupWSConnection(ws, req, {
    docName: roomId, // Gom chung các sợi dây ws cùng roomId thành 1 mớ
    gc: true,        // Dọn dẹp rác bộ nhớ (Garbage collection)
  });
}
```

### BƯỚC 2: Khởi tạo Phép thuật Yjs tại React (File: Frontend `code-editor-panel.tsx`)
Xem cách bộ 3 thần thánh bắt tay nhau mà không kéo tụt hiệu năng của `<Editor />`

Đường dẫn Frontend: `/frontend/src/components/practice/code-editor-panel.tsx`
```typescript
useEffect(() => {
  // KHỞI TẠO 1: Lõi dữ liệu CRDT tự động
  const ydoc = new Y.Doc();

  // KHỞI TẠO 2: Gọi thằng môi giới y-websocket thả dây mạng cầu nối (Truyền JWT Token vào url)
  const wsUrl = "ws://localhost:8004";
  const roomWithToken = `${roomId}?token=${accessToken}`;
  const provider = new WebsocketProvider(wsUrl, roomWithToken, ydoc);

  // KHỞI TẠO 3: Khai báo cái gốc String đại diện "1 cái Text cho cả Phòng" 
  const yText = ydoc.getText("monaco");

  // KHỞI TẠO 4: Cái còng số 8 MonacoBinding. Buộc lõi Y.Text với Lõi UI của Editor
  // Biến `editorInstance.getModel()` là Object ruột của Editor VSCode
  // `provider.awareness` chính là tính năng bắt chuột Hover tên xanh xanh của bạn bè
  const binding = new MonacoBinding(
    yText,
    editorInstance.getModel()!,
    new Set([editorInstance]),
    provider.awareness,
  );

  // LƯU Ý VỤ Xài STATE: 
  // Rút chuỗi gán vào Zustand store ĐỂ CHUẨN BỊ GỬI RabbitMQ chạy Code
  // chứ Editor KHÔNG HỀ PHỤ THUỘC LUỒNG VALUE SOURCECODE NÀY.
  const onTextChange = () => setSourceCode(yText.toString());
  yText.observe(onTextChange); 
  
  return () => { binding.destroy(); ... } // Cleanup khi thoát trang
}, []);

// Ở Hàm Render, Component không hề có property `value={sourceCode}` (Néu có là giật đùng đùng)
return (
  <Editor
    language={monacoLanguage}
    onMount={handleEditorDidMount} // Chỉ lấy Instance Editor chọc ở ngoặc trên
  />
)
```

Chỉ cần đem những file và phân tích luồng đính kèm dòng Code này ra, khả năng đậu điểm Technical Depth (Độ sâu kĩ thuật) là tuyệt đối!
