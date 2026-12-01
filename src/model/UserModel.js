// src/models/UserModel.js
export default class UserModel {
  constructor({ uid, email, fullName = '', phone = '', role = 'Student', createdAt = null }) {
    this.uid = uid;
    this.email = email;
    this.fullName = fullName;
    this.phone = phone;
    this.role = role;
    this.createdAt = createdAt;
  }

  get displayName() {
    return this.fullName || this.email?.split('@')[0] || 'User';
  }

  get initial() {
    return this.displayName.charAt(0).toUpperCase();
  }

  toFirestore() {
    return {
      email: this.email,
      fullName: this.fullName,
      phone: this.phone,
      role: this.role,
      createdAt: this.createdAt,
    };
  }

  static fromFirestore(uid, data = {}) {
    return new UserModel({ uid, ...data });
  }
}