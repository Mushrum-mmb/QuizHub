
import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import AppText from '../common/AppText';

const menuItems = [
  { id: 'home', label: 'Tổng quan', icon: '⌂' },
  { id: 'subjects', label: 'Môn học', icon: '▤' },
  { id: 'history', label: 'Lịch sử thi', icon: '◷' },
];

export default function Sidebar({
  activeScreen = 'home',
  onNavigate,
}) {
  return (
    <View style={styles.sidebar}>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <AppText style={styles.logoText}>Q</AppText>
        </View>

        <View>
          <AppText variant="title">QuizHub</AppText>
          <AppText variant="caption">
            Learning platform
          </AppText>
        </View>
      </View>

      <AppText style={styles.sectionLabel}>
        MENU
      </AppText>

      <View style={styles.menu}>
        {menuItems.map((item) => {
          const active = activeScreen === item.id;

          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                active && styles.menuItemActive,
              ]}
              onPress={() => onNavigate?.(item.id)}
            >
              <AppText
                style={[
                  styles.menuIcon,
                  active && styles.activeText,
                ]}
              >
                {item.icon}
              </AppText>

              <AppText
                style={[
                  styles.menuLabel,
                  active && styles.activeText,
                ]}
              >
                {item.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.sidebarFooter}>
        <AppText variant="caption">
          QuizHub v1.0
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 250,
    height: '100%',
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    padding: spacing.xl,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xxxl,
  },

  logo: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    color: colors.textWhite,
    fontSize: 22,
    fontWeight: '700',
  },

  sectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: spacing.md,
    letterSpacing: 1,
  },

  menu: {
    gap: spacing.xs,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },

  menuItemActive: {
    backgroundColor: colors.primaryLight,
  },

  menuIcon: {
    width: 22,
    color: colors.textSecondary,
    fontSize: 18,
    textAlign: 'center',
  },

  menuLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },

  activeText: {
    color: colors.primary,
    fontWeight: '700',
  },

  sidebarFooter: {
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
});
