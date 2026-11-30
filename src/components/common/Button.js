
import React from 'react';

import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import theme from '../../theme';

export default function Button({
  title,
  children,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  block = false,
  style,
}) {
  const buttonVariants = {
    primary: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    secondary: {
      backgroundColor: theme.colors.primaryLight,
      borderColor: theme.colors.primaryLight,
    },
    outline: {
      backgroundColor: 'transparent',
      borderColor: theme.colors.border,
    },
    danger: {
      backgroundColor: theme.colors.danger,
      borderColor: theme.colors.danger,
    },
  };

  const textColors = {
    primary: theme.colors.textWhite,
    secondary: theme.colors.primary,
    outline: theme.colors.textPrimary,
    danger: theme.colors.textWhite,
  };

  const sizes = {
    small: {
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    medium: {
      paddingVertical: 12,
      paddingHorizontal: 20,
    },
    large: {
      paddingVertical: 16,
      paddingHorizontal: 24,
    },
  };

  const content = children ?? title;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        buttonVariants[variant] || buttonVariants.primary,
        sizes[size] || sizes.medium,
        block && styles.block,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColors[variant] || textColors.primary} />
      ) : (
        <Text
          style={[
            styles.text,
            {
              color: textColors[variant] || textColors.primary,
            },
          ]}
        >
          {content}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  block: {
    width: '100%',
  },

  text: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: '600',
    textAlign: 'center',
  },

  disabled: {
    opacity: 0.5,
  },
});
