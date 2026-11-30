
import React from 'react';
import { View, StyleSheet } from 'react-native';
import theme from '../../theme';

export default function Card({
  children,
  style,
  padding = theme.spacing.cardPadding,
}) {
  return (
    <View
      style={[
        styles.card,
        { padding },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
});
