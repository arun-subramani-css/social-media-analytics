import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyA3qaQWOPFS7ksvfqb5nJKvKsJSEMMqb9U",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "social-media-analytics-737fd.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "social-media-analytics-737fd",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "social-media-analytics-737fd.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "849128636383",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:849128636383:web:85826be3fe2c7a5f3c0e6a",
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-NX4QLS26Q5"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
export const firestore = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Import Firebase Auth functions
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

// Import Firebase Realtime Database functions
import {
  ref,
  set,
  get,
  update,
  remove,
  onValue,
  off,
  push,
  child
} from 'firebase/database';

// Import Firebase Firestore functions
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  onSnapshot
} from 'firebase/firestore';

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  ref,
  set,
  get,
  update,
  remove,
  onValue,
  off,
  push,
  child,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  onSnapshot
};
