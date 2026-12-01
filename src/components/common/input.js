// src/components/common/Input.js
import React, { useState } from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import theme from '../../theme';
import AppText from './AppText';

export default function Input({
  label,
  error,
  secureTextEntry,
  editable = true,
  style,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <AppText variant="caption" weight="600" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.field,
          focused && styles.focused,
          error && styles.errorBorder,
          !editable && styles.disabled,
        ]}
      >
        <TextInput
          {...props}
          editable={editable}
          secureTextEntry={hidden}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {secureTextEntry ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8}>
            <AppText variant="caption" color={theme.colors.primary} weight="600">
              {hidden ? 'Hiện' : 'Ẩn'}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <AppText variant="small" color={theme.colors.danger} style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: theme.spacing.lg },
  label: { marginBottom: theme.spacing.xs, color: theme.colors.textSecondary },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.lg,
  },
  focused: { borderColor: theme.colors.borderFocus },
  errorBorder: { borderColor: theme.colors.danger },
  disabled: { backgroundColor: theme.colors.surfaceSecondary },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
    outlineStyle: 'none',
  },
  error: { marginTop: theme.spacing.xs },
});