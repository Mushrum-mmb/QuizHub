
import React from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import AppText from '../common/AppText';

export default function AppHeader({
  title = 'Tổng quan',
  subtitle = 'Chào mừng bạn quay trở lại QuizHub',
}) {
  return (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        <AppText variant="heading">
          {title}
        </AppText>

        <AppText variant="caption">
          {subtitle}
        </AppText>
      </View>

      <View style={styles.user}>
        <View style={styles.avatar}>
          <AppText style={styles.avatarText}>
            U
          </AppText>
        </View>

        <View>
          <AppText style={styles.userName}>
            User
          </AppText>

          <AppText variant="caption">
            Student
          </AppText>
        </View>
      </View>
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
  },

  titleContainer: {
    gap: spacing.xs,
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
