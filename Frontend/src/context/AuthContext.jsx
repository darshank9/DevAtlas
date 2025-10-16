import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateEmail as updateAuthEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
  onAuthStateChanged
} from "firebase/auth";
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc 
} from "firebase/firestore";
import { auth, db } from "../components/firebase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Listen for auth state changes with better error handling
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          console.log("User authenticated:", firebaseUser.uid);
          
          // Get user data from Firestore with error handling
          try {
            const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
            
            if (userDoc.exists()) {
              const userData = userDoc.data();
              const completeUser = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                ...userData
              };
              
              setUser(completeUser);
              localStorage.setItem("user", JSON.stringify(completeUser));
              setAuthError(null);
            } else {
              // Create user document if it doesn't exist
              console.log("Creating new user document...");
              const userData = {
                email: firebaseUser.email,
                name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                bio: "",
                phone: "",
                photo: "",
                createdAt: new Date().toISOString()
              };
              
              try {
                await setDoc(doc(db, "users", firebaseUser.uid), userData);
                
                const completeUser = {
                  uid: firebaseUser.uid,
                  ...userData
                };
                
                setUser(completeUser);
                localStorage.setItem("user", JSON.stringify(completeUser));
                setAuthError(null);
              } catch (createError) {
                console.error("Error creating user document:", createError);
                setAuthError("Failed to create user profile. Please try again.");
                
                // Fallback: set basic user data without Firestore
                const fallbackUser = {
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                  bio: "",
                  phone: "",
                  photo: ""
                };
                
                setUser(fallbackUser);
                localStorage.setItem("user", JSON.stringify(fallbackUser));
              }
            }
          } catch (firestoreError) {
            console.error("Firestore access error:", firestoreError);
            setAuthError("Cannot access user data. Please check permissions.");
            
            // Fallback: use basic user info from auth
            const fallbackUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
              bio: "",
              phone: "",
              photo: ""
            };
            
            setUser(fallbackUser);
            localStorage.setItem("user", JSON.stringify(fallbackUser));
          }
        } catch (error) {
          console.error("Error in auth state change:", error);
          setAuthError("Authentication error. Please try again.");
        }
      } else {
        console.log("User signed out");
        setUser(null);
        localStorage.removeItem("user");
        setAuthError(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Register with Firebase
  const register = async (name, email, password) => {
    try {
      setAuthError(null);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Try to create user document in Firestore
      const userData = {
        name,
        email,
        bio: "",
        phone: "",
        photo: "",
        createdAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, "users", firebaseUser.uid), userData);
      } catch (firestoreError) {
        console.warn("Could not save to Firestore:", firestoreError);
        // Continue without Firestore - user can still use the app
      }

      const completeUser = {
        uid: firebaseUser.uid,
        ...userData
      };
      
      setUser(completeUser);
      localStorage.setItem("user", JSON.stringify(completeUser));

      return { user: completeUser };
    } catch (error) {
      const errorMessage = error.code === 'auth/email-already-in-use' 
        ? 'This email is already registered.' 
        : 'Registration failed. Please try again.';
      
      setAuthError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Login with Firebase
  const login = async (email, password) => {
    try {
      setAuthError(null);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Try to get user data from Firestore, but fallback if not available
      let userData = {};
      try {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          userData = userDoc.data();
        }
      } catch (firestoreError) {
        console.warn("Could not access Firestore:", firestoreError);
        // Continue with basic user data
      }

      const completeUser = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        name: userData.name || firebaseUser.email.split('@')[0],
        bio: userData.bio || "",
        phone: userData.phone || "",
        photo: userData.photo || "",
        ...userData
      };
      
      setUser(completeUser);
      localStorage.setItem("user", JSON.stringify(completeUser));
      
      return { user: completeUser };
    } catch (error) {
      const errorMessage = error.code === 'auth/user-not-found' 
        ? 'No account found with this email.' 
        : error.code === 'auth/wrong-password'
        ? 'Incorrect password.'
        : 'Login failed. Please try again.';
      
      setAuthError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      localStorage.removeItem("user");
      setAuthError(null);
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  };

  // Update profile with Firestore fallback
  const updateProfile = async (profileData) => {
    try {
      if (!user || !user.uid) {
        throw new Error("No user is currently logged in");
      }

      // Try to update in Firestore
      try {
        await updateDoc(doc(db, "users", user.uid), profileData);
      } catch (firestoreError) {
        console.warn("Could not update Firestore:", firestoreError);
        // Continue without Firestore update
      }

      const updatedUser = {
        ...user,
        ...profileData
      };
      
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      return updatedUser;
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  };

  // Update email (requires reauthentication)
  const updateEmail = async (newEmail, password) => {
    try {
      if (!user || !auth.currentUser) {
        throw new Error("No user is currently logged in");
      }

      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updateAuthEmail(auth.currentUser, newEmail);

      // Try to update email in Firestore
      try {
        await updateDoc(doc(db, "users", user.uid), { email: newEmail });
      } catch (firestoreError) {
        console.warn("Could not update email in Firestore:", firestoreError);
      }

      const updatedUser = {
        ...user,
        email: newEmail
      };
      
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      return updatedUser;
    } catch (error) {
      console.error("Error updating email:", error);
      throw error;
    }
  };

  // Reauthenticate user
  const reauthenticate = async (password) => {
    try {
      if (!user || !auth.currentUser) {
        throw new Error("No user is currently logged in");
      }

      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(auth.currentUser, credential);
      return true;
    } catch (error) {
      console.error("Reauthentication failed:", error);
      throw new Error("Reauthentication failed. Please check your password.");
    }
  };

  const value = {
    user,
    loading,
    authError,
    register,
    login,
    logout,
    updateProfile,
    updateEmail,
    reauthenticate,
    clearError: () => setAuthError(null)
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};