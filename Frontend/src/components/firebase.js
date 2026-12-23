import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyD6CKd9s-UKLwBGI0ytdtt8aCzevM2AwGE",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "devatlas-2216.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "devatlas-2216",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "devatlas-2216.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1014969002580",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1014969002580:web:7df81b4afe887a1197dbc1",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-R9G5XCXRQR",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

let storage;
try {
  storage = getStorage(app);
  if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === "true") {
    connectStorageEmulator(storage, "localhost", 9199);
    console.log("Connected to Firebase Storage Emulator");
  }
} catch (error) {
  console.warn("Firebase Storage not available:", error.message);
  storage = {
    ref: () => ({
      put: () => Promise.reject(new Error("Storage not configured")),
    }),
  };
}

export { auth, db, provider, storage };
