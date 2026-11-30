import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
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
    setCurrentScreen('exams');
  }

  // Hiển thị loading
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>
          Đang tải QuizHub...
        </Text>
      </View>
    );
  }

  // Hiển thị lỗi
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          Lỗi: {error}
        </Text>

        <TouchableOpacity onPress={() => setError('')}>
          <Text style={styles.backText}>Đóng</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // MÀN HÌNH LÀM BÀI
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

  // MÀN HÌNH KẾT QUẢ
  if (currentScreen === 'result') {
    return (
      <ResultScreen
        result={result}
        onBack={() => setCurrentScreen('exams')}
        onHistory={handleOpenHistory}
      />
    );
  }

  // MÀN HÌNH LỊCH SỬ
  if (currentScreen === 'history') {
    return (
      <HistoryScreen
        userId={1}
        onBack={handleBackFromHistory}
      />
    );
  }

  // GIAO DIỆN CHÍNH
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>QuizHub</Text>

        <Text style={styles.subtitle}>
          Nền tảng ôn tập và luyện thi trắc nghiệm
        </Text>
      </View>

      {currentScreen === 'exams' && selectedSubject ? (
        <>
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBackToSubjects}
            >
              <Text style={styles.backText}>
                ← Quay lại môn học
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleOpenHistory}
            >
              <Text style={styles.historyButton}>
                Lịch sử thi
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.heading}>
            {selectedSubject.name}
          </Text>

          <FlatList
            data={exams}
            keyExtractor={(item) => String(item.id)}
            ListEmptyComponent={
              <Text>Chưa có đề thi trong môn học này.</Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => handleStartExam(item)}
              >
                <Text style={styles.cardTitle}>
                  {item.title}
                </Text>

                <Text style={styles.description}>
                  {item.description}
                </Text>

                <Text style={styles.duration}>
                  Thời gian: {item.duration} phút
                </Text>

                <Text style={styles.action}>
                  Bắt đầu thi →
                </Text>
              </TouchableOpacity>
            )}
          />
        </>
      ) : (
        <>
          <Text style={styles.heading}>
            Chọn môn học
          </Text>

          <FlatList
            data={subjects}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => handleSelectSubject(item)}
              >
                <Text style={styles.cardTitle}>
                  {item.name}
                </Text>

                <Text style={styles.description}>
                  {item.description}
                </Text>

                <Text style={styles.action}>
                  Xem đề thi →
                </Text>
              </TouchableOpacity>
            )}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 20,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  header: {
    marginTop: 20,
    marginBottom: 30,
  },

  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4F46E5',
  },

  subtitle: {
    color: '#64748B',
    marginTop: 5,
  },

  heading: {
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 18,
    color: '#1E293B',
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  description: {
    color: '#64748B',
    marginTop: 8,
  },

  duration: {
    marginTop: 12,
    color: '#475569',
  },

  action: {
    color: '#4F46E5',
    fontWeight: 'bold',
    marginTop: 15,
  },

  backButton: {
    marginBottom: 5,
  },

  backText: {
    color: '#4F46E5',
    fontWeight: 'bold',
  },

  historyButton: {
    color: '#4F46E5',
    fontWeight: 'bold',
  },

  loadingText: {
    marginTop: 12,
  },

  error: {
    color: '#DC2626',
    fontSize: 16,
    marginBottom: 15,
  },
});
