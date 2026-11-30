
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { getAttemptHistory } from '../services/quizService';

import {
  colors,
  spacing,
  radius,
  shadows,
} from '../theme';

import AppText from '../components/common/AppText';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

export default function HistoryScreen({ userId = 1 }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function loadHistory() {
      try {
        const data = await getAttemptHistory(userId);

        if (mounted) {
          setHistory(data);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      mounted = false;
    };
  }, [userId]);

  // Tính thống kê
  const totalAttempts = history.length;

  const averageScore = totalAttempts > 0
    ? history.reduce(
        (sum, item) => sum + Number(item.score || 0),
        0
      ) / totalAttempts
    : 0;

  const completedAttempts = history.filter(
    item => item.status === 'submitted'
  ).length;

  // Format ngày
  function formatDate(value) {
    if (!value) return 'Chưa có thông tin';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString('vi-VN');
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
          Đang tải lịch sử thi...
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
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <AppText variant="heading">
            Lịch sử thi
          </AppText>

          <AppText style={styles.subtitle}>
            Theo dõi kết quả các bài thi đã thực hiện.
          </AppText>
        </View>

        <Badge variant="primary">
          {totalAttempts} lượt thi
        </Badge>
      </View>

      {/* STATISTICS */}
      <View style={styles.statistics}>
        <Card padding={spacing.lg} style={styles.statCard}>
          <AppText variant="caption">
            Tổng lượt thi
          </AppText>

          <AppText style={styles.statNumber}>
            {totalAttempts}
          </AppText>
        </Card>

        <Card padding={spacing.lg} style={styles.statCard}>
          <AppText variant="caption">
            Điểm trung bình
          </AppText>

          <AppText style={[styles.statNumber, { color: colors.primary }]}>
            {averageScore.toFixed(2)}
          </AppText>
        </Card>

        <Card padding={spacing.lg} style={styles.statCard}>
          <AppText variant="caption">
            Đã hoàn thành
          </AppText>

          <AppText style={[styles.statNumber, { color: colors.success }]}>
            {completedAttempts}
          </AppText>
        </Card>
      </View>

      {/* HISTORY LIST */}
      <AppText variant="title" style={styles.sectionTitle}>
        Các bài thi gần đây
      </AppText>

      <FlatList
        data={history}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Card padding={spacing.xxl} style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>◷</Text>

            <AppText variant="title">
              Chưa có lịch sử thi
            </AppText>

            <AppText style={styles.emptyText}>
              Các bài thi bạn hoàn thành sẽ xuất hiện tại đây.
            </AppText>
          </Card>
        }
        renderItem={({ item }) => {
          const isSubmitted = item.status === 'submitted';

          const score = Number(item.score || 0);

          return (
            <Card padding={spacing.xl} style={styles.historyCard}>

              {/* CARD HEADER */}
              <View style={styles.cardHeader}>
                <View style={styles.examInfo}>
                  <AppText variant="title">
                    {item.exam_title}
                  </AppText>

                  <AppText style={styles.subject}>
                    {item.subject_name}
                  </AppText>
                </View>

                <Badge
                  variant={isSubmitted ? 'success' : 'warning'}
                >
                  {isSubmitted ? 'Hoàn thành' : 'Đang làm'}
                </Badge>
              </View>

              {/* SCORE */}
              <View style={styles.scoreSection}>
                <View>
                  <AppText variant="caption">
                    Điểm số
                  </AppText>

                  <View style={styles.scoreRow}>
                    <Text style={styles.score}>
                      {score.toFixed(2)}
                    </Text>

                    <Text style={styles.scoreOutOf}>
                      / 10
                    </Text>
                  </View>
                </View>

                <View style={styles.resultInfo}>
                  <AppText variant="caption">
                    Số câu đúng
                  </AppText>

                  <AppText style={styles.correctCount}>
                    {item.correct_count}/{item.total_questions}
                  </AppText>
                </View>
              </View>

              {/* FOOTER */}
              <View style={styles.cardFooter}>
                <AppText variant="caption">
                  ◷ {formatDate(item.submitted_at)}
                </AppText>

                <AppText variant="caption">
                  ID: #{item.id}
                </AppText>
              </View>

            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },

  loadingText: {
    color: colors.textSecondary,
  },

  error: {
    color: colors.danger,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },

  subtitle: {
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  statistics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },

  statCard: {
    flex: 1,
    minWidth: 140,
    ...shadows.sm,
  },

  statNumber: {
    fontSize: 27,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },

  sectionTitle: {
    marginBottom: spacing.lg,
  },

  listContent: {
    paddingBottom: spacing.xxl,
  },

  historyCard: {
    marginBottom: spacing.md,
    ...shadows.sm,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: spacing.md,
  },

  examInfo: {
    flex: 1,
    minWidth: 160,
    gap: spacing.xs,
  },

  subject: {
    color: colors.textSecondary,
    fontSize: 13,
  },

  scoreSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.background,
    borderRadius: radius.md,
  },

  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: spacing.xs,
  },

  score: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.primary,
  },

  scoreOutOf: {
    color: colors.textMuted,
    marginLeft: spacing.xs,
  },

  resultInfo: {
    alignItems: 'flex-end',
  },

  correctCount: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.success,
    marginTop: spacing.xs,
  },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },

  emptyCard: {
    alignItems: 'center',
    gap: spacing.md,
  },

  emptyIcon: {
    fontSize: 34,
    color: colors.textMuted,
  },

  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
