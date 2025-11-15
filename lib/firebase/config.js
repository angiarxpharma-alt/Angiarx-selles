// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDEKq8sC16hf4WEBdo3rNu110tICnva4h0",
  authDomain: "angiarx-salles.firebaseapp.com",
  projectId: "angiarx-salles",
  storageBucket: "angiarx-salles.firebasestorage.app",
  messagingSenderId: "647541188622",
  appId: "1:647541188622:web:f3bcab267e1d81fa09745f",
  measurementId: "G-4QT0QEV727"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Initialize Analytics (only in browser)
let analytics = null;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { analytics };
export default app;

