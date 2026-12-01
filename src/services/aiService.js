
const API_BASE_URL = 'http://192.168.171.128:3000';

/**
 * Kiểm tra kết nối AI Backend
 */
export async function checkAIConnection() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error('Không thể kết nối AI Backend.');
    }

    return data;
  } catch (error) {
    throw new Error(
      `Không kết nối được AI Backend: ${error.message}`
    );
  }
}

/**
 * Gửi tin nhắn đến AI Backend
 */
export async function sendAIMessage(message) {
  if (!message || !message.trim()) {
    throw new Error('Tin nhắn không được để trống.');
  }

  const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: message.trim(),
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'AI hiện không khả dụng.'
    );
  }

  return {
    reply: data.reply,
    mode: data.mode,
  };
}

/**
 * Phân tích kết quả bài thi
 */
export async function analyzeAttempt(attempt) {
  if (!attempt || !Array.isArray(attempt.questions)) {
    throw new Error('Dữ liệu bài thi không hợp lệ.');
  }

  const questionDetails = attempt.questions.map((item, index) => {
    return `
Câu ${index + 1}: ${item.question}
- Đáp án đã chọn: ${item.selectedAnswer || 'Bỏ trống'}
- Đáp án đúng: ${item.correctAnswer || 'Chưa có dữ liệu'}
- Kết quả: ${item.isCorrect ? 'Đúng' : 'Sai hoặc bỏ trống'}
`;
  }).join('\n');

  const prompt = `
Bạn là AI Study Assistant của ứng dụng QuizHub.

Hãy phân tích kết quả bài thi của học sinh bằng tiếng Việt.

THÔNG TIN BÀI THI:
- Môn học: ${attempt.subjectName}
- Đề thi: ${attempt.examTitle}
- Điểm số: ${attempt.score}/10
- Số câu đúng: ${attempt.correctCount}/${attempt.totalQuestions}
- Số câu sai hoặc bỏ trống: ${attempt.wrongCount}

CHI TIẾT CÂU TRẢ LỜI:
${questionDetails}

YÊU CẦU PHÂN TÍCH:

1. Đánh giá tổng quan kết quả.
2. Phân tích những kiến thức học sinh đã nắm vững.
3. Chỉ ra những câu trả lời sai hoặc bỏ trống.
4. Giải thích ngắn gọn vì sao đáp án đúng là chính xác.
5. Nhận diện những chủ đề học sinh cần ôn tập thêm.
6. Đề xuất hướng ôn tập phù hợp.

Trình bày rõ ràng bằng các tiêu đề và gạch đầu dòng.
Không tự tạo thêm dữ liệu ngoài thông tin được cung cấp.
Nếu thiếu dữ liệu, hãy nói rõ.
`;

  return await sendAIMessage(prompt);
}
