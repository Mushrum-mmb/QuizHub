
import React, { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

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

import { getAttemptForAI } from '../services/quizService';
import { analyzeAttempt } from '../services/aiService';

export default function ResultScreen({
  result,
  onBack,
  onHistory,
}) {
  const {
    score,
    correctCount,
    totalQuestions,
    wrongCount,
  } = result;

  // AI states
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  // Tính tỷ lệ trả lời đúng
  const percentage = totalQuestions > 0
    ? Math.round((correctCount / totalQuestions) * 100)
    : 0;

  // Đánh giá kết quả
  const getPerformance = () => {
    if (percentage >= 80) {
      return {
        label: 'Xuất sắc',
        variant: 'success',
        message: 'Bạn đã hoàn thành bài thi rất tốt!',
      };
    }

    if (percentage >= 60) {
      return {
        label: 'Khá tốt',
        variant: 'primary',
        message: 'Bạn đã có kết quả khá tốt. Hãy tiếp tục cố gắng!',
      };
    }

    if (percentage >= 40) {
      return {
        label: 'Cần cố gắng',
        variant: 'warning',
        message: 'Hãy ôn tập thêm để cải thiện kết quả nhé!',
      };
    }

    return {
      label: 'Cần ôn tập',
      variant: 'danger',
      message: 'Bạn nên xem lại kiến thức và luyện tập thêm.',
    };
  };

  const performance = getPerformance();

  // Dữ liệu thống kê
  const statistics = [
    {
      label: 'Tổng số câu',
      value: totalQuestions,
      color: colors.primary,
      background: colors.primaryLight,
    },
    {
      label: 'Câu trả lời đúng',
      value: correctCount,
      color: colors.success,
      background: colors.successLight,
    },
    {
      label: 'Câu sai / bỏ trống',
      value: wrongCount,
      color: colors.danger,
      background: colors.dangerLight,
    },
  ];

  // Phân tích bài thi bằng AI
  async function handleAnalyzeWithAI() {
    if (analysisLoading) return;

    try {
      setAnalysisLoading(true);
      setAnalysisError('');
      setAnalysis(null);

      if (!result?.attemptId) {
        throw new Error('Không tìm thấy mã lượt thi.');
      }

      // Lấy dữ liệu bài thi từ SQLite
      const attempt = await getAttemptForAI(result.attemptId);

      // Gửi dữ liệu đến AI Backend
      const response = await analyzeAttempt(attempt);

      if (!response?.reply) {
        throw new Error('AI không trả về nội dung phân tích.');
      }

      setAnalysis(response);

    } catch (error) {
      console.error('AI Analysis Error:', error);

      setAnalysisError(
        error.message || 'Không thể phân tích bài thi.'
      );

    } finally {
      setAnalysisLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={true}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.successIcon}>
            <Text style={styles.successIconText}>✓</Text>
          </View>

          <AppText variant="heading" style={styles.title}>
            Hoàn thành bài thi!
          </AppText>

          <AppText style={styles.subtitle}>
            Kết quả của bạn đã được lưu vào hệ thống.
          </AppText>
        </View>

        {/* SCORE */}
        <Card padding={spacing.xxl} style={styles.scoreCard}>
          <AppText variant="subtitle" style={styles.scoreLabel}>
            Điểm số của bạn
          </AppText>

          <View style={styles.scoreContainer}>
            <Text style={styles.score}>
              {Number(score).toFixed(2)}
            </Text>

            <Text style={styles.outOf}>
              / 10
            </Text>
          </View>

          <Badge variant={performance.variant}>
            {performance.label}
          </Badge>

          <AppText style={styles.performanceMessage}>
            {performance.message}
          </AppText>

          {/* ACCURACY */}
          <View style={styles.accuracyHeader}>
            <AppText variant="caption">
              Tỷ lệ trả lời đúng
            </AppText>

            <AppText style={styles.accuracyValue}>
              {percentage}%
            </AppText>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${percentage}%` },
              ]}
            />
          </View>
        </Card>

        {/* STATISTICS */}
        <AppText variant="title" style={styles.sectionTitle}>
          Thống kê bài thi
        </AppText>

        <View style={styles.statistics}>
          {statistics.map((item) => (
            <View
              key={item.label}
              style={[
                styles.statCard,
                { backgroundColor: item.background },
              ]}
            >
              <Text
                style={[
                  styles.statNumber,
                  { color: item.color },
                ]}
              >
                {item.value}
              </Text>

              <AppText style={styles.statLabel}>
                {item.label}
              </AppText>
            </View>
          ))}
        </View>

        {/* AI ANALYSIS */}
        <Card padding={spacing.xl} style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <AppText variant="title">
              Phân tích kết quả bằng AI
            </AppText>

            <Badge variant="primary">
              AI Assistant
            </Badge>
          </View>

          <AppText style={styles.aiDescription}>
            Nhận xét kết quả, phân tích câu trả lời sai,
            xác định kiến thức cần cải thiện và đề xuất
            hướng ôn tập phù hợp.
          </AppText>

          <Button
            onPress={handleAnalyzeWithAI}
            block
            disabled={analysisLoading}
          >
            {analysisLoading
              ? 'AI đang phân tích...'
              : analysis
                ? 'Phân tích lại bài thi'
                : 'Phân tích bài thi'}
          </Button>

          {/* LOADING */}
          {analysisLoading && (
            <View style={styles.aiLoadingContainer}>
              <AppText style={styles.aiLoading}>
                Đang lấy dữ liệu bài thi và gửi đến AI...
              </AppText>
            </View>
          )}

          {/* ERROR */}
          {analysisError ? (
            <View style={styles.aiErrorContainer}>
              <AppText style={styles.aiError}>
                {analysisError}
              </AppText>
            </View>
          ) : null}

          {/* AI RESULT */}
          {analysis ? (
            <View style={styles.aiResult}>
              <View style={styles.aiResultHeader}>
                <AppText variant="subtitle">
                  Nhận xét từ AI
                </AppText>

                <Badge
                  variant={
                    analysis.mode === 'demo'
                      ? 'warning'
                      : 'success'
                  }
                >
                  {analysis.mode === 'demo'
                    ? 'Demo Mode'
                    : 'AI Live'}
                </Badge>
              </View>

              <Text style={styles.aiReply}>
                {analysis.reply}
              </Text>
            </View>
          ) : null}
        </Card>

        {/* ACTIONS */}
        <View style={styles.actions}>
          <Button
            onPress={onHistory}
            block
          >
            Xem lịch sử thi
          </Button>

          <Button
            variant="secondary"
            onPress={onBack}
            block
          >
            Quay về danh sách đề thi
          </Button>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // MAIN CONTAINER
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // SCROLL CONTENT
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },

  content: {
    width: '100%',
    maxWidth: 760,
  },

  // HEADER
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },

  successIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.successLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },

  successIconText: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.success,
  },

  title: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },

  subtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
  },

  // SCORE
  scoreCard: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
    ...shadows.md,
  },

  scoreLabel: {
    color: colors.textSecondary,
  },

  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: spacing.md,
  },

  score: {
    fontSize: 64,
    fontWeight: '700',
    color: colors.primary,
  },

  outOf: {
    fontSize: 22,
    color: colors.textMuted,
    marginLeft: spacing.xs,
  },

  performanceMessage: {
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: 'center',
  },

  // ACCURACY
  accuracyHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xxl,
    marginBottom: spacing.sm,
  },

  accuracyValue: {
    color: colors.primary,
    fontWeight: '700',
  },

  progressBar: {
    width: '100%',
    height: 10,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.full,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },

  // STATISTICS
  sectionTitle: {
    marginBottom: spacing.lg,
  },

  statistics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },

  statCard: {
    flex: 1,
    minWidth: 130,
    padding: spacing.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statNumber: {
    fontSize: 28,
    fontWeight: '700',
  },

  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },

  // AI ANALYSIS
  aiCard: {
    marginBottom: spacing.xxl,
    ...shadows.md,
  },

  aiHeader: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  aiDescription: {
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },

  aiLoadingContainer: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
  },

  aiLoading: {
    color: colors.textSecondary,
    textAlign: 'center',
  },

  aiErrorContainer: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.dangerLight,
    borderRadius: radius.md,
  },

  aiError: {
    color: colors.danger,
    lineHeight: 21,
  },

  aiResult: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceSecondary,
  },

  aiResultHeader: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  aiReply: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 23,
  },

  // ACTIONS
  actions: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
});
