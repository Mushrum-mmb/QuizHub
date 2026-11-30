
import React from 'react';

import {
  View,
  FlatList,
  TouchableOpacity,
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
import Badge from '../components/common/Badge';

export default function ExamScreen({
  subject,
  exams = [],
  onStartExam,
  onBack,
}) {
  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
        >
          <AppText style={styles.backText}>
            ← Quay lại môn học
          </AppText>
        </TouchableOpacity>

        <AppText variant="heading">
          {subject?.name || 'Danh sách bài thi'}
        </AppText>

        <AppText style={styles.subtitle}>
          Chọn một bài thi để bắt đầu luyện tập.
        </AppText>
      </View>

      {/* SUMMARY */}
      <View style={styles.summary}>
        <AppText style={styles.summaryNumber}>
          {exams.length}
        </AppText>

        <View>
          <AppText variant="title">
            Bài thi khả dụng
          </AppText>

          <AppText variant="caption">
            Thuộc môn {subject?.name || ''}
          </AppText>
        </View>
      </View>

      {/* EXAM LIST */}
      <AppText variant="title" style={styles.sectionTitle}>
        Danh sách đề thi
      </AppText>

      <FlatList
        data={exams}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Card padding={spacing.xl}>
            <AppText style={styles.emptyText}>
              Chưa có đề thi trong môn học này.
            </AppText>
          </Card>
        }
        renderItem={({ item, index }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onStartExam(item)}
          >
            <Card padding={spacing.xl} style={styles.examCard}>
              <View style={styles.cardHeader}>
                <View style={styles.examIcon}>
                  <AppText style={styles.iconText}>
                    {String(index + 1).padStart(2, '0')}
                  </AppText>
                </View>

                <Badge variant="primary">
                  Trắc nghiệm
                </Badge>
              </View>

              <AppText variant="title">
                {item.title}
              </AppText>

              <AppText style={styles.description}>
                {item.description || 'Chưa có mô tả.'}
              </AppText>

              <View style={styles.examInfo}>
                <AppText variant="caption">
                  ◷ {item.duration} phút
                </AppText>
              </View>

              <View style={styles.cardFooter}>
                <AppText style={styles.actionText}>
                  Bắt đầu thi →
                </AppText>
              </View>
            </Card>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },

  header: {
    marginBottom: spacing.xl,
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
  },

  backText: {
    color: colors.primary,
    fontWeight: '600',
  },

  subtitle: {
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },

  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.primaryLight,
    padding: spacing.xl,
    borderRadius: radius.lg,
    marginBottom: spacing.xxl,
  },

  summaryNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
  },

  sectionTitle: {
    marginBottom: spacing.lg,
  },

  listContent: {
    paddingBottom: spacing.xxl,
  },

  examCard: {
    marginBottom: spacing.md,
    ...shadows.sm,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },

  examIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconText: {
    color: colors.primary,
    fontWeight: '700',
  },

  description: {
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },

  examInfo: {
    marginTop: spacing.lg,
  },

  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
  },

  actionText: {
    color: colors.primary,
    fontWeight: '700',
  },

  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
