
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

export default function RegisterScreen({ onNavigate }) {

  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirm: '',
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const setField = (key) => (value) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function handleRegister() {

    const errs = Validator.collect({
      fullName: Validator.fullName(form.fullName),
      email: Validator.email(form.email),
      password: Validator.password(form.password),
      confirm: Validator.confirmPassword(
        form.password,
        form.confirm
      ),
    });

    setErrors(errs);

    if (Object.keys(errs).length) return;

    setLoading(true);
    setMessage(null);

    try {

      await register(form);

      // Đăng ký thành công
      // AuthContext đã đăng xuất phiên đăng ký
      // Quay về màn hình đăng nhập

      onNavigate('login');

    } catch (e) {

      setMessage({
        type: 'danger',
        text: e.message,
      });

    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Tạo tài khoản"
      subtitle="Bắt đầu hành trình luyện tập cùng QuizHub"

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
            Đã có tài khoản?
          </AppText>

          <Pressable
            onPress={() => onNavigate('login')}
          >
            <AppText
              variant="caption"
              color={theme.colors.primary}
              weight="700"
            >
              Đăng nhập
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
        label="Họ và tên"
        placeholder="Nguyễn Văn A"
        value={form.fullName}
        onChangeText={setField('fullName')}
        error={errors.fullName}
      />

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
        placeholder="Tối thiểu 6 ký tự"
        value={form.password}
        onChangeText={setField('password')}
        error={errors.password}
        secureTextEntry
      />

      <Input
        label="Nhập lại mật khẩu"
        placeholder="••••••"
        value={form.confirm}
        onChangeText={setField('confirm')}
        error={errors.confirm}
        secureTextEntry
      />

      <Button
        title="Đăng ký"
        block
        size="large"
        loading={loading}
        onPress={handleRegister}
      />

    </AuthLayout>
  );
}
