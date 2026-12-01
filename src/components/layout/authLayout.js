// src/components/layout/AuthLayout.js
import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../../theme';
import AppText from '../common/AppText';
import Card from '../common/Card';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brand}>
            <View style={styles.logo}>
              <AppText style={styles.logoText}>Q</AppText>
            </View>
            <AppText variant="display" color={theme.colors.primary}>
              QuizHub
            </AppText>
          </View>

          <Card style={styles.card} padding={theme.spacing.xl}>
            <AppText variant="heading">{title}</AppText>
            {subtitle ? (
              <AppText
                variant="caption"
                color={theme.colors.textSecondary}
                style={styles.subtitle}
              >
                {subtitle}
              </AppText>
            ) : null}
            <View style={styles.form}>{children}</View>
          </Card>

          {footer}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  brand: { alignItems: 'center', marginBottom: theme.spacing.xl, gap: theme.spacing.sm },
  logo: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  logoText: { color: theme.colors.textWhite, fontSize: 28, fontWeight: '700', lineHeight: 34 },
  card: { width: '100%', maxWidth: 440 },
  subtitle: { marginTop: theme.spacing.xs },
  form: { marginTop: theme.spacing.xl },
});