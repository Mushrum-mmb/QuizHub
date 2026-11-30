
import React from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';

import {
  colors,
  spacing,
} from '../../theme';

import Sidebar from './Sidebar';
import AppHeader from './AppHeader';

export default function MainLayout({
  children,
  title,
  subtitle,
  activeScreen,
  onNavigate,
}) {
  return (
    <View style={styles.container}>
      <Sidebar
        activeScreen={activeScreen}
        onNavigate={onNavigate}
      />

      <View style={styles.main}>
        <AppHeader
          title={title}
          subtitle={subtitle}
        />

        <View style={styles.content}>
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.background,
    minHeight: '100%',
  },

  main: {
    flex: 1,
    minWidth: 0,
  },

  content: {
    flex: 1,
    padding: spacing.xxl,
    minHeight: 0,
  },
});
