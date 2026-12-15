import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: "cinematch-44262.firebaseapp.com",
  projectId: "cinematch-44262",
  storageBucket: "cinematch-44262.firebasestorage.app",
  messagingSenderId: "656007897822",
  appId: "1:656007897822:web:f2d6d440e3c9bbcd57d84f",
  measurementId: "G-P6F3BTY6Y9"
};

export const auth = getAuth(initializeApp(firebaseConfig));
