import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Your Firebase configuration - Replace with your actual config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyAIEw-Hm9dFoDpTieUkGWHAYvpqmDZVnEM",
  authDomain: "campus-pulse-420d0.firebaseapp.com",
  projectId: "campus-pulse-420d0",
  storageBucket: "campus-pulse-420d0.firebasestorage.app",
  messagingSenderId: "154699387467",
  appId: "1:154699387467:web:2ef2b1f5bf9e5d116df3ce",
  measurementId: "G-0Q1C4WKW87"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Firebase Authentication
export const auth = getAuth(app);

export default app;