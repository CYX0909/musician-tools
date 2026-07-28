import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db, isFirebaseConfigured } from "../services/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUserProfile = useCallback(async (user = currentUser) => {
    if (!user || !db) {
      setUserProfile(null);
      return null;
    }

    try {
      const profileRef = doc(db, "users", user.uid);
      const profileSnapshot = await getDoc(profileRef);
      const profile = profileSnapshot.exists() ? profileSnapshot.data() : null;
      setUserProfile(profile);
      return profile;
    } catch (error) {
      console.error("Failed to refresh user profile.", error);
      setUserProfile(null);
      return null;
    }
  }, [currentUser]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setCurrentUser(null);
      setUserProfile(null);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      setCurrentUser(user);

      if (!user) {
        setUserProfile(null);
        setLoading(false);
        return;
      }

      await refreshUserProfile(user);
      setLoading(false);
    });

    return unsubscribe;
  }, [refreshUserProfile]);

  const value = useMemo(
    () => ({
      currentUser,
      userProfile,
      loading,
      refreshUserProfile,
      role: userProfile?.role || null,
      status: userProfile?.status || null
    }),
    [currentUser, loading, refreshUserProfile, userProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
