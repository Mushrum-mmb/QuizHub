
import React from 'react';
import { View, StyleSheet } from 'react-native';

import { colors, spacing, radius } from '../../theme';
import AppText from '../common/AppText';

export default function AppHeader({
  title = 'Tổng quan',
  subtitle = 'Chào mừng bạn quay trở lại QuizHub',
  compact = false,
}) {
  return (
    <View
      style={[
        styles.header,
        compact && styles.mobileHeader,
      ]}
    >
      <View style={styles.titleContainer}>
        <AppText
          variant="heading"
          style={compact ? styles.mobileTitle : undefined}
        >
          {title}
        </AppText>

        <AppText
          variant="caption"
          maxLines={2}
          style={styles.subtitle}
        >
          {subtitle}
        </AppText>
      </View>

      {!compact && (
        <View style={styles.user}>
          <View style={styles.avatar}>
            <AppText style={styles.avatarText}>U</AppText>
          </View>

          <View>
            <AppText style={styles.userName}>User</AppText>
            <AppText variant="caption">Student</AppText>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 88,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },

  mobileHeader: {
    minHeight: 76,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  titleContainer: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },

  mobileTitle: {
    fontSize: 23,
    lineHeight: 29,
  },

  subtitle: {
    color: colors.textSecondary,
  },

  user: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },

  userName: {
    color: colors.textPrimary,
    fontWeight: '600',
    fontSize: 14,
  },
});
