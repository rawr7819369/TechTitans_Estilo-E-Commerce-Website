// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "estilo-qm3h8",
  "appId": "1:670802181399:web:dc4638bcd4e84ab8800b52",
  "storageBucket": "estilo-qm3h8.firebasestorage.app",
  "apiKey": "AIzaSyDaj3o17nQwRN4yKGprNZR8eXiKqYd0JbU",
  "authDomain": "estilo-qm3h8.firebaseapp.com",
  "messagingSenderId": "670802181399",
  "measurementId": ""
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Analytics only in the browser
let analytics;
if (typeof window !== "undefined") {
  analytics = getAnalytics(app);
}
export { analytics };
