
import React from 'react';

import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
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

export default function SubjectScreen({
  subjects = [],
  onSelectSubject,
}) {
  const { width } = useWindowDimensions();

  // Mobile dùng 1 cột, màn hình lớn dùng 2 cột
  const isMobile = width < 768;
  const columns = isMobile ? 1 : 2;

  return (
    <View style={styles.container}>
      <View style={styles.introduction}>
        <AppText variant="heading">
          Khám phá môn học
        </AppText>

        <AppText style={styles.subtitle}>
          Chọn môn học để xem danh sách bài thi.
        </AppText>
      </View>

      <View style={styles.summary}>
        <AppText style={styles.summaryNumber}>
          {subjects.length}
        </AppText>

        <AppText variant="title">
          Môn học khả dụng
        </AppText>
      </View>

      <AppText variant="title" style={styles.sectionTitle}>
        Danh sách môn học
      </AppText>

      <FlatList
        key={columns}
        data={subjects}
        keyExtractor={(item) => String(item.id)}
        numColumns={columns}
        columnWrapperStyle={
          columns > 1 ? styles.row : undefined
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Card padding={spacing.xl}>
            <AppText>
              Hiện chưa có môn học nào.
            </AppText>
          </Card>
        }
        renderItem={({ item, index }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.subjectWrapper,
              isMobile && styles.mobileSubjectWrapper,
            ]}
            onPress={() => onSelectSubject(item)}
          >
            <Card
              padding={spacing.xl}
              style={[
                styles.subjectCard,
                isMobile && styles.mobileSubjectCard,
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.subjectIcon}>
                  <AppText style={styles.iconText}>
                    {String(index + 1).padStart(2, '0')}
                  </AppText>
                </View>

                <Badge variant="primary">
                  Môn học
                </Badge>
              </View>

              <AppText variant="title">
                {item.name}
              </AppText>

              <AppText style={styles.description}>
                {item.description || 'Chưa có mô tả.'}
              </AppText>

              <AppText style={styles.actionText}>
                Xem đề thi →
              </AppText>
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

  introduction: {
    marginBottom: spacing.xl,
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

  row: {
    gap: spacing.lg,
  },

  listContent: {
    paddingBottom: spacing.xxl,
  },

  subjectWrapper: {
    flex: 1,
    minWidth: 0,
    marginBottom: spacing.lg,
  },

  mobileSubjectWrapper: {
    width: '100%',
  },

  subjectCard: {
    height: '100%',
    ...shadows.sm,
  },

  mobileSubjectCard: {
    height: 'auto',
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  subjectIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },

  description: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: spacing.sm,
  },

  actionText: {
    color: colors.primary,
    fontWeight: '700',
    marginTop: spacing.xl,
  },
});
