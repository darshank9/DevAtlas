import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD6CKd9s-UKLwBGI0ytdtt8aCzevM2AwGE",
  authDomain: "devatlas-2216.firebaseapp.com",
  projectId: "devatlas-2216",
  storageBucket: "devatlas-2216.appspot.com",
  messagingSenderId: "1014969002580",
  appId: "1:1014969002580:web:7df81b4afe887a1197dbc1",
  measurementId: "G-R9G5XCXRQR"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// Initialize storage with error handling
let storage;
try {
  storage = getStorage(app);
  
  // Connect to emulator only in development
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    connectStorageEmulator(storage, "localhost", 9199);
    console.log("Connected to Firebase Storage Emulator");
  }
} catch (error) {
  console.warn("Firebase Storage not available:", error.message);
  // Create a mock storage object to prevent crashes
  storage = {
    // Mock methods to prevent errors
    ref: () => ({
      // Mock upload method
      put: () => Promise.reject(new Error("Storage not configured")),
    }),
  };
}

export { auth, db, provider, storage };