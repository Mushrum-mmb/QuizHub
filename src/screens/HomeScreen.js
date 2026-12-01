
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

import { colors } from '../theme';
import { getDashboardStats } from '../services/quizService';

export default function HomeScreen({
  userId = 1,
  onNavigate,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError('');

        const data = await getDashboardStats(userId);

        if (isMounted) {
          setStats(data);
        }
      } catch (err) {
        console.error('Dashboard error:', err);

        if (isMounted) {
          setError(err.message || 'Không thể tải dữ liệu tổng quan.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [userId, refreshKey]);

  function formatDate(dateString) {
    if (!dateString) return 'Chưa có thông tin ngày';

    const date = new Date(
      dateString.includes('Z')
        ? dateString
        : dateString.replace(' ', 'T') + 'Z'
    );

    if (Number.isNaN(date.getTime())) return dateString;

    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const statCards = stats
    ? [
        {
          label: 'Môn học',
          value: stats.totalSubjects,
          icon: '📚',
          color: '#4F46E5',
        },
        {
          label: 'Bộ đề',
          value: stats.totalExams,
          icon: '📝',
          color: '#0891B2',
        },
        {
          label: 'Lượt thi hoàn thành',
          value: stats.totalAttempts,
          icon: '🎯',
          color: '#16A34A',
        },
        {
          label: 'Điểm trung bình',
          value: Number(stats.averageScore).toFixed(2),
          icon: '🏆',
          color: '#D97706',
        },
      ]
    : [];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>
          Đang tải dữ liệu tổng quan...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => setRefreshKey((prev) => prev + 1)}
        >
          <Text style={styles.retryText}>Tải lại trang</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Welcome */}
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeContent}>
          <Text style={styles.welcomeLabel}>
            QUIZHUB LEARNING PLATFORM
          </Text>

          <Text style={styles.welcomeTitle}>
            Chào mừng đến với QuizHub!
          </Text>

          <Text style={styles.welcomeDescription}>
            Học tập, luyện tập và theo dõi kết quả
            của bạn tại một nơi.
          </Text>

          <Pressable
            style={styles.startButton}
            onPress={() => onNavigate?.('subjects')}
          >
            <Text style={styles.startButtonText}>
              Khám phá môn học →
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Tổng quan học tập
        </Text>

        <Text style={styles.sectionDescription}>
          Thống kê hoạt động học tập của bạn
        </Text>

        <View style={styles.statsGrid}>
          {statCards.map((item, index) => (
            <View
              key={index}
              style={[
                styles.statCard,
                {
                  width: isMobile ? '48%' : '23.5%',
                },
              ]}
            >
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: item.color + '18' },
                ]}
              >
                <Text style={styles.statIconText}>
                  {item.icon}
                </Text>
              </View>

              <Text style={styles.statValue}>
                {item.value}
              </Text>

              <Text style={styles.statLabel}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Truy cập nhanh
        </Text>

        <View style={styles.quickActions}>
          <Pressable
            style={styles.actionCard}
            onPress={() => onNavigate?.('subjects')}
          >
            <Text style={styles.actionIcon}>📚</Text>

            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>
                Môn học
              </Text>
              <Text style={styles.actionDescription}>
                Khám phá các môn học và bộ đề
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => onNavigate?.('history')}
          >
            <Text style={styles.actionIcon}>🕒</Text>

            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>
                Lịch sử thi
              </Text>
              <Text style={styles.actionDescription}>
                Xem lại kết quả các bài thi
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>
      </View>

      {/* Recent Attempts */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Bài thi gần đây
            </Text>

            <Text style={styles.sectionDescription}>
              Những bài thi bạn đã hoàn thành
            </Text>
          </View>

          <Pressable onPress={() => onNavigate?.('history')}>
            <Text style={styles.viewAll}>
              Xem tất cả →
            </Text>
          </Pressable>
        </View>

        {stats.recentAttempts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📋</Text>

            <Text style={styles.emptyTitle}>
              Chưa có bài thi nào
            </Text>

            <Text style={styles.emptyDescription}>
              Hãy chọn một môn học và bắt đầu
              bài thi đầu tiên của bạn.
            </Text>

            <Pressable
              style={styles.emptyButton}
              onPress={() => onNavigate?.('subjects')}
            >
              <Text style={styles.emptyButtonText}>
                Bắt đầu luyện thi
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.recentList}>
            {stats.recentAttempts.map((attempt) => (
              <View
                key={attempt.id}
                style={styles.recentCard}
              >
                <View style={styles.recentInfo}>
                  <Text style={styles.recentExamTitle}>
                    {attempt.exam_title}
                  </Text>

                  <Text style={styles.recentSubject}>
                    {attempt.subject_name}
                  </Text>

                  <Text style={styles.recentDate}>
                    {formatDate(attempt.submitted_at)}
                  </Text>
                </View>

                <View style={styles.scoreContainer}>
                  <Text style={styles.scoreValue}>
                    {Number(attempt.score).toFixed(2)}
                  </Text>

                  <Text style={styles.scoreLabel}>
                    Điểm
                  </Text>

                  <Text style={styles.correctCount}>
                    {attempt.correct_count}/{attempt.total_questions} đúng
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingBottom: 32,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  loadingText: {
    marginTop: 12,
    color: '#64748B',
  },

  errorText: {
    color: '#DC2626',
    textAlign: 'center',
  },

  retryButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.primary,
    borderRadius: 10,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  welcomeCard: {
    backgroundColor: '#3730A3',
    borderRadius: 18,
    padding: 26,
    marginBottom: 28,
  },

  welcomeContent: {
    maxWidth: 650,
  },

  welcomeLabel: {
    color: '#C7D2FE',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 12,
  },

  welcomeDescription: {
    color: '#E0E7FF',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
  },

  startButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },

  startButtonText: {
    color: '#3730A3',
    fontWeight: '700',
  },

  section: {
    marginBottom: 28,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
  },

  sectionDescription: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 5,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginTop: 16,
  },

  statCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    minHeight: 145,
  },

  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statIconText: {
    fontSize: 20,
  },

  statValue: {
    fontSize: 25,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 12,
  },

  statLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },

  quickActions: {
    gap: 12,
    marginTop: 16,
  },

  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },

  actionIcon: {
    fontSize: 25,
  },

  actionInfo: {
    flex: 1,
  },

  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },

  actionDescription: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },

  arrow: {
    fontSize: 26,
    color: '#94A3B8',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  viewAll: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 12,
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    marginTop: 16,
  },

  emptyIcon: {
    fontSize: 34,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
  },

  emptyDescription: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },

  emptyButton: {
    backgroundColor: colors.primary,
    borderRadius: 9,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 16,
  },

  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  recentList: {
    gap: 12,
    marginTop: 16,
  },

  recentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    gap: 12,
  },

  recentInfo: {
    flex: 1,
  },

  recentExamTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },

  recentSubject: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 5,
  },

  recentDate: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 5,
  },

  scoreContainer: {
    alignItems: 'flex-end',
  },

  scoreValue: {
    fontSize: 23,
    fontWeight: '800',
    color: colors.primary,
  },

  scoreLabel: {
    color: '#64748B',
    fontSize: 11,
  },

  correctCount: {
    color: '#16A34A',
    fontSize: 11,
    marginTop: 5,
  },
});
