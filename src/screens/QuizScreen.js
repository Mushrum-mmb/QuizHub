
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  getQuestionsByExam,
  createAttempt,
  saveAnswer,
  submitAttempt,
} from '../services/quizService';

export default function QuizScreen({ exam, userId = 1, onFinish, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptId, setAttemptId] = useState(null);
  const [remainingTime, setRemainingTime] = useState(
    (exam.duration || 30) * 60
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function startQuiz() {
      try {
        const data = await getQuestionsByExam(exam.id);

        if (data.length === 0) {
          throw new Error('Đề thi chưa có câu hỏi.');
        }

        const id = await createAttempt(exam.id, userId);

        if (mounted) {
          setQuestions(data);
          setAttemptId(id);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    startQuiz();

    return () => {
      mounted = false;
    };
  }, [exam.id, userId]);

  // Đồng hồ đếm ngược
  useEffect(() => {
    if (loading || !attemptId || submitting) return;

    const timer = setInterval(() => {
      setRemainingTime((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, attemptId, submitting]);

  const currentQuestion = questions[currentIndex];

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  async function handleSelectAnswer(answerId) {
    if (!currentQuestion || submitting) return;

    try {
      await saveAnswer(
        attemptId,
        currentQuestion.id,
        answerId
      );

      setAnswers((previous) => ({
        ...previous,
        [currentQuestion.id]: answerId,
      }));
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    }
  }

  async function handleSubmit(isAutoSubmit = false) {
    if (submitting || !attemptId) return;

    // Nếu người dùng nhấn nút nộp bài,
    // hiển thị hộp thoại xác nhận
    if (!isAutoSubmit) {
      setShowConfirm(true);
      return;
    }

    await confirmSubmit();
  }

  async function confirmSubmit() {
    if (submitting || !attemptId) return;

    try {
      setSubmitting(true);
      setShowConfirm(false);

      const result = await submitAttempt(attemptId);

      onFinish(result);
    } catch (err) {
      setSubmitting(false);
      setShowConfirm(false);

      console.error('Submit error:', err);
      Alert.alert('Lỗi', err.message);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Đang chuẩn bị đề thi...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.link}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentQuestion) return null;

  const selectedAnswer = answers[currentQuestion.id];
  const answeredCount = Object.keys(answers).length;

  
  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack}>
            <Text style={styles.link}>← Thoát</Text>
          </TouchableOpacity>

          <Text style={styles.timer}>
            {formatTime(remainingTime)}
          </Text>
        </View>

        {/* TÊN ĐỀ THI */}
        <Text style={styles.examTitle}>
          {exam.title}
        </Text>

        {/* TIẾN ĐỘ */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Câu {currentIndex + 1}/{questions.length}
          </Text>

          <Text style={styles.progressText}>
            Đã trả lời: {answeredCount}/{questions.length}
          </Text>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${
                  ((currentIndex + 1) / questions.length) * 100
                }%`,
              },
            ]}
          />
        </View>

        {/* NỘI DUNG CÂU HỎI */}
        <View style={styles.questionCard}>
          <Text style={styles.questionNumber}>
            CÂU HỎI {currentIndex + 1}
          </Text>

          <Text style={styles.question}>
            {currentQuestion.content}
          </Text>

          {currentQuestion.answers.map((answer, index) => {
            const isSelected = selectedAnswer === answer.id;

            return (
              <TouchableOpacity
                key={answer.id}
                style={[
                  styles.answer,
                  isSelected && styles.selectedAnswer,
                ]}
                onPress={() => handleSelectAnswer(answer.id)}
              >
                <Text
                  style={[
                    styles.answerText,
                    isSelected && styles.selectedAnswerText,
                  ]}
                >
                  {String.fromCharCode(65 + index)}. {answer.content}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ĐIỀU HƯỚNG */}
        <View style={styles.navigation}>
          <TouchableOpacity
            style={[
              styles.navButton,
              currentIndex === 0 && styles.disabledButton,
            ]}
            disabled={currentIndex === 0}
            onPress={() => setCurrentIndex(index => index - 1)}
          >
            <Text style={styles.navText}>
              Câu trước
            </Text>
          </TouchableOpacity>

          {currentIndex < questions.length - 1 ? (
            <TouchableOpacity
              style={styles.nextButton}
              onPress={() => setCurrentIndex(index => index + 1)}
            >
              <Text style={styles.submitText}>
                Câu tiếp theo →
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => handleSubmit(false)}
              disabled={submitting}
            >
              <Text style={styles.submitText}>
                Nộp bài
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* DANH SÁCH CÂU HỎI */}
        <View style={styles.questionList}>
          <Text style={styles.listTitle}>
            Danh sách câu hỏi
          </Text>

          <View style={styles.numberGrid}>
            {questions.map((question, index) => (
              <TouchableOpacity
                key={question.id}
                style={[
                  styles.numberButton,
                  answers[question.id] && styles.answeredNumber,
                  currentIndex === index && styles.currentNumber,
                ]}
                onPress={() => setCurrentIndex(index)}
              >
                <Text style={styles.numberText}>
                  {index + 1}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* HỘP THOẠI XÁC NHẬN NỘP BÀI */}
      {showConfirm && (
        <View style={styles.overlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>
              Xác nhận nộp bài
            </Text>

            <Text style={styles.confirmMessage}>
              Bạn có chắc chắn muốn nộp bài thi?
            </Text>

            <Text style={styles.confirmMessage}>
              Số câu đã trả lời: {answeredCount}/{questions.length}
            </Text>

            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowConfirm(false)}
                disabled={submitting}
              >
                <Text style={styles.cancelText}>
                  Tiếp tục làm
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={confirmSubmit}
                disabled={submitting}
              >
                <Text style={styles.confirmButtonText}>
                  {submitting ? 'Đang nộp...' : 'Xác nhận nộp'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 100,
  },

  confirmBox: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
  },

  confirmTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },

  confirmMessage: {
    fontSize: 15,
    color: '#64748B',
    marginBottom: 10,
  },

  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },

  cancelButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
  },

  cancelText: {
    color: '#334155',
    fontWeight: 'bold',
  },

  confirmButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#16A34A',
  },

  confirmButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  link: {
    color: '#4F46E5',
    fontWeight: 'bold',
  },
  timer: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  examTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    color: '#64748B',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 24,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4F46E5',
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  questionNumber: {
    color: '#4F46E5',
    fontWeight: 'bold',
    marginBottom: 12,
  },
  question: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 24,
  },
  answer: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    marginBottom: 12,
  },
  selectedAnswer: {
    backgroundColor: '#EEF2FF',
    borderColor: '#4F46E5',
  },
  answerText: {
    color: '#334155',
    fontSize: 16,
  },
  selectedAnswerText: {
    color: '#4338CA',
    fontWeight: 'bold',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
  },
  navButton: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  disabledButton: {
    opacity: 0.4,
  },
  nextButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
  },
  submitButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#16A34A',
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  navText: {
    color: '#334155',
    fontWeight: 'bold',
  },
  questionList: {
    marginTop: 28,
    marginBottom: 40,
  },
  listTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  numberGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  numberButton: {
    width: 42,
    height: 42,
    borderRadius: 9,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  answeredNumber: {
    backgroundColor: '#BBF7D0',
  },
  currentNumber: {
    borderWidth: 2,
    borderColor: '#4F46E5',
  },
  numberText: {
    fontWeight: 'bold',
    color: '#1E293B',
  },
  error: {
    color: '#DC2626',
  },
});
