// src/services/authService.ts - COMPLETE VERSION
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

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

export const authService = {
  // Register new user
  async register(email: string, password: string, displayName: string, role: 'student' | 'organizer' | 'admin' = 'student') {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    
    // Create user document in Firestore
    const userData = {
      uid: userCredential.user.uid,
      email: userCredential.user.email!,
      displayName,
      role: role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    try {
      await setDoc(doc(db, 'users', userCredential.user.uid), userData);
    } catch (error) {
      console.error('Error creating user document:', error);
      // Don't throw here - the user is created in Auth, which is most important
    }
    
    return userData;
  },

  // Login user
  async login(email: string, password: string) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  },

  // Logout user
  async logout() {
    await signOut(auth);
  },

  // Get current user data
  getCurrentUser(): User | null {
    return auth.currentUser;
  },

  // Fetch user data from Firestore (used by AuthContext)
  async fetchUserData(user: User): Promise<UserData> {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          uid: user.uid,
          email: user.email!,
          displayName: data.displayName || user.displayName || user.email!.split('@')[0],
          role: data.role || 'student',
          department: data.department,
          year: data.year,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt
        };
      } else {
        // If user document doesn't exist, return basic data
        console.warn('User document not found in Firestore');
        return {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || user.email!.split('@')[0],
          role: 'student'
        };
      }
    } catch (error) {
      console.error('Error fetching user data from Firestore:', error);
      // Fallback to basic user data
      return {
        uid: user.uid,
        email: user.email!,
        displayName: user.displayName || user.email!.split('@')[0],
        role: 'student'
      };
    }
  },

  // Optional: Add auth state listener if needed elsewhere
  onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
};