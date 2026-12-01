
import React, { useState } from 'react';

import {
  View,
  Pressable,
  Modal,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '../../theme';

import AppText from '../common/AppText';
import Sidebar from './Sidebar';
import AppHeader from './AppHeader';

export default function MainLayout({
  onLogout,
  children,
  title,
  subtitle,
  activeScreen,
  onNavigate,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [menuVisible, setMenuVisible] = useState(false);

  function handleNavigate(screen) {
    setMenuVisible(false);
    onNavigate?.(screen);
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'right', 'bottom', 'left']}
    >
      <View style={styles.container}>
        {!isMobile && (
          <Sidebar
            activeScreen={activeScreen}
            onNavigate={handleNavigate}
          />
        )}

        <View style={styles.main}>
          {isMobile && (
            <View style={styles.mobileTopbar}>
              <Pressable
                onPress={() => setMenuVisible(true)}
                style={styles.menuButton}
              >
                <AppText style={styles.menuIcon}>☰</AppText>
              </Pressable>

              <AppText style={styles.brandName}>
                QuizHub
              </AppText>
            </View>
          )}

          <AppHeader
            title={title}
            subtitle={subtitle}
            compact={isMobile}
          />

          <View
            style={[
              styles.content,
              isMobile && styles.mobileContent,
            ]}
          >
            {children}
          </View>
        </View>

        <Modal
          visible={menuVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setMenuVisible(false)}
        >
          <View style={styles.modalContainer}>
            <Pressable
              style={styles.backdrop}
              onPress={() => setMenuVisible(false)}
            />

            <View style={styles.drawer}>
              <View style={styles.drawerHeader}>
                <AppText variant="title">Menu</AppText>

                <Pressable
                  onPress={() => setMenuVisible(false)}
                >
                  <AppText style={styles.closeButton}>
                    ✕
                  </AppText>
                </Pressable>
              </View>

              <Sidebar
                activeScreen={activeScreen}
                onNavigate={handleNavigate}
              />
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.background,
  },

  main: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
  },

  content: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    padding: spacing.xxl,
  },

  mobileTopbar: {
    height: 54,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  mobileContent: {
    padding: 14,
  },

  menuButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuIcon: {
    fontSize: 24,
    color: colors.primary,
  },

  brandName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  modalContainer: {
    flex: 1,
    flexDirection: 'row',
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  drawer: {
    width: 280,
    maxWidth: '82%',
    height: '100%',
    backgroundColor: colors.surface,
    elevation: 8,
  },

  drawerHeader: {
    height: 60,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  closeButton: {
    fontSize: 22,
    color: colors.textSecondary,
  },
});
