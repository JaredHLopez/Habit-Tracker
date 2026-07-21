// firebaseConfig.js
// 1. Go to https://console.firebase.google.com -> Create a project
// 2. Add a Web App (</> icon) to get these config values
// 3. Enable Authentication -> Sign-in method -> Email/Password
// 4. Enable Firestore Database -> Start in test mode (fine for a demo/interview)

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyBVQP8f6kC28oto1cX44Ues1LB8c0ZMeD4",
  authDomain: "habit-tracker-5dceb.firebaseapp.com",
  projectId: "habit-tracker-5dceb",
  storageBucket: "habit-tracker-5dceb.firebasestorage.app",
  messagingSenderId: "492217500109",
  appId: "1:492217500109:web:99709adc95bd10559d4484",
  measurementId: "G-FTKZ7GHFJB"
};

// Avoid re-initializing during fast refresh
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Auth persistence differs on native vs web
export const auth =
  Platform.OS === "web"
    ? getAuth(app)
    : (() => {
        try {
          return initializeAuth(app, {
            persistence: getReactNativePersistence(AsyncStorage),
          });
        } catch (e) {
          // initializeAuth throws if already called (fast refresh) - fall back
          return getAuth(app);
        }
      })();

export const db = getFirestore(app);
export default app;
