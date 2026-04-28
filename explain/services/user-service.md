# User Service

**Chức năng chính**: Quản lý tài khoản, đăng kí, xác thực Email (OTP) và cung cấp cơ chế đăng nhập, Refresh token. Đóng vai trò Cổng Xác Thực (Gatekeeper) cấp phát Passport (JWT) cho các dịch vụ khác tin tưởng.

**Công nghệ sử dụng**:
- Node.js & Express.
- MongoDB: Lưu dữ liệu account bằng Mongoose.
- JWT (JSON Web Tokens) & bcrypt (băm mật khẩu).
- NodeMailer: Gửi OTP xác thực qua giao thức SMTP.

**Cấu trúc Cơ sở dữ liệu (User Model)**:
```javascript
{
  username: String (Độc nhất),
  email: String (Độc nhất),
  password: String (Đã băm bằng bcrypt - 10 rounds),
  role: String ('user' hoặc 'admin', mặc định là 'user'),
  verified: Boolean (Cờ đánh dấu đã xác nhận mail hay chưa),
  verificationCode: Number (Code OTP 6 số để kích hoạt ních),
  verificationCodeExpiry: Date (Hạn của OTP),
  verificationToken: String,
  resetPasswordToken: String,
  tokenVersion: Number (Dùng để kiểm soát tước quyền Refresh Token nếu user bấm Đăng xuất từ xa)
}
```

**Các API Data Flow quan trọng**:
- `POST /v1/register`: Body `{username, email, password}` -> Lưu user với cờ `verified=false`, mã băm bcrypt password, văng OTP qua email.
- `POST /v1/verify`: Body chứa mã OTP 6 số -> Đổi cờ `verified=true`.
- `POST /v1/login`: Body `{username, password}` -> Trả về Access Token (chuỗi trần JSON, hạn 5p). Set Header `Set-Cookie` chứa `refresh_token` (httponly cookie, hạn 7 ngày).
- `POST /v1/auth/refresh`: Client gửi kèm Cookie `refresh_token`. API giải mã cookie này, check `tokenVersion`. Trả ngược lại một Access Token mới. Tính năng này giải quyết bài toán: Không phải bắt người dùng đăng nhập lại mỗi 5 phút, nhưng vẫn giữ bảo mật token sinh ra sống ngắn để dù token rơi vào tay hacker cũng không dùng được lâu. Dịch vụ khác nhận token ngắn không cần lên Database check lại.
- Dịch vụ này còn xuất ra các Middleware chặn cửa cấp cho chính các route bên trong nó như `GET /v1/account` (Phải có bearer token ở Header). 
- **Lưu ý trong hệ Microservice:** User Service không cung cấp API chuyên để "Xác minh hộ" token (Token Verify API) cho các microservice khác gọi tới. Thay vào đó, nó chia sẻ cái chìa khoá `JWT_SECRET` sang file biến hệ thống `.env` của Collaboration, Matching, ... Để các bên kia tự dùng thư viện `jsonwebtoken` mà giải mã. Cách này tên là Stateless Auth, giảm băng thông nội bộ tuyệt đối.
