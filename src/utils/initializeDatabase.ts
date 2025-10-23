// src/utils/initializeDatabase.ts
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

export const initializeAdminUser = async (email: string, password: string, displayName: string) => {
  try {
    // This would typically be done through Firebase Console or a Cloud Function
    // For development, you can run this manually
    console.log('To create an admin user:');
    console.log('1. Go to Firebase Console → Authentication → Add User');
    console.log('2. Create user with email:', email);
    console.log('3. Go to Firestore → users collection');
    console.log('4. Create document with ID = user UID and data:');
    console.log(JSON.stringify({
      uid: 'USER_UID_FROM_AUTH',
      email: email,
      displayName: displayName,
      role: 'admin',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, null, 2));
    
    return { success: true, message: 'Follow console instructions to create admin user' };
  } catch (error) {
    console.error('Error initializing admin:', error);
    
    // Properly handle the unknown error type
    let errorMessage = 'An unknown error occurred';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    }
    
    return { success: false, message: errorMessage };
  }
};