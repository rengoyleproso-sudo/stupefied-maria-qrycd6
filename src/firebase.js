// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAwlslo5BGdp6XUemy8ojJn249IQvhLaeM",
  authDomain: "nag-226.firebaseapp.com",
  projectId: "nag-226",
  storageBucket: "nag-226.firebasestorage.app",
  messagingSenderId: "428836835",
  appId: "1:428836835:web:e973aeb7f94fb8837fc2d6",
  measurementId: "G-Z05LQS9GZZ",
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Firestore y Authentication
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
