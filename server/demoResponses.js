
export function getDemoResponse(message) {
  const text = message.toLowerCase();

  if (
    text.includes("java") ||
    text.includes("hướng đối tượng") ||
    text.includes("oop")
  ) {
    return `Lập trình hướng đối tượng (OOP) là phương pháp lập trình tổ chức chương trình thành các đối tượng.

OOP có 4 tính chất chính:

1. Đóng gói (Encapsulation): Bảo vệ dữ liệu bên trong đối tượng.
2. Kế thừa (Inheritance): Cho phép lớp con kế thừa thuộc tính và phương thức từ lớp cha.
3. Đa hình (Polymorphism): Một phương thức có thể có nhiều cách triển khai.
4. Trừu tượng (Abstraction): Chỉ thể hiện những đặc điểm cần thiết và ẩn đi chi tiết phức tạp.

Ví dụ: Lớp Animal có phương thức makeSound(). Lớp Dog và Cat có thể triển khai phương thức này theo cách khác nhau.

Đây là nội dung minh họa trong Demo Mode của QuizHub.`;
  }

  if (
    text.includes("sai") ||
    text.includes("phân tích") ||
    text.includes("wrong")
  ) {
    return `PHÂN TÍCH KẾT QUẢ HỌC TẬP

Dựa trên dữ liệu bài thi minh họa:

- Bạn đã nắm được một phần kiến thức cơ bản.
- Một số câu hỏi cần ôn tập thêm.
- Nên tập trung vào việc hiểu bản chất thay vì chỉ ghi nhớ đáp án.

ĐỀ XUẤT:

1. Ôn lại các khái niệm quan trọng.
2. Xem lại lời giải của những câu trả lời sai.
3. Thực hành thêm một bài kiểm tra cùng chủ đề.

Đây là nội dung minh họa trong Demo Mode của QuizHub.`;
  }

  return `CHÀO MỪNG ĐẾN VỚI QUIZHUB AI!

Mình là trợ lý học tập của QuizHub.

Mình có thể hỗ trợ:
- Giải thích kiến thức và câu hỏi.
- Phân tích đáp án đúng và sai.
- Tổng hợp kết quả học tập.
- Đề xuất nội dung cần ôn tập.

Hiện tại ứng dụng đang sử dụng Demo Mode với nội dung minh họa.`;
}
