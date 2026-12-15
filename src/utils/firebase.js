import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: "netflix-gpt-16455.firebaseapp.com",
  projectId: "netflix-gpt-16455",
  storageBucket: "netflix-gpt-16455.firebasestorage.app",
  messagingSenderId: "757545879786",
  appId: "1:757545879786:web:ef73abcf94722949a12f93",
  measurementId: "G-5R0ZZTK9WH"
};

export const auth = getAuth(initializeApp(firebaseConfig));
