
import { AuthProvider, useAuth } from './src/context/authContext';
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { initializeDatabase } from './src/database/schema';
import { seedDatabase } from './src/database/seed';

import {
  getSubjects,
  getExamsBySubject,
} from './src/services/quizService';

import ProfileScreen from './src/screens/profileScreen';
import QuizScreen from './src/screens/QuizScreen';
import ResultScreen from './src/screens/ResultScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SubjectScreen from './src/screens/SubjectScreen';
import ExamScreen from './src/screens/ExamScreen';
import HomeScreen from './src/screens/HomeScreen';

import MainLayout from './src/components/layout/MainLayout';
import { getScreenConfig } from './src/navigation/AppNavigator';

import {
  colors,
  spacing,
  radius,
} from './src/theme';

import AppText from './src/components/common/AppText';

import LoginScreen from './src/screens/loginScreen';
import RegisterScreen from './src/screens/registerScreen';
import ChangePasswordScreen from './src/screens/changePassScreen';
function AppContent() {

  // Lấy trạng thái xác thực từ AuthContext
  const {
  user,
  initializing,
  isAuthenticated,
  logout,
} = useAuth();

  // Quản lý màn hình đăng nhập / đăng ký
  const [authScreen, setAuthScreen] = useState('login');

  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  

  const [result, setResult] = useState(null);

  const [currentScreen, setCurrentScreen] = useState('subjects');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Khởi tạo database sau khi đã xác thực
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

  // Chọn môn học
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

  // Quay về danh sách môn học
  function handleBackToSubjects() {
    setSelectedSubject(null);
    setSelectedExam(null);
    setExams([]);
    setResult(null);
    setCurrentScreen('subjects');
  }

  // Bắt đầu thi
  function handleStartExam(exam) {
    setSelectedExam(exam);
    setResult(null);
    setCurrentScreen('quiz');
  }

  // Khi nộp bài thành công
  function handleFinishQuiz(data) {
    setResult(data);
    setSelectedExam(null);
    setCurrentScreen('result');
  }

  // Mở lịch sử thi
  function handleOpenHistory() {
    setCurrentScreen('history');
  }

  // Quay lại danh sách đề thi từ lịch sử
  function handleBackFromHistory() {
    setCurrentScreen(
      selectedSubject ? 'exams' : 'subjects'
    );
  }

  // Điều hướng từ Sidebar
  function handleNavigate(screen) {
    if (screen === 'subjects' || screen === 'home') {
      handleBackToSubjects();
      return;
    }

  // Lịch sử thi
  if (screen === 'history') {
    handleOpenHistory();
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
}

  // 1. Đang kiểm tra phiên đăng nhập Firebase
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

  // 2. Chưa đăng nhập
  if (!isAuthenticated) {

    if (authScreen === 'register') {
      return (
        <RegisterScreen
          onNavigate={(screen) => setAuthScreen(screen)}
        />
      );
    }

    return (
      <LoginScreen
        onNavigate={(screen) => setAuthScreen(screen)}
      />
    );
  }

  // 3. Đã đăng nhập nhưng đang tải database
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

  // Error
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

  // Màn hình làm bài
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

  // Màn hình kết quả
  if (currentScreen === 'result') {
    return (
      <ResultScreen
        result={result}
        onBack={() => setCurrentScreen('exams')}
        onHistory={handleOpenHistory}
      />
    );
  }

  
  // Lấy cấu hình giao diện
  const screenConfig = getScreenConfig(currentScreen);
// Đang kiểm tra trạng thái đăng nhập
if (initializing) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" />
      <AppText>Đang kiểm tra tài khoản...</AppText>
    </View>
  );
}

// Chưa đăng nhập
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
  // Giao diện chính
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
      {/* MÀN HÌNH LỊCH SỬ */}
      {currentScreen === 'history' && (
        <HistoryScreen
          userId={1}
          onNavigate={handleNavigate}
        />
      )}
      
      {/* MÀN HÌNH LỊCH SỬ */}
      {currentScreen === 'history' && (
        <HistoryScreen userId={1} />
      )}

      {/* DANH SÁCH ĐỀ THI */}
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

          <AppText variant="heading" style={styles.heading}>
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

      {/* DANH SÁCH MÔN HỌC */}
      {currentScreen === 'subjects' && (
        <SubjectScreen
          subjects={subjects}
          onSelectSubject={handleSelectSubject}
        />
      )}

    </MainLayout>
  );
}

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
