// src/screens/profile/ProfileScreen.js
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import theme from '../theme';
import AppText from '../components/common/AppText';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Input from '../components/common/input';
import Validator from '../utils/validation';
import { useAuth } from '../context/authContext';

export default function ProfileScreen({ onNavigate }) {
  const { user, updateProfile, logout } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const setField = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  // Dọn timer khi rời màn hình
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);
  async function handleSave() {
    const errs = Validator.collect({
      fullName: Validator.fullName(form.fullName),
      phone: Validator.phone(form.phone),
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setMessage(null);
    try {
      await updateProfile(form);
      setMessage({ type: 'success', text: 'Đã lưu thông tin cá nhân' });
        timerRef.current = setTimeout(() => onNavigate('home'), 1200);
    } catch (e) {
      setMessage({ type: 'danger', text: e.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Card style={styles.profileCard}>
        <View style={styles.avatar}>
          <AppText style={styles.avatarText}>{user?.initial}</AppText>
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="title">{user?.full}</AppText>
          <AppText variant="caption" color={theme.colors.textSecondary}>
            {user?.email}
          </AppText>
        </View>
        <Badge>{user?.role}</Badge>
      </Card>

      <Card style={styles.section}>
        <AppText variant="subtitle" style={styles.sectionTitle}>
          Thông tin cá nhân
        </AppText>

        {message && (
          <Badge
            variant={message.type}
            style={{ alignSelf: 'stretch', marginBottom: theme.spacing.lg, borderRadius: theme.radius.md }}
          >
            {message.text}
          </Badge>
        )}

        <Input label="Họ và tên" value={form.fullName}
          onChangeText={setField('fullName')} error={errors.fullName} />
        <Input label="Email" value={user?.email} editable={false} />
        <Input label="Số điện thoại" value={form.phone}
          onChangeText={setField('phone')} error={errors.phone} keyboardType="phone-pad" />

        <Button title="Lưu thay đổi" loading={loading} onPress={handleSave} />
      </Card>

      <Card style={styles.section}>
        <AppText variant="subtitle" style={styles.sectionTitle}>
          Bảo mật
        </AppText>
        <Button
          title="Đổi mật khẩu"
          variant="secondary"
          onPress={() => onNavigate('changePassword')}
          style={{ marginBottom: theme.spacing.md }}
        />
        <Button title="Đăng xuất" variant="danger" onPress={logout} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: theme.colors.primary, fontSize: 22, fontWeight: '700' },
  section: { marginBottom: theme.spacing.lg },
  sectionTitle: { marginBottom: theme.spacing.lg },
});