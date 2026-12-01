
import { getDatabase } from '../database/database';

// 1. Lấy danh sách môn học
export async function getSubjects() {
  const db = await getDatabase();

  return await db.getAllAsync(`
    SELECT *
    FROM subjects
    ORDER BY name ASC;
  `);
}

// 2. Lấy danh sách đề thi theo môn học
export async function getExamsBySubject(subjectId) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `SELECT *
     FROM exams
     WHERE subject_id = ?
     ORDER BY id ASC;`,
    [subjectId]
  );
}

// 3. Lấy câu hỏi và đáp án của đề thi
// Không trả is_correct về giao diện
export async function getQuestionsByExam(examId) {
  const db = await getDatabase();

  const questions = await db.getAllAsync(
    `SELECT *
     FROM questions
     WHERE exam_id = ?
     ORDER BY order_no ASC, id ASC;`,
    [examId]
  );

  const result = [];

  for (const question of questions) {
    const answers = await db.getAllAsync(
      `SELECT id, question_id, content
       FROM answers
       WHERE question_id = ?
       ORDER BY id ASC;`,
      [question.id]
    );

    result.push({
      ...question,
      answers,
    });
  }

  return result;
}

// 4. Tạo lượt thi mới
export async function createAttempt(examId, userId) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `INSERT INTO attempts
     (exam_id, user_id, status)
     VALUES (?, ?, 'started');`,
    [examId, userId]
  );

  return result.lastInsertRowId;
}

// 5. Lưu đáp án người dùng chọn
export async function saveAnswer(
  attemptId,
  questionId,
  answerId
) {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO attempt_answers
     (attempt_id, question_id, selected_answer_id)
     VALUES (?, ?, ?)
     ON CONFLICT(attempt_id, question_id)
     DO UPDATE SET
       selected_answer_id = excluded.selected_answer_id,
       is_correct = 0;`,
    [attemptId, questionId, answerId]
  );
}

// 6. Nộp bài và tính điểm
export async function submitAttempt(attemptId) {
  const db = await getDatabase();

  const attempt = await db.getFirstAsync(
    `SELECT exam_id, status
     FROM attempts
     WHERE id = ?;`,
    [attemptId]
  );

  if (!attempt) {
    throw new Error('Không tìm thấy lượt thi.');
  }

  if (attempt.status === 'submitted') {
    throw new Error('Bài thi này đã được nộp trước đó.');
  }

  const totalResult = await db.getFirstAsync(
    `SELECT COUNT(*) AS total
     FROM questions
     WHERE exam_id = ?;`,
    [attempt.exam_id]
  );

  const totalQuestions = totalResult.total;

  const correctResult = await db.getFirstAsync(
    `SELECT COUNT(*) AS correct
     FROM attempt_answers aa
     INNER JOIN questions q
       ON aa.question_id = q.id
     INNER JOIN answers a
       ON aa.selected_answer_id = a.id
     WHERE aa.attempt_id = ?
       AND q.exam_id = ?
       AND a.is_correct = 1;`,
    [attemptId, attempt.exam_id]
  );

  const correctCount = correctResult.correct;
  const score = totalQuestions > 0
    ? Number(((correctCount / totalQuestions) * 10).toFixed(2))
    : 0;

  await db.runAsync(
    `UPDATE attempt_answers
    SET is_correct = CASE
        WHEN EXISTS (
        SELECT 1
        FROM answers a
        WHERE a.id = attempt_answers.selected_answer_id
            AND a.question_id = attempt_answers.question_id
            AND a.is_correct = 1
        ) THEN 1
        ELSE 0
    END
    WHERE attempt_id = ?;`,
    [attemptId]
    );

  await db.runAsync(
    `UPDATE attempts
     SET score = ?,
         correct_count = ?,
         total_questions = ?,
         status = 'submitted',
         submitted_at = CURRENT_TIMESTAMP
     WHERE id = ?;`,
    [score, correctCount, totalQuestions, attemptId]
  );

  return {
    attemptId,
    score,
    correctCount,
    totalQuestions,
    wrongCount: totalQuestions - correctCount,
  };
}

// 7. Lấy lịch sử thi của người dùng
export async function getAttemptHistory(userId) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `SELECT
       attempts.id,
       exams.title AS exam_title,
       subjects.name AS subject_name,
       attempts.score,
       attempts.correct_count,
       attempts.total_questions,
       attempts.status,
       attempts.started_at,
       attempts.submitted_at
     FROM attempts
     INNER JOIN exams
       ON attempts.exam_id = exams.id
     INNER JOIN subjects
       ON exams.subject_id = subjects.id
     WHERE attempts.user_id = ?
     ORDER BY attempts.id DESC;`,
    [userId]
  );
}

// 8. Lấy dữ liệu tổng quan Dashboard
export async function getDashboardStats(userId) {
  const db = await getDatabase();

  // Đếm số môn học
  const subjectResult = await db.getFirstAsync(`
    SELECT COUNT(*) AS total
    FROM subjects;
  `);

  // Đếm số bộ đề
  const examResult = await db.getFirstAsync(`
    SELECT COUNT(*) AS total
    FROM exams;
  `);

  // Thống kê lượt thi đã hoàn thành
  const attemptResult = await db.getFirstAsync(
    `SELECT
       COUNT(*) AS total_attempts,
       ROUND(AVG(score), 2) AS average_score
     FROM attempts
     WHERE user_id = ?
       AND status = 'submitted';`,
    [userId]
  );

  // Lấy 5 bài thi gần đây
  const recentAttempts = await db.getAllAsync(
    `SELECT
       attempts.id,
       exams.title AS exam_title,
       subjects.name AS subject_name,
       attempts.score,
       attempts.correct_count,
       attempts.total_questions,
       attempts.submitted_at
     FROM attempts
     INNER JOIN exams
       ON attempts.exam_id = exams.id
     INNER JOIN subjects
       ON exams.subject_id = subjects.id
     WHERE attempts.user_id = ?
       AND attempts.status = 'submitted'
     ORDER BY attempts.submitted_at DESC, attempts.id DESC
     LIMIT 5;`,
    [userId]
  );

  return {
    totalSubjects: subjectResult.total,
    totalExams: examResult.total,
    totalAttempts: attemptResult.total_attempts,
    averageScore: attemptResult.average_score ?? 0,
    recentAttempts,
  };
}
