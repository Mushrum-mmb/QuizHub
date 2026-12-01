// src/navigation/AppNavigator.js
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import theme from '../theme';
import { useAuth } from '../context/authContext';
import { getScreenConfig } from '../config/screenConfig';

import MainLayout from '../components/layout/MainLayout';

import LoginScreen from '../screens/loginScreen';
import RegisterScreen from '../screens/registerScreen';
import HomeScreen from '../screens/HomeScreen';
import SubjectScreen from '../screens/SubjectScreen';
import ExamScreen from '../screens/ExamScreen';
import QuizScreen from '../screens/QuizScreen';
import ResultScreen from '../screens/ResultScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/profileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';

const SCREENS = {
  home: HomeScreen,
  subjects: SubjectScreen,
  exams: ExamScreen,
  quiz: QuizScreen,
  result: ResultScreen,
  history: HistoryScreen,
  profile: ProfileScreen,
  changePassword: ChangePasswordScreen,
};

export default function AppNavigator() {
  const { isAuthenticated, initializing, logout } = useAuth();

  const [authRoute, setAuthRoute] = useState({ name: 'login', params: undefined });
  const [route, setRoute] = useState({ name: 'home', params: undefined });

  // Đăng nhập thành công (hoặc mở lại app còn phiên) => vào HomeScreen
  useEffect(() => {
    if (isAuthenticated) {
      setRoute({ name: 'home', params: undefined });
    }
  }, [isAuthenticated]);

  // Điều hướng giữa Đăng nhập / Đăng ký
  const goAuth = useCallback((name, params) => {
    setAuthRoute({ name, params });
  }, []);

  // Điều hướng trong app
  const navigate = useCallback(
    (name, params) => {
      if (name === 'logout') {
        setAuthRoute({ name: 'login', params }); // đặt trước để màn Đăng nhập nhận params
        logout();
        return;
      }
      if (!SCREENS[name]) return;
      setRoute({ name, params });
    },
    [logout]
  );

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    const AuthScreen = authRoute.name === 'register' ? RegisterScreen : LoginScreen;
    return <AuthScreen onNavigate={goAuth} params={authRoute.params} />;
  }

  const config = getScreenConfig(route.name);
  const Screen = SCREENS[route.name] || HomeScreen;

  return (
    <MainLayout
      title={config.title}
      subtitle={config.subtitle}
      activeScreen={config.activeScreen}
      onNavigate={navigate}
    >
      <Screen onNavigate={navigate} params={route.params} />
    </MainLayout>
  );
}