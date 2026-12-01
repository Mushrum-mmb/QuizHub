// src/context/AuthContext.js
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import authService from '../services/authService';
import userService from '../services/userService';
import UserModel from '../model/UserModel';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // UserModel
  const [initializing, setInitializing] = useState(true);
  const registeringRef = useRef(false);

  const loadProfile = useCallback(async (firebaseUser) => {
    let profile = await userService.get(firebaseUser.uid);
    if (!profile) {
      profile = new UserModel({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        fullName: firebaseUser.displayName || '',
      });
    }
    setUser(profile);
  }, []);

  useEffect(() => {
    const unsubscribe = authService.onAuthChanged(async (firebaseUser) => {
      // Đang đăng ký: bỏ qua phiên tạm do Firebase tự đăng nhập
      if (registeringRef.current) return;

      try {
        if (firebaseUser) await loadProfile(firebaseUser);
        else setUser(null);
      } finally {
        setInitializing(false);
      }
    });
    return unsubscribe;
  }, [loadProfile]);

  const value = {
    user,
    initializing,
    isAuthenticated: !!user,

    login: (data) => authService.login(data),

    // Đăng ký xong => đăng xuất, để người dùng tự đăng nhập
    register: async (data) => {
      registeringRef.current = true;
      try {
        await authService.register(data);
        await authService.logout();
      } finally {
        registeringRef.current = false;
      }
    },

    logout: () => authService.logout(),

    updateProfile: async (data) => {
      await authService.updateUserProfile(data);
      setUser(new UserModel({ ...user, ...data }));
    },

    changePassword: (current, next) => authService.changePassword(current, next),
    resetPassword: (email) => authService.sendResetEmail(email),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong AuthProvider');
  return ctx;
}