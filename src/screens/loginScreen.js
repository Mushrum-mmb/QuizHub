
import React, { useState } from 'react';
import { View, Pressable } from 'react-native';

import theme from '../theme';
import AuthLayout from '../components/layout/authLayout';
import Input from '../components/common/input';
import Button from '../components/common/Button';
import AppText from '../components/common/AppText';
import Badge from '../components/common/Badge';
import Validator from '../utils/validation';

import { useAuth } from '../context/authContext';

export default function LoginScreen({ onNavigate }) {

  const { login, resetPassword } = useAuth();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const setField = (key) => (value) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function handleLogin() {

    const errs = Validator.collect({
      email: Validator.email(form.email),
      password: Validator.password(form.password),
    });

    setErrors(errs);

    if (Object.keys(errs).length) return;

    setLoading(true);
    setMessage(null);

    try {
      await login(form);

      // AuthContext tự cập nhật user
      // AppContent tự chuyển sang giao diện chính

    } catch (e) {
      setMessage({
        type: 'danger',
        text: e.message,
      });

    } finally {
      setLoading(false);
    }
  }

  function handleForgot() {
  onNavigate('changePassword');
}

  return (
    <AuthLayout
      title="Đăng nhập"
      subtitle="Chào mừng bạn đến với QuizHub"

      footer={
        <View
          style={{
            flexDirection: 'row',
            marginTop: theme.spacing.xl,
            gap: 4,
          }}
        >
          <AppText
            variant="caption"
            color={theme.colors.textSecondary}
          >
            Chưa có tài khoản?
          </AppText>

          <Pressable
            onPress={() => onNavigate('register')}
          >
            <AppText
              variant="caption"
              color={theme.colors.primary}
              weight="700"
            >
              Đăng ký ngay
            </AppText>
          </Pressable>
        </View>
      }
    >

      {message && (
        <Badge
          variant={message.type}
          style={{
            alignSelf: 'stretch',
            marginBottom: theme.spacing.lg,
            borderRadius: theme.radius.md,
          }}
        >
          {message.text}
        </Badge>
      )}

      <Input
        label="Email"
        placeholder="email@example.com"
        value={form.email}
        onChangeText={setField('email')}
        error={errors.email}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Input
        label="Mật khẩu"
        placeholder="••••••"
        value={form.password}
        onChangeText={setField('password')}
        error={errors.password}
        secureTextEntry
      />

      <Pressable
        onPress={handleForgot}
        style={{
          alignSelf: 'flex-end',
          marginBottom: theme.spacing.lg,
        }}
      >
        <AppText
          variant="caption"
          color={theme.colors.primary}
          weight="600"
        >
          Quên mật khẩu?
        </AppText>
      </Pressable>

      <Button
        title="Đăng nhập"
        block
        size="large"
        loading={loading}
        onPress={handleLogin}
      />

    </AuthLayout>
  );
}
