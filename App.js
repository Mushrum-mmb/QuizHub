
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { AuthProvider, useAuth } from './src/context/authContext';

import { initializeDatabase } from './src/database/schema';
import { seedDatabase } from './src/database/seed';

import {
  getSubjects,
  getExamsBySubject,
} from './src/services/quizService';

// Screens
import QuizScreen from './src/screens/QuizScreen';
import ResultScreen from './src/screens/ResultScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SubjectScreen from './src/screens/SubjectScreen';
import ProfileScreen from './src/screens/profileScreen';
import HomeScreen from './src/screens/HomeScreen';

// Authentication screens
import LoginScreen from './src/screens/loginScreen';
import RegisterScreen from './src/screens/registerScreen';
import ChangePasswordScreen from './src/screens/changePassScreen';

// Layout and navigation
import MainLayout from './src/components/layout/MainLayout';
import { getScreenConfig } from './src/navigation/AppNavigator';

// Theme and components
import {
  colors,
  spacing,
  radius,
} from './src/theme';

import AppText from './src/components/common/AppText';

// ============================================
// APP CONTENT
// ============================================

function AppContent() {
  const {
    user,
    initializing,
    isAuthenticated,
    logout,
  } = useAuth();

  // Authentication navigation
  const [authScreen, setAuthScreen] = useState('login');

  // Quiz data
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);

  // Quiz result
  const [result, setResult] = useState(null);

  // Current screen
  const [currentScreen, setCurrentScreen] = useState('subjects');

  // Loading and error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ============================================
  // INITIALIZE DATABASE AFTER LOGIN
  // ============================================

  useEffect(() => {
    if (initializing) return;

    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        setError('');

        await initializeDatabase();
        await seedDatabase();

        const data = await getSubjects();

        if (isMounted) {
          setSubjects(data);
        }

      } catch (err) {
        console.error(err);

        if (isMounted) {
          setError(err.message);
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };

  }, [initializing, isAuthenticated]);

  // ============================================
  // SUBJECT NAVIGATION
  // ============================================

  async function handleSelectSubject(subject) {
    try {
      setLoading(true);
      setError('');

      setSelectedSubject(subject);

      const data = await getExamsBySubject(subject.id);

      setExams(data);
      setCurrentScreen('exams');

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  function handleBackToSubjects() {
    setSelectedSubject(null);
    setSelectedExam(null);
    setExams([]);
    setResult(null);
    setCurrentScreen('subjects');
  }

  // ============================================
  // QUIZ NAVIGATION
  // ============================================

  function handleStartExam(exam) {
    setSelectedExam(exam);
    setResult(null);
    setCurrentScreen('quiz');
  }

  function handleFinishQuiz(data) {
    setResult(data);
    setSelectedExam(null);
    setCurrentScreen('result');
  }

  // ============================================
  // HISTORY NAVIGATION
  // ============================================

  function handleOpenHistory() {
    setCurrentScreen('history');
  }

  // ============================================
  // SIDEBAR NAVIGATION
  // ============================================

  function handleNavigate(screen) {
    // Trang tổng quan
    if (screen === 'home') {
      setCurrentScreen('home');
      return;
    }

    // Danh sách môn học
    if (screen === 'subjects') {
      handleBackToSubjects();
      return;
    }

    // Lịch sử thi
    if (screen === 'history') {
      setCurrentScreen('history');
      return;
    }

    // Hồ sơ cá nhân
    if (screen === 'profile') {
      setCurrentScreen('profile');
      return;
    }

    // Đổi mật khẩu
    if (screen === 'changePassword') {
      setCurrentScreen('changePassword');
      return;
    }

    // Đăng xuất
    if (screen === 'logout') {
      logout();
      return;
    }
  }

  // ============================================
  // 1. CHECK AUTH INITIALIZATION
  // ============================================

  if (initializing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <AppText style={styles.loadingText}>
          Đang kiểm tra tài khoản...
        </AppText>
      </View>
    );
  }

  // ============================================
  // 2. LOGIN / REGISTER
  // ============================================

  if (!isAuthenticated) {
    if (authScreen === 'register') {
      return (
        <RegisterScreen
          onNavigate={setAuthScreen}
        />
      );
    }

    if (authScreen === 'changePassword') {
      return (
        <ChangePasswordScreen
          mode="forgot"
          onNavigate={setAuthScreen}
        />
      );
    }

    return (
      <LoginScreen
        onNavigate={setAuthScreen}
      />
    );
  }

  // ============================================
  // 3. DATABASE LOADING
  // ============================================

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <AppText style={styles.loadingText}>
          Đang tải QuizHub...
        </AppText>
      </View>
    );
  }

  // ============================================
  // 4. ERROR
  // ============================================

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          Lỗi: {error}
        </Text>

        <TouchableOpacity onPress={() => setError('')}>
          <Text style={styles.backText}>
            Đóng
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ============================================
  // 5. QUIZ SCREEN
  // ============================================

  if (currentScreen === 'quiz') {
    return (
      <QuizScreen
        exam={selectedExam}
        userId={1}
        onBack={() => setCurrentScreen('exams')}
        onFinish={handleFinishQuiz}
      />
    );
  }

  // ============================================
  // 6. RESULT SCREEN
  // ============================================

  if (currentScreen === 'result') {
    return (
      <ResultScreen
        result={result}
        onBack={() => setCurrentScreen('exams')}
        onHistory={handleOpenHistory}
      />
    );
  }

  // ============================================
  // 7. MAIN LAYOUT
  // ============================================

  const screenConfig = getScreenConfig(currentScreen);

  return (
    <MainLayout
      user={user}
      onLogout={logout}

      title={
        currentScreen === 'exams' && selectedSubject
          ? selectedSubject.name
          : screenConfig.title
      }

      subtitle={
        currentScreen === 'exams' && selectedSubject
          ? 'Danh sách các bài thi thuộc môn học này'
          : screenConfig.subtitle
      }

      activeScreen={screenConfig.activeScreen}
      onNavigate={handleNavigate}
    >
      {/* HOME DASHBOARD */}
      {currentScreen === 'home' && (
        <HomeScreen
          userId={1}
          onNavigate={handleNavigate}
        />
      )}
      
      {/* SUBJECT LIST */}
      {currentScreen === 'subjects' && (
        <SubjectScreen
          subjects={subjects}
          onSelectSubject={handleSelectSubject}
        />
      )}

      {/* EXAM LIST */}
      {currentScreen === 'exams' && selectedSubject && (
        <View style={styles.screen}>

          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBackToSubjects}
          >
            <AppText style={styles.backText}>
              ← Quay lại môn học
            </AppText>
          </TouchableOpacity>

          <AppText
            variant="heading"
            style={styles.heading}
          >
            Danh sách bài thi
          </AppText>

          <FlatList
            data={exams}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}

            ListEmptyComponent={
              <AppText style={styles.emptyText}>
                Chưa có đề thi trong môn học này.
              </AppText>
            }

            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => handleStartExam(item)}
              >
                <AppText variant="title">
                  {item.title}
                </AppText>

                <AppText style={styles.description}>
                  {item.description}
                </AppText>

                <AppText style={styles.duration}>
                  Thời gian: {item.duration} phút
                </AppText>

                <AppText style={styles.action}>
                  Bắt đầu thi →
                </AppText>
              </TouchableOpacity>
            )}
          />

        </View>
      )}

      {/* HISTORY */}
      {currentScreen === 'history' && (
        <HistoryScreen
          userId={1}
          onNavigate={handleNavigate}
        />
      )}

      {/* PROFILE */}
      {currentScreen === 'profile' && (
        <ProfileScreen />
      )}

    </MainLayout>
  );
}

// ============================================
// ROOT APP WITH AUTH PROVIDER
// ============================================

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: spacing.md,
    color: colors.textSecondary,
  },

  error: {
    color: colors.danger,
    fontSize: 16,
    marginBottom: spacing.md,
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
  },

  backText: {
    color: colors.primary,
    fontWeight: '600',
  },

  screen: {
    flex: 1,
    minHeight: 0,
  },

  heading: {
    marginBottom: spacing.md,
  },

  description: {
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },

  listContent: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },

  card: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  duration: {
    marginTop: spacing.md,
    color: colors.textSecondary,
  },

  action: {
    color: colors.primary,
    fontWeight: '700',
    marginTop: spacing.lg,
  },

  emptyText: {
    color: colors.textSecondary,
    paddingVertical: spacing.xl,
  },

});
