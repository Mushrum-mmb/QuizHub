// src/utils/Validator.js
export default class Validator {
  static email(value) {
    if (!value?.trim()) return 'Vui lòng nhập email';
    if (!/^\S+@\S+\.\S+$/.test(value.trim())) return 'Email không hợp lệ';
    return null;
  }

  static password(value) {
    if (!value) return 'Vui lòng nhập mật khẩu';
    if (value.length < 6) return 'Mật khẩu tối thiểu 6 ký tự';
    return null;
  }

  static fullName(value) {
    if (!value?.trim()) return 'Vui lòng nhập họ tên';
    if (value.trim().length < 2) return 'Họ tên quá ngắn';
    return null;
  }

  static phone(value) {
    if (!value) return null; // không bắt buộc
    if (!/^(0|\+84)\d{9}$/.test(value.trim())) return 'Số điện thoại không hợp lệ';
    return null;
  }

  static confirmPassword(password, confirm) {
    if (!confirm) return 'Vui lòng nhập lại mật khẩu';
    if (password !== confirm) return 'Mật khẩu nhập lại không khớp';
    return null;
  }

  // Trả về object lỗi; rỗng nghĩa là hợp lệ
  static collect(rules) {
    const errors = {};
    Object.entries(rules).forEach(([field, msg]) => {
      if (msg) errors[field] = msg;
    });
    return errors;
  }
}