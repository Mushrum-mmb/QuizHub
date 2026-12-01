
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { spacing, radius } from '../theme';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Input from '../components/common/input';
import Validator from '../utils/validation';
import { useAuth } from '../context/authContext';

export default function ChangePasswordScreen({
  onNavigate,
  mode = 'profile',
}) {
  const { changePassword, resetPassword } = useAuth();

  const [form, setForm] = useState({
    email: '',
    current: '',
    next: '',
    confirm: '',
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const setField = (key) => (value) =>
    setForm((f) => ({ ...f, [key]: value }));

  // QUÊN MẬT KHẨU
  async function handleForgotPassword() {
    const err = Validator.email(form.email);

    setErrors({ email: err });

    if (err) return;

    setLoading(true);
    setMessage(null);

    try {
      await resetPassword(form.email);

      setMessage({
        type: 'success',
        text: 'Đã gửi email đặt lại mật khẩu. Vui lòng kiểm tra hộp thư.',
      });

      // Chuyển về đăng nhập sau khi gửi email thành công
      setTimeout(() => {
        onNavigate('login');
      }, 2000);

    } catch (e) {
      setMessage({
        type: 'danger',
        text: e.message,
      });
    } finally {
      setLoading(false);
    }
  }

  // ĐỔI MẬT KHẨU TRONG PROFILE
  async function handleChangePassword() {
    const errs = Validator.collect({
      current: form.current
        ? null
        : 'Vui lòng nhập mật khẩu hiện tại',

      next:
        Validator.password(form.next) ||
        (form.next === form.current
          ? 'Mật khẩu mới phải khác mật khẩu cũ'
          : null),

      confirm: Validator.confirmPassword(
        form.next,
        form.confirm
      ),
    });

    setErrors(errs);

    if (Object.keys(errs).length) return;

    setLoading(true);
    setMessage(null);

    try {
      await changePassword(form.current, form.next);

      setForm({
        email: '',
        current: '',
        next: '',
        confirm: '',
      });

      setMessage({
        type: 'success',
        text: 'Đổi mật khẩu thành công',
      });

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
    <ScrollView>
      <Card style={{ maxWidth: 520 }}>

        <Badge
          variant="info"
          style={{ marginBottom: theme.spacing.lg }}
        >
          {mode === 'forgot'
            ? 'Đặt lại mật khẩu'
            : 'Đổi mật khẩu tài khoản'}
        </Badge>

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

        {mode === 'forgot' ? (
          <>
            <Input
              label="Email đăng ký"
              placeholder="email@example.com"
              value={form.email}
              onChangeText={setField('email')}
              error={errors.email}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Button
              title="Xác nhận"
              loading={loading}
              onPress={handleForgotPassword}
              style={{ marginBottom: theme.spacing.md }}
            />

            <Button
              title="Quay lại đăng nhập"
              variant="outline"
              onPress={() => onNavigate('login')}
            />
          </>
        ) : (
          <>
            <Input
              label="Mật khẩu hiện tại"
              value={form.current}
              onChangeText={setField('current')}
              error={errors.current}
              secureTextEntry
            />

            <Input
              label="Mật khẩu mới"
              value={form.next}
              onChangeText={setField('next')}
              error={errors.next}
              secureTextEntry
            />

            <Input
              label="Nhập lại mật khẩu mới"
              value={form.confirm}
              onChangeText={setField('confirm')}
              error={errors.confirm}
              secureTextEntry
            />

            <Button
              title="Cập nhật mật khẩu"
              loading={loading}
              onPress={handleChangePassword}
              style={{ marginBottom: theme.spacing.md }}
            />

            <Button
              title="Quay lại"
              variant="outline"
              onPress={() => onNavigate('profile')}
            />
          </>
        )}

      </Card>
    </ScrollView>
  );
}
