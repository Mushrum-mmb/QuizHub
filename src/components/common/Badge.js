
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import theme from '../../theme';

export default function Badge({
  children,
  variant = 'primary',
  style,
}) {
  const variants = {
    primary: {
      backgroundColor: theme.colors.primaryLight,
      color: theme.colors.primary,
    },
    success: {
      backgroundColor: theme.colors.successLight,
      color: theme.colors.success,
    },
    warning: {
      backgroundColor: theme.colors.warningLight,
      color: theme.colors.warning,
    },
    danger: {
      backgroundColor: theme.colors.dangerLight,
      color: theme.colors.danger,
    },
  };

  const selectedVariant = variants[variant] || variants.primary;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: selectedVariant.backgroundColor },
        style,
      ]}
    >
      <Text style={[
        styles.text,
        { color: selectedVariant.color },
      ]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
