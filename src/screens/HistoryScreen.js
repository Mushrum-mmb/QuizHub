
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { getAttemptHistory } from '../services/quizService';

export default function HistoryScreen({ userId = 1, onBack }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await getAttemptHistory(userId);
        setHistory(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [userId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Đang tải lịch sử...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>← Quay lại</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Lịch sử làm bài</Text>

      {error ? (
        <Text style={styles.empty}>{error}</Text>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Bạn chưa có lượt thi nào.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.examTitle}>
                {item.exam_title}
              </Text>

              <Text style={styles.subject}>
                {item.subject_name}
              </Text>

              <View style={styles.row}>
                <Text>Điểm số</Text>
                <Text style={styles.score}>
                  {Number(item.score).toFixed(2)}/10
                </Text>
              </View>

              <View style={styles.row}>
                <Text>Kết quả</Text>
                <Text>
                  {item.correct_count}/{item.total_questions} câu đúng
                </Text>
              </View>

              <Text style={styles.date}>
                Thời gian: {item.submitted_at || 'Chưa nộp'}
              </Text>

              <Text style={styles.status}>
                {item.status === 'submitted' ? 'Đã hoàn thành' : 'Đang làm'}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F8FAFC',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  back: {
    color: '#4F46E5',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1E293B',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  examTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  subject: {
    color: '#64748B',
    marginTop: 5,
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
  },
  score: {
    color: '#4F46E5',
    fontWeight: 'bold',
  },
  date: {
    color: '#64748B',
    marginTop: 10,
    fontSize: 12,
  },
  status: {
    color: '#16A34A',
    marginTop: 10,
    fontWeight: 'bold',
  },
  empty: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 30,
  },
});
