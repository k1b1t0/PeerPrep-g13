# Question Service

**Chức năng chính**: Là kho lưu trữ, tra cứu và thuật toán lấy Random các bài tập lập trình cũng như hướng giải quyết. Tương tác trực tiếp bằng API REST hoặc hứng yêu cầu chọn đề từ Kafka.

**Công nghệ sử dụng**:
- Node.js & Express.
- MongoDB (Qua Mongoose): DB Document schema-less linh hoạt, gom chung 1 cụm DB độc lập tên `peerprepQuestionServiceDB`.
- Kafka (Message Broker).

**Cấu trúc Cơ sở dữ liệu (Schema)**:
Collection `questions`:
```javascript
{
  questionID: Number (ID tăng dần đánh dấu mặt tiền như Leetcode 1, 2, 3),
  title: String (Ví dụ "Two Sum"),
  difficulty: Enum ("Easy", "Medium", "Hard"),
  topic: Enum ("Array", "Tree", "Dynamic Programming"...),
  description: String (Đề văn bản Markdown/HTML),
  examples: Array of Objects [{input, output, explanation}],
  status: Enum ("Active", "Archived" - Dùng cơ chế xóa mềm Soft-delete)
}
```
Collection `solutions`:
- Cấu trúc y chang nhưng có thêm `code`, `language`, `timeComplexity`, `spaceComplexity` và cái khóa ngoại `questionID` chiếu ngược lên bảng câu hỏi mẹ. Một bảng ghép chung khóa kép Unique `{questionID, language}` để hạn chế 1 đề có 2 giải cùng ngôn ngữ Python.

**Các API Data Flow quan trọng**:
- REST Get List: `GET /v1/questions?status=Active` (Trả JSON array).
- REST Get Random: `GET /v1/questions/pick?topic=Array` (Trả nhanh 1 JSON Object cho trang Try It).
- Admin REST: `POST /v1/questions` (Tạo câu hỏi), `DELETE` (Lật ngược trạng thái `Archived`).

**Luồng dữ liệu (Data Flow) tích hợp Kafka Match**:
Thay vì Matching service gọi HTTP qua lạy lục xin 1 ID câu hỏi khiến nghẽn mạng đồng bộ. Nó dùng tư duy Async (Bất đồng bộ) Kafka.
1. Có một Listener của Kafka cài thường trực ngay khi Service này khởi động: `consumer.subscribe({ topic: 'match_topic' })`.
2. Khi Event `A và B ghép thành công với tiêu chuẩn Dễ - Array` chảy qua cuống họng Kafka. Listener túm lấy gói JSON đó.
3. Nodejs chọc thẳng xuống Database dùng ống lệnh ngầm Aggregation siêu ưu việt:
   ```javascript
   db.questions.aggregate([
      { $match: { difficulty: 'Easy', topic: 'Array', status: 'Active' } },
      { $sample: { size: 1 } } // Hàm Random bốc duy nhất 1 thẻ bài ra 
   ])
   ```
4. Tìm trúng câu hỏi số `Q_456`. Service chèn mã ID này vào Message khác vứt về cuống Kafka tiếp theo `question_topic` để đẩy quả bóng trách nhiệm tạo phòng cho gã khổng lồ Collaboration xử.
