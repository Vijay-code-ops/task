// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "orchestrai-dans8",
  appId: "1:683321415377:web:6e541571a5e2ad17e5d7f0",
  storageBucket: "orchestrai-dans8.firebasestorage.app",
  apiKey: "AIzaSyDMtv8GRf3q4uOaGfTqskD_6ibN9KHnHhY",
  authDomain: "orchestrai-dans8.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "683321415377"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);


export { app, auth };