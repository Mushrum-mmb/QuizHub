
import { getDatabase } from './database';

export async function initializeDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT UNIQUE,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      duration INTEGER DEFAULT 30,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (subject_id)
        REFERENCES subjects(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      order_no INTEGER NOT NULL DEFAULT 1,

      FOREIGN KEY (exam_id)
        REFERENCES exams(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,

      FOREIGN KEY (question_id)
        REFERENCES questions(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      score REAL DEFAULT 0,
      correct_count INTEGER DEFAULT 0,
      total_questions INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'started',
      started_at TEXT DEFAULT CURRENT_TIMESTAMP,
      submitted_at TEXT,

      FOREIGN KEY (exam_id)
        REFERENCES exams(id),

      FOREIGN KEY (user_id)
        REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS attempt_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      selected_answer_id INTEGER,
      is_correct INTEGER DEFAULT 0,

      FOREIGN KEY (attempt_id)
        REFERENCES attempts(id)
        ON DELETE CASCADE,

      FOREIGN KEY (question_id)
        REFERENCES questions(id),

      FOREIGN KEY (selected_answer_id)
        REFERENCES answers(id),

      UNIQUE (attempt_id, question_id)
    );

    CREATE INDEX IF NOT EXISTS idx_exams_subject
      ON exams(subject_id);

    CREATE INDEX IF NOT EXISTS idx_questions_exam
      ON questions(exam_id);

    CREATE INDEX IF NOT EXISTS idx_answers_question
      ON answers(question_id);

    CREATE INDEX IF NOT EXISTS idx_attempts_user
      ON attempts(user_id);

    CREATE INDEX IF NOT EXISTS idx_attempt_answers_attempt
      ON attempt_answers(attempt_id);
  `);

  return db;
}
