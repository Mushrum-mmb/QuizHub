
import React from 'react';
import { Text, StyleSheet } from 'react-native';
import theme from '../../theme';

export default function AppText({
  children,
  variant = 'body',
  color,
  weight,
  style,
  ...props
}) {
  const variantStyles = {
    display: {
      fontSize: theme.typography.fontSize.display,
      fontWeight: '700',
    },
    heading: {
      fontSize: theme.typography.fontSize.heading,
      fontWeight: '700',
    },
    title: {
      fontSize: theme.typography.fontSize.xl,
      fontWeight: '600',
    },
    subtitle: {
      fontSize: theme.typography.fontSize.lg,
      fontWeight: '500',
    },
    body: {
      fontSize: theme.typography.fontSize.md,
      fontWeight: '400',
    },
    caption: {
      fontSize: theme.typography.fontSize.sm,
      fontWeight: '400',
    },
    small: {
      fontSize: theme.typography.fontSize.xs,
      fontWeight: '400',
    },
  };

  return (
    <Text
      {...props}
      style={[
        styles.base,
        variantStyles[variant] || variantStyles.body,
        color ? { color } : null,
        weight ? { fontWeight: weight } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: theme.colors.textPrimary,
    lineHeight: 24,
  },
});
