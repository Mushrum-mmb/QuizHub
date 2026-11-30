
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

import QuizScreen from './src/screens/QuizScreen';
import ResultScreen from './src/screens/ResultScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SubjectScreen from './src/screens/SubjectScreen';

import MainLayout from './src/components/layout/MainLayout';
import { getScreenConfig } from './src/navigation/AppNavigator';

import {
  colors,
  spacing,
  radius,
} from './src/theme';

import AppText from './src/components/common/AppText';

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);

  const [result, setResult] = useState(null);

  const [currentScreen, setCurrentScreen] = useState('subjects');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Khởi tạo database và dữ liệu mẫu
  useEffect(() => {
    async function loadData() {
      try {
        await initializeDatabase();
        await seedDatabase();

        const data = await getSubjects();
        setSubjects(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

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

    if (screen === 'history') {
      handleOpenHistory();
    }
  }

  // Loading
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

  // Giao diện chính
  return (
    <MainLayout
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
          onBack={handleBackFromHistory}
        />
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

