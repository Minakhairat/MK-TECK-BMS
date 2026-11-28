import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, testConnection, isPrimaryAdminEmail } from '../lib/firebase';
import { checkIsAdmin, syncUserProfile } from '../services/mkTeckService';

interface AuthContextType {
  user: User | null;
  role: 'admin' | 'client' | null;
  isAdmin: boolean;
  isPrimaryAdmin: boolean;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  isAdmin: false,
  isPrimaryAdmin: false,
  loading: true,
  loginWithGoogle: async () => {},
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'admin' | 'client' | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isPrimaryAdmin, setIsPrimaryAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.email) {
        try {
          const primaryCheck = isPrimaryAdminEmail(currentUser.email);
          const adminCheck = primaryCheck || (await checkIsAdmin(currentUser.email));
          setIsPrimaryAdmin(primaryCheck);
          setIsAdmin(adminCheck);

          const syncedRole = await syncUserProfile(
            currentUser.uid,
            currentUser.email,
            currentUser.displayName || undefined,
            adminCheck ? 'admin' : 'client'
          );
          setRole(syncedRole);
        } catch (e) {
          console.error('Error resolving MK-Teck user profile:', e);
          const primaryCheck = isPrimaryAdminEmail(currentUser.email);
          setIsPrimaryAdmin(primaryCheck);
          setIsAdmin(primaryCheck);
          setRole(primaryCheck ? 'admin' : 'client');
        }
      } else {
        setRole(null);
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: string }).code === 'auth/popup-closed-by-user'
      ) {
        return;
      }
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setRole(null);
      setIsAdmin(false);
      setIsPrimaryAdmin(false);
    } catch (error) {
      console.error('Sign Out Error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isPrimaryAdmin,
        loading,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
