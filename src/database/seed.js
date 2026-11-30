
import { getDatabase } from './database';

export async function seedDatabase() {
  const db = await getDatabase();

  // 1. Tạo người dùng mẫu
  await db.runAsync(
    `INSERT OR IGNORE INTO users (id, username, email)
     VALUES (?, ?, ?)`,
    [1, 'student01', 'student01@quizhub.com']
  );

  // 2. Tạo môn học
  await db.runAsync(
    `INSERT OR IGNORE INTO subjects (id, name, description)
     VALUES (?, ?, ?)`,
    [1, 'Lập trình Java', 'Kiến thức cơ bản về Java']
  );

  await db.runAsync(
    `INSERT OR IGNORE INTO subjects (id, name, description)
     VALUES (?, ?, ?)`,
    [2, 'Cơ sở dữ liệu', 'Kiến thức SQL và Database']
  );

  // 3. Tạo đề thi
  await db.runAsync(
    `INSERT OR IGNORE INTO exams
     (id, subject_id, title, description, duration)
     VALUES (?, ?, ?, ?, ?)`,
    [1, 1, 'Đề thi Java cơ bản', 'Kiểm tra kiến thức Java', 30]
  );

  await db.runAsync(
    `INSERT OR IGNORE INTO exams
     (id, subject_id, title, description, duration)
     VALUES (?, ?, ?, ?, ?)`,
    [2, 2, 'Đề thi SQL cơ bản', 'Kiểm tra kiến thức SQL', 20]
  );

  // 4. Tạo câu hỏi
  const questions = [
    [1, 1, 'Java là ngôn ngữ lập trình thuộc loại nào?', 1],
    [2, 1, 'Từ khóa nào dùng để tạo lớp trong Java?', 2],
    [3, 2, 'SQL là viết tắt của cụm từ nào?', 1],
  ];

  for (const question of questions) {
    await db.runAsync(
      `INSERT OR IGNORE INTO questions
       (id, exam_id, content, order_no)
       VALUES (?, ?, ?, ?)`,
      question
    );
  }

  // 5. Tạo đáp án
  const answers = [
    [1, 1, 'Hướng đối tượng', 1],
    [2, 1, 'Hướng thủ tục', 0],
    [3, 1, 'Ngôn ngữ đánh dấu', 0],
    [4, 1, 'Ngôn ngữ truy vấn', 0],

    [5, 2, 'function', 0],
    [6, 2, 'class', 1],
    [7, 2, 'define', 0],
    [8, 2, 'object', 0],

    [9, 3, 'Structured Query Language', 1],
    [10, 3, 'Simple Question Language', 0],
    [11, 3, 'System Query Logic', 0],
    [12, 3, 'Standard Quick Language', 0],
  ];

  for (const answer of answers) {
    await db.runAsync(
      `INSERT OR IGNORE INTO answers
       (id, question_id, content, is_correct)
       VALUES (?, ?, ?, ?)`,
      answer
    );
  }

  return true;
}
