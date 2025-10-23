// src/types/user.ts
export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  role: 'student' | 'organizer' | 'admin';
  department?: string;
  year?: string;
  createdAt?: any;
  updatedAt?: any;
}