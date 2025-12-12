// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA3qaQWOPFS7ksvfqb5nJKvKsJSEMMqb9U",
  authDomain: "social-media-analytics-737fd.firebaseapp.com",
  databaseURL: "https://social-media-analytics-737fd-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "social-media-analytics-737fd",
  storageBucket: "social-media-analytics-737fd.appspot.com",
  messagingSenderId: "849128636383",
  appId: "1:849128636383:web:85826be3fe2c7a5f3c0e6a",
  measurementId: "G-NX4QLS26Q5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const db = getFirestore(app);
let analytics;

// Initialize analytics only in the browser
if (typeof window !== 'undefined') {
  isSupported().then(yes => yes && (analytics = getAnalytics(app)));
}

// Use emulators in development
if (process.env.NODE_ENV === 'development') {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099');
    connectFirestoreEmulator(db, 'localhost', 8080);
    console.log('Using Firebase emulators');
  } catch (error) {
    console.log('Error connecting to emulators:', error);
  }
}

export { app, auth, db, analytics };
