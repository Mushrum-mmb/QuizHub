
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyC5imkMQMk9AtpEG53wLAswc2ZOFWJoGXA",
  authDomain: "quizhub-e9643.firebaseapp.com",
  projectId: "quizhub-e9643",
  storageBucket: "quizhub-e9643.firebasestorage.app",
  messagingSenderId: "362284570673",
  appId: "1:362284570673:web:b440f7c8e19e872a8b1d10",
  measurementId: "G-7CBCM05QQL"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Lưu phiên đăng nhập vào AsyncStorage => mở lại app vẫn đăng nhập
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  auth = getAuth(app); // đã khởi tạo (hot reload)
}

export { app, auth };
export const db = getFirestore(app);