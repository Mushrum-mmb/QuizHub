
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function ResultScreen({ result, onBack, onHistory }) {
  const {
    score,
    correctCount,
    totalQuestions,
    wrongCount,
  } = result;

  const percentage = totalQuestions > 0
    ? Math.round((correctCount / totalQuestions) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hoàn thành bài thi!</Text>

      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>Điểm của bạn</Text>

        <Text style={styles.score}>
          {score.toFixed(2)}
          <Text style={styles.outOf}> / 10</Text>
        </Text>

        <Text style={styles.percentage}>
          {percentage}% câu trả lời đúng
        </Text>
      </View>

      <View style={styles.statistics}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalQuestions}</Text>
          <Text style={styles.statLabel}>Tổng câu</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#16A34A' }]}>
            {correctCount}
          </Text>
          <Text style={styles.statLabel}>Câu đúng</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#DC2626' }]}>
            {wrongCount}
          </Text>
          <Text style={styles.statLabel}>Câu sai/chưa trả lời</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={onHistory}
      >
        <Text style={styles.primaryButtonText}>
          Xem lịch sử thi
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={onBack}
      >
        <Text style={styles.secondaryButtonText}>
          Quay về danh sách đề thi
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1E293B',
    marginBottom: 30,
  },
  scoreCard: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  scoreLabel: {
    fontSize: 16,
    color: '#64748B',
  },
  score: {
    fontSize: 58,
    fontWeight: 'bold',
    color: '#4F46E5',
    marginVertical: 10,
  },
  outOf: {
    fontSize: 22,
    color: '#94A3B8',
  },
  percentage: {
    color: '#64748B',
  },
  statistics: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 25,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statNumber: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#334155',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 5,
  },
  primaryButton: {
    backgroundColor: '#4F46E5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  secondaryButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryButtonText: {
    color: '#4F46E5',
    fontWeight: 'bold',
  },
});
