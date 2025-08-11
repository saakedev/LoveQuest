// Firebase configuration for LoveQuest
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCUoC7WGnf81mX9Ebk0muKRRBhFD5eQQrk",
  authDomain: "lovequestkat.firebaseapp.com",
  projectId: "lovequestkat",
  storageBucket: "lovequestkat.firebasestorage.app",
  messagingSenderId: "34245878769",
  appId: "1:34245878769:web:d650d7ebd7424e12f4da50"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);
export const auth = getAuth(app);

export default app;