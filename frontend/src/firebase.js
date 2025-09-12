// Import Firebase
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";


// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA2cGaC6tRy0x5iKLMQg38hbY768zRUY5Q",
  authDomain: "farmtools1810.firebaseapp.com",
  projectId: "farmtools1810",
  storageBucket: "farmtools1810.firebasestorage.app",
  messagingSenderId: "894743249153",
  appId: "1:894743249153:web:0ba0dc24d8ffe43eb29b00"
};



// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
