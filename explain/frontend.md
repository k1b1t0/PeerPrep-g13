# Front-End (Web Client) - Góc Nhìn Chuyên Sâu Tác Giả Code Room

Vì trong CV bạn nhấn mạnh vào việc thực hiện tính năng Collaboration (Code chung + Video) và Code Execution, file này sẽ xoáy mạnh vào thiết kế và luồng đi thực tế của nhóm tính năng này dưới giao diện Frontend NextJS/React.

## 1. Trình biên tập mã Real-time (Monaco Editor & Yjs)
Thay vì code một Textarea nhàm chán, ứng dụng gắn động cơ **Monaco Editor** của thư viện `@monaco-editor/react`.

**Luồng khởi tạo tại `frontend/src/components/practice/code-editor-panel.tsx`:**
- React Hook `useEffect` đóng vai trò là hàm Boot (Khởi động). Nó lập tức chạy `const ydoc = new Y.Doc()` để tạo gốc rễ CRDT.
- `WebsocketProvider` được đánh thức để nối dây cáp mạng `ws://localhost:8004/<roomId>?token=...` thẳng về Server Collaboration. 
- Cuối cùng là móc nối dữ liệu: `MonacoBinding` được gọi để buộc sợi dây TextModel của Editor vào dữ liệu `Y.Text("monaco")`. 

**Ví dụ Code Khởi tạo:**
```javascript
// Bên trong file code-editor-panel.tsx
useEffect(() => {
  // 1. Dùng useRef để giữ bộ nhớ không kích hoạt render lại trang React.
  const ydoc = new Y.Doc();
  ydocRef.current = ydoc;

  // 2. Tạo kết nối Cáp mạng Websocket có JWT Token bảo mật
  const wsUrl = "ws://localhost:8004";
  const roomWithToken = `${roomId}?token=${accessToken}`;
  const provider = new WebsocketProvider(wsUrl, roomWithToken, ydoc);
  providerRef.current = provider;

  // 3. Khóa chặt văn bản gốc (CRDT) với Model của Monaco
  const yText = ydoc.getText("monaco");
  const binding = new MonacoBinding(
    yText,
    editorInstance.getModel()!, // Model trích ra từ Monaco Editor VSCode
    new Set([editorInstance]),
    provider.awareness // Tính năng bắt vị trí chuột của đồng đội
  );
  bindingRef.current = binding;

  return () => {
    // Dọn dẹp bộ nhớ RAM khi người dùng bấm Back khỏi phòng
    binding.destroy();
    provider.destroy();
    ydoc.destroy();
  };
}, [roomId, editorInstance]); // Chỉ chạy 1 lần khi phòng khởi chạy
```
**Bí quyết:** Sự vắng mặt của biến `value={text}` trong thẻ `<Editor />` là cố ý, giúp màn hình code chạy điên cuồng 60 FPS bởi vì React không hề bị gọi render lại khi Monaco bị gõ.

## 2. Giao tiếp với Execution Service
Bạn không mở luồng WebSocket để truyền lệnh chạy code. Khi người dùng ấn nút **"Run Code"**:
1. Client dùng thư viện Axios gọi `POST /api/v1/code/submit-code` đẩy thẳng lên **Collaboration Service**.
2. Sau đó mặc kệ đằng sau chạy ra sao, Client cài 1 hàm bắt sự kiện `message` trên cái Websocket cũ để chờ kết quả. Đây là thiết kế **Non-blocking (Không nghẽn)** cực kì xuất sắc.

**Ví dụ Code Nộp và Lắng nghe Kết quả:**
```javascript
// Hành động nộp code: Gọi qua api-client.ts (Dùng Axios)
const handleSubmitCode = async () => {
  // Nút Run code văng Request 1 chiều đi
  await axios.post('/api/v1/code/submit-code', { 
     room_id: roomId, 
     language: currentLanguage, 
     source_code: yText.toString() // Lấy văn bản thô từ yjs
  });
};

// Cài lưới hứng ở useEffect:
provider.ws.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  // Nếu tín hiệu loại văng về là Kết quả Execution
  if (message.type === "code-execution-result") {
      setExecutionResult(message.data); // Hiện bảng đen Console báo KQ
      setIsExecuting(false);            // Tắt vòng Loading xoay xoay
  }
});
```

## 3. Video Call (Agora RTC in React)
- Giống như việc chia để trị, Code text thì đi Websocket port 8004. Còn Call Camera, phòng xài `agora-rtc-react` đi chọc Signaling Server ở vương quốc WebRTC.
- Khi mount `<VideoCall />`, Micro/Camera được kích hoạt. SDK nhét Frame ảnh đi xuyên mạng lưới Peer 2 Peer (trực tiếp giữa 2 máy) chứ không hành xác băng thông cục bộ của con Nodejs Server. Chóng lag tuyệt đối.
