// src/services/UserService.js
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import UserModel from '../model/UserModel';

class UserService {
  constructor(database) {
    this.db = database;
    this.collectionName = 'users';
  }

  ref(uid) {
    return doc(this.db, this.collectionName, uid);
  }

  async create(user) {
    await setDoc(this.ref(user.uid), {
      ...user.toFirestore(),
      createdAt: serverTimestamp(),
    });
  }

  async get(uid) {
    const snap = await getDoc(this.ref(uid));
    return snap.exists() ? UserModel.fromFirestore(uid, snap.data()) : null;
  }

  async update(uid, data) {
    await updateDoc(this.ref(uid), data);
  }
  async markPasswordChanged(uid) {
    await updateDoc(this.ref(uid), {
      passwordUpdatedAt: serverTimestamp(),
    });
  }
}

export default new UserService(db);