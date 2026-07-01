// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Credenciales de Firebase. La aplicación lee estas variables del archivo .env.local
// Si no están configuradas, el sistema entra en modo Simulación (LocalStorage) automáticamente,
// garantizando que el MVP funcione al 100% de manera inmediata para demostración.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ""
};

let app = null;
let auth = null;
let db = null;
let useRealFirebase = false;

if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "TU_API_KEY") {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    useRealFirebase = true;
    console.log("🔥 Firebase inicializado con éxito.");
  } catch (error) {
    console.error("⚠️ Error inicializando Firebase, cayendo en modo Simulación:", error);
  }
} else {
  console.log("📦 Corriendo en modo Simulación Local (LocalStorage). Configura .env para producción.");
}

export { auth, db, useRealFirebase };
export default app;
