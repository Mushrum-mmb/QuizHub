// src/services/AuthService.js
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  updatePassword,
  sendPasswordResetEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import UserModel from '../model/UserModel';
import userService from './userService';

class AuthService {
  constructor(firebaseAuth, users) {
    this.auth = firebaseAuth;
    this.users = users;
  }

  get currentUser() {
    return this.auth.currentUser;
  }

  onAuthChanged(callback) {
    return onAuthStateChanged(this.auth, callback);
  }

  async register({ fullName, email, password }) {
    try {
      const cred = await createUserWithEmailAndPassword(
        this.auth,
        email.trim(),
        password
      );
      await updateProfile(cred.user, { displayName: fullName.trim() });

      const profile = new UserModel({
        uid: cred.user.uid,
        email: cred.user.email,
        fullName: fullName.trim(),
      });
      await this.users.create(profile);
      return profile;
    } catch (e) {
      throw new Error(AuthService.mapError(e.code));
    }
  }

  async login({ email, password }) {
    try {
      const cred = await signInWithEmailAndPassword(
        this.auth,
        email.trim(),
        password
      );
      return cred.user;
    } catch (e) {
      throw new Error(AuthService.mapError(e.code));
    }
  }

  async logout() {
    await signOut(this.auth);
  }

  async updateUserProfile({ fullName, phone }) {
    const user = this.currentUser;
    if (!user) throw new Error('Bạn chưa đăng nhập');
    try {
      await updateProfile(user, { displayName: fullName.trim() });
      await this.users.update(user.uid, {
        fullName: fullName.trim(),
        phone: (phone || '').trim(),
      });
    } catch (e) {
      throw new Error(AuthService.mapError(e.code));
    }
  }

  // Đổi mật khẩu cần xác thực lại bằng mật khẩu hiện tại
    async changePassword(currentPassword, newPassword) {
    const user = this.currentUser;
    if (!user) throw new Error('Bạn chưa đăng nhập');

    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword); // cập nhật mật khẩu trong Firebase Auth
    } catch (e) {
      throw new Error(AuthService.mapError(e.code));
    }

    // Ghi dấu thời điểm đổi (không lưu mật khẩu). Lỗi ở bước này không làm hỏng việc đổi mật khẩu.
    try {
      await this.users.markPasswordChanged(user.uid);
    } catch (e) {
      console.warn('Không ghi được passwordUpdatedAt', e);
    }
  }

  async sendResetEmail(email) {
    try {
      await sendPasswordResetEmail(this.auth, email.trim());
    } catch (e) {
      throw new Error(AuthService.mapError(e.code));
    }
  }

  static mapError(code) {
    const messages = {
      'auth/email-already-in-use': 'Email này đã được đăng ký',
      'auth/invalid-email': 'Email không hợp lệ',
      'auth/weak-password': 'Mật khẩu quá yếu (tối thiểu 6 ký tự)',
      'auth/user-not-found': 'Tài khoản không tồn tại',
      'auth/wrong-password': 'Mật khẩu không đúng',
      'auth/invalid-credential': 'Email hoặc mật khẩu không đúng',
      'auth/too-many-requests': 'Thao tác quá nhiều lần, vui lòng thử lại sau',
      'auth/network-request-failed': 'Lỗi kết nối mạng',
      'auth/requires-recent-login': 'Vui lòng đăng nhập lại để thực hiện thao tác này',
    };
    return messages[code] || 'Đã có lỗi xảy ra, vui lòng thử lại';
  }
}

export default new AuthService(auth, userService);