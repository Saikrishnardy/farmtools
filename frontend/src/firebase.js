// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyA2cGaC6tRy0x5iKLMQg38hbY768zRUY5Q",
  authDomain: "farmtools1810.firebaseapp.com",
  projectId: "farmtools1810",
  storageBucket: "farmtools1810.appspot.com", // ✅ FIXED HERE
  messagingSenderId: "894743249153",
  appId: "1:894743249153:web:0ba0dc24d8ffe43eb29b00"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
