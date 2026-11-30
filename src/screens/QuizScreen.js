
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';

import {
  getQuestionsByExam,
  createAttempt,
  saveAnswer,
  submitAttempt,
} from '../services/quizService';

import {
  colors,
  spacing,
  radius,
  shadows,
} from '../theme';

import AppText from '../components/common/AppText';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';

export default function QuizScreen({
  exam,
  userId = 1,
  onFinish,
  onBack,
}) {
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

  // Khởi tạo bài thi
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

  const answeredCount = Object.keys(answers).length;
  const selectedAnswer = currentQuestion
    ? answers[currentQuestion.id]
    : null;

  const progress = questions.length > 0
    ? ((currentIndex + 1) / questions.length) * 100
    : 0;

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  // Chọn đáp án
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
      setError(err.message);
    }
  }

  // Nộp bài
  async function handleSubmit(isAutoSubmit = false) {
    if (submitting || !attemptId) return;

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
      setError(err.message);
      console.error('Submit error:', err);
    }
  }

  // Loading
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <AppText style={styles.loadingText}>
          Đang chuẩn bị đề thi...
        </AppText>
      </View>
    );
  }

  // Error
  if (error) {
    return (
      <View style={styles.center}>
        <AppText style={styles.error}>
          {error}
        </AppText>

        <Button onPress={onBack}>
          Quay lại
        </Button>
      </View>
    );
  }

  if (!currentQuestion) return null;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={onBack}
              style={styles.exitButton}
            >
              <Text style={styles.exitText}>
                ← Thoát
              </Text>
            </TouchableOpacity>

            <View>
              <AppText variant="title">
                {exam.title}
              </AppText>

              <AppText variant="caption">
                Bài kiểm tra trắc nghiệm
              </AppText>
            </View>
          </View>

          <View
            style={[
              styles.timerCard,
              remainingTime <= 300 && styles.timerWarning,
            ]}
          >
            <Text style={styles.timerIcon}>◷</Text>

            <View>
              <AppText variant="caption">
                Thời gian còn lại
              </AppText>

              <Text style={styles.timer}>
                {formatTime(remainingTime)}
              </Text>
            </View>
          </View>
        </View>

        {/* TIẾN ĐỘ */}
        <Card padding={spacing.xl} style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <AppText variant="title">
              Tiến độ bài thi
            </AppText>

            <Badge variant="primary">
              {Math.round(progress)}%
            </Badge>
          </View>

          <View style={styles.progressInfo}>
            <AppText variant="caption">
              Câu {currentIndex + 1}/{questions.length}
            </AppText>

            <AppText variant="caption">
              Đã trả lời {answeredCount}/{questions.length}
            </AppText>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>
        </Card>

        {/* CÂU HỎI */}
        <Card padding={spacing.xxl} style={styles.questionCard}>
          <View style={styles.questionHeader}>
            <Badge variant="primary">
              CÂU HỎI {currentIndex + 1}
            </Badge>

            <AppText variant="caption">
              {currentQuestion.answers.length} lựa chọn
            </AppText>
          </View>

          <AppText variant="heading" style={styles.questionText}>
            {currentQuestion.content}
          </AppText>

          <View style={styles.answerList}>
            {currentQuestion.answers.map((answer, index) => {
              const isSelected = selectedAnswer === answer.id;

              return (
                <TouchableOpacity
                  key={answer.id}
                  activeOpacity={0.8}
                  style={[
                    styles.answer,
                    isSelected && styles.selectedAnswer,
                  ]}
                  onPress={() => handleSelectAnswer(answer.id)}
                  disabled={submitting}
                >
                  <View
                    style={[
                      styles.answerLetter,
                      isSelected && styles.selectedLetter,
                    ]}
                  >
                    <Text
                      style={[
                        styles.answerLetterText,
                        isSelected && styles.selectedLetterText,
                      ]}
                    >
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>

                  <AppText
                    style={[
                      styles.answerText,
                      isSelected && styles.selectedAnswerText,
                    ]}
                  >
                    {answer.content}
                  </AppText>

                  {isSelected && (
                    <Text style={styles.checkIcon}>
                      ✓
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* ĐIỀU HƯỚNG */}
        <View style={styles.navigation}>
          <Button
            variant="secondary"
            disabled={currentIndex === 0}
            onPress={() => setCurrentIndex(index => index - 1)}
          >
            ← Câu trước
          </Button>

          {currentIndex < questions.length - 1 ? (
            <Button
              onPress={() => setCurrentIndex(index => index + 1)}
            >
              Câu tiếp theo →
            </Button>
          ) : (
            <Button
              variant="primary"
              onPress={() => handleSubmit(false)}
              disabled={submitting}
            >
              Nộp bài
            </Button>
          )}
        </View>

        {/* DANH SÁCH CÂU HỎI */}
        <Card padding={spacing.xl} style={styles.questionList}>
          <View style={styles.questionListHeader}>
            <AppText variant="title">
              Danh sách câu hỏi
            </AppText>

            <AppText variant="caption">
              Chọn số câu để di chuyển
            </AppText>
          </View>

          <View style={styles.numberGrid}>
            {questions.map((question, index) => {
              const isAnswered = Boolean(answers[question.id]);
              const isCurrent = currentIndex === index;

              return (
                <TouchableOpacity
                  key={question.id}
                  style={[
                    styles.numberButton,
                    isAnswered && styles.answeredNumber,
                    isCurrent && styles.currentNumber,
                  ]}
                  onPress={() => setCurrentIndex(index)}
                >
                  <Text
                    style={[
                      styles.numberText,
                      isAnswered && styles.answeredNumberText,
                      isCurrent && styles.currentNumberText,
                    ]}
                  >
                    {index + 1}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotAnswered]} />
              <AppText variant="caption">Đã trả lời</AppText>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotUnanswered]} />
              <AppText variant="caption">Chưa trả lời</AppText>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotCurrent]} />
              <AppText variant="caption">Đang xem</AppText>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* MODAL XÁC NHẬN */}
      <Modal
        visible={showConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirm(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.confirmBox}>
            <View style={styles.confirmIcon}>
              <Text style={styles.confirmIconText}>?</Text>
            </View>

            <AppText variant="heading" style={styles.confirmTitle}>
              Xác nhận nộp bài
            </AppText>

            <AppText style={styles.confirmMessage}>
              Bạn có chắc chắn muốn kết thúc bài thi?
            </AppText>

            <View style={styles.confirmSummary}>
              <View>
                <AppText variant="caption">
                  Đã trả lời
                </AppText>

                <AppText variant="title">
                  {answeredCount}/{questions.length}
                </AppText>
              </View>

              <View>
                <AppText variant="caption">
                  Chưa trả lời
                </AppText>

                <AppText variant="title" color={colors.danger}>
                  {questions.length - answeredCount}
                </AppText>
              </View>
            </View>

            <View style={styles.confirmActions}>
              <Button
                variant="secondary"
                onPress={() => setShowConfirm(false)}
                disabled={submitting}
              >
                Tiếp tục làm
              </Button>

              <Button
                variant="primary"
                onPress={confirmSubmit}
                loading={submitting}
              >
                Xác nhận nộp
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    padding: spacing.xl,
  },

  loadingText: {
    color: colors.textSecondary,
  },

  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },

  exitButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  exitText: {
    color: colors.primary,
    fontWeight: '600',
  },

  timerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },

  timerWarning: {
    backgroundColor: colors.dangerLight,
    borderColor: colors.danger,
  },

  timerIcon: {
    fontSize: 25,
    color: colors.primary,
  },

  timer: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
    fontVariant: ['tabular-nums'],
  },

  progressCard: {
    marginBottom: spacing.xl,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  progressBar: {
    height: 9,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.full,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },

  questionCard: {
    marginBottom: spacing.xl,
  },

  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },

  questionText: {
    lineHeight: 36,
    marginBottom: spacing.xl,
  },

  answerList: {
    gap: spacing.md,
  },

  answer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  selectedAnswer: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 1.5,
  },

  answerLetter: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedLetter: {
    backgroundColor: colors.primary,
  },

  answerLetterText: {
    fontWeight: '700',
    color: colors.textSecondary,
  },

  selectedLetterText: {
    color: colors.textWhite,
  },

  answerText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
  },

  selectedAnswerText: {
    color: colors.primaryDark,
    fontWeight: '600',
  },

  checkIcon: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.primary,
  },

  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },

  questionList: {
    marginBottom: spacing.xl,
  },

  questionListHeader: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },

  numberGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },

  numberButton: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  answeredNumber: {
    backgroundColor: colors.successLight,
    borderColor: colors.success,
  },

  currentNumber: {
    borderWidth: 2,
    borderColor: colors.primary,
  },

  numberText: {
    color: colors.textPrimary,
    fontWeight: '600',
  },

  answeredNumberText: {
    color: colors.success,
  },

  currentNumberText: {
    color: colors.primary,
    fontWeight: '700',
  },

  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginTop: spacing.xl,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  legendDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
  },

  dotAnswered: {
    backgroundColor: colors.success,
  },

  dotUnanswered: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },

  dotCurrent: {
    backgroundColor: colors.primary,
  },

  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },

  confirmBox: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    padding: spacing.xxl,
    borderRadius: radius.xl,
    ...shadows.lg,
  },

  confirmIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },

  confirmIconText: {
    color: colors.warning,
    fontSize: 25,
    fontWeight: '700',
  },

  confirmTitle: {
    marginBottom: spacing.sm,
  },

  confirmMessage: {
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },

  confirmSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.background,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.xl,
  },

  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
});
