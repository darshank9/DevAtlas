import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateEmail as updateAuthEmail,
  updateProfile as updateAuthProfile,
  reauthenticateWithCredential,
  EmailAuthProvider,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db, provider } from "../components/firebase";
import { AuthContext } from "./authContextInstance";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const baseUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
            photoURL: firebaseUser.photoURL || "",
          };

          try {
            const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
            if (userDoc.exists()) {
              const userData = userDoc.data();
              const completeUser = { ...baseUser, ...userData };
              setUser(completeUser);
              localStorage.setItem("user", JSON.stringify(completeUser));
            } else {
              const newProfile = {
                email: firebaseUser.email,
                name: baseUser.displayName,
                displayName: baseUser.displayName,
                bio: "",
                phone: "",
                photoURL: baseUser.photoURL,
                createdAt: new Date().toISOString(),
              };
              await setDoc(doc(db, "users", firebaseUser.uid), newProfile).catch(() => {});
              const completeUser = { uid: firebaseUser.uid, ...newProfile };
              setUser(completeUser);
              localStorage.setItem("user", JSON.stringify(completeUser));
            }
            setAuthError(null);
          } catch (firestoreError) {
            console.warn("Firestore access warning:", firestoreError?.message);
            setUser(baseUser);
            localStorage.setItem("user", JSON.stringify(baseUser));
          }
        } catch (error) {
          console.error("Error in auth state change:", error);
          setAuthError("Authentication error. Please try again.");
        }
      } else {
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setAuthError(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const register = async (name, email, password) => {
    try {
      setAuthError(null);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      await updateAuthProfile(firebaseUser, { displayName: name });

      const userData = {
        name,
        displayName: name,
        username: name,
        email,
        bio: "",
        phone: "",
        photoURL: "",
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", firebaseUser.uid), userData).catch((err) => {
        console.warn("Could not save to Firestore:", err?.message);
      });

      const completeUser = { uid: firebaseUser.uid, ...userData };
      setUser(completeUser);
      localStorage.setItem("user", JSON.stringify(completeUser));
      return { user: completeUser };
    } catch (error) {
      const errorMessage =
        error.code === "auth/email-already-in-use"
          ? "This email is already registered."
          : error.message || "Registration failed. Please try again.";
      setAuthError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const login = async (email, password) => {
    try {
      setAuthError(null);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      const token = await firebaseUser.getIdToken();

      let userData = {};
      try {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) userData = userDoc.data();
      } catch (firestoreError) {
        console.warn("Could not access Firestore:", firestoreError?.message);
      }

      const completeUser = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: userData.displayName || userData.name || firebaseUser.displayName || firebaseUser.email?.split("@")[0],
        photoURL: userData.photoURL || firebaseUser.photoURL || "",
        ...userData,
      };

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(completeUser));
      setUser(completeUser);
      return { user: completeUser, token };
    } catch (error) {
      const errorMessage =
        error.code === "auth/user-not-found"
          ? "No account found with this email."
          : error.code === "auth/wrong-password" || error.code === "auth/invalid-credential"
          ? "Invalid email or password."
          : error.message || "Login failed. Please try again.";
      setAuthError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const loginWithGoogle = async () => {
    try {
      setAuthError(null);
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      if (!firebaseUser) throw new Error("No user returned from Google");
      const token = await firebaseUser.getIdToken();
      const completeUser = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0],
        photoURL: firebaseUser.photoURL || "",
      };
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(completeUser));
      setUser(completeUser);
      return { user: completeUser, token };
    } catch (error) {
      setAuthError("Google sign-in failed. Please try again.");
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setAuthError(null);
  };

  const updateProfile = async (profileData) => {
    if (!user || !user.uid) {
      throw new Error("No user is currently logged in");
    }

    if (auth.currentUser) {
      await updateAuthProfile(auth.currentUser, {
        displayName: profileData.displayName,
        photoURL: profileData.photoURL,
      }).catch(() => {});
    }

    await updateDoc(doc(db, "users", user.uid), profileData).catch((err) => {
      console.warn("Could not update Firestore:", err?.message);
    });

    const updatedUser = { ...user, ...profileData };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    return updatedUser;
  };

  const updateEmail = async (newEmail, password) => {
    if (!user || !auth.currentUser) {
      throw new Error("No user is currently logged in");
    }

    if (password) {
      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(auth.currentUser, credential);
    }
    await updateAuthEmail(auth.currentUser, newEmail);

    await updateDoc(doc(db, "users", user.uid), { email: newEmail }).catch((err) => {
      console.warn("Could not update email in Firestore:", err?.message);
    });

    const updatedUser = { ...user, email: newEmail };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    return updatedUser;
  };

  const reauthenticate = async (password) => {
    if (!user || !auth.currentUser) {
      throw new Error("No user is currently logged in");
    }
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(auth.currentUser, credential);
    return true;
  };

  const value = {
    user,
    setUser,
    loading,
    authError,
    register,
    login,
    loginWithGoogle,
    logout,
    updateProfile,
    updateEmail,
    reauthenticate,
    clearError: () => setAuthError(null),
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
