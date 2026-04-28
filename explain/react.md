# Cẩm nang Trả Lời React & NextJS trong Dự Án

File này tổng hợp các cú pháp (Syntax) cốt lõi của hệ sinh thái React Function Component. Nếu Interviewer hỏi "Em dùng hook nào, ở đoạn nào, vì sao?" thì trích ngay đống này ra:

## 1. Functional Component & Hooks
### a. `useState` (Cập nhật Trạng thái giao diện)
Dùng để nắm giữ các biến mà **nếu biến đó thay đổi, giao diện bắt buộc phải tải lại 1 cục nhỏ (Re-render)** để hiển thị hình vẽ mới.
- *Ví dụ ở Code Room*: Nút Bật/Tắt Loading xoay vòng lúc chạy code (`setIsExecuting`).
```typescript
import { useState } from "react";

// Trạng thái cắm điện của phòng code, lúc thì CONNECTING, lúc thì CONNECTED
const [connectionStatus, setConnectionStatus] = useState<ConnectionState>(
  ConnectionState.DISCONNECTED
);

// Sau khi WebSocket kết nối thành công:
provider.on("status", (event) => {
  if (event.status === "connected") {
    setConnectionStatus(ConnectionState.CONNECTED); // Gọi hàm này -> React vẽ huy hiệu Màu Xanh
    toast.success("Đã vào phòng Code");
  }
});
```

### b. `useEffect` (Quản lý Vòng đời & Tác vụ phụ)
Dùng để xử lý các phép toán "Ngoài luồng" (Side-effects) như: Tải dữ liệu API lần đầu tiên, Đăng ký mở WebHooks, gỡ Event Listeners.
```typescript
useEffect(() => {
  // KHỞI ĐỘNG (Did Mount): Hàm này gọi đúng 1 lần nếu array dependency [roomId] thoả mãn.
  console.log("Vừa nhảy trang vào Phòng!");
  const doc = new Y.Doc();

  // DỌN DẸP (Will Unmount): Cái Return trả về Hàm bên dưới siêu quan trọng.
  // Khi user nhảy trang bằng nút Back, React kích hoạt hàm Return này dọn rác cạn kiệt bộ nhớ.
  return () => {
    doc.destroy();
    console.log("Đã ngắt dây mạng chống rò rỉ Memory Leak");
  };
}, [roomId]); // <- Array Phụ Thuộc (Dependency Array)
```

### c. `useRef` (Tham chiếu tàng hình)
Dùng `useRef` để giữ lại mạng sống của dữ liệu suốt thời gian Component thở mà **bất chấp thay đổi giá trị cũng KHÔNG đánh sập React bằng việc kích hoạt vẽ (Re-render)**.
```typescript
// Bộ gõ Monaco biến đổi mảng Vector 60 lần / giây.
// Ta bắt buộc cất cái Máy Đào gốc vào cái Kho Tàng Hình `useRef`
const ydocRef = useRef<Y.Doc | null>(null);

// Ở useEffect:
ydocRef.current = new Y.Doc(); // Nạp đạn thoải mái nhưng màn hình React không lag!
```

## 2. Gọi API Bất đồng bộ (Axios / Fetch)
Trong thư mục `src/lib/api-client.ts`, dự án bọc gọn Axios thành một bộ súng phóng lựu xịn xò có tên `authRequest`.
Nếu Token JWT bị hết hạn sinh ra lỗi (Lỗi Lính Gác 401: Unauthorized), Axios tự động bắt chẹt lỗi, chui xuống hầm gọi API bốc cái Token khác thế vào rồi quất lại cú súng ngay và luôn mà mắt người dùng không hề nhận ra.

**Trích mẫu Code Request chuẩn chỉ của team:**
```typescript
export const collaborationAPI = {
  getRoomDetails: async (roomId: string): Promise<RoomDetailsResponse> => {
    // Dùng authRequest (có nhét kèm Token tự động vào Header)
    const res = await authRequest<RoomDetailsResponse>({
      method: "GET",
      url: `${apiConfig.collaborationService.baseURL}/api/v1/rooms/${roomId}`,
    });
    return res.data; // Bóc lấy Lõi Data trả cho UI
  }
};
```

## 3. Global State Management (Zustand & React Query)
- **Zustand**: *"Tôi có cái biến RoomID, Trạng thái đang Executing ở Component A, làm thế giời nào truyền cho Component Thanh Header ở góc tít màn hình?"* 
$\rightarrow$ `useCollaborationState()` và `useCollaborationActions()` ra đời. Lưu chung 1 biến số vào Mây, Component nào cần móc cái rế kéo xuống xài không cần ném `props` loằng ngoằng.
- **TanStack React Query**: Phép màu Cache (Bộ đệm). Khi user lướt tới list câu hỏi ở trang Question, nó bốc API dán lên UI. Nhưng 5 giây sau user Back trang ra lại, React Query tự ném Cache ra màn hình cái *BỤP* thay vì làm 1 tràng vòng xoay bóp nghẽn đường truyền Backend 1 lần nữa.
