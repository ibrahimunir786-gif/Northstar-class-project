import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  PRIMARY_ADMIN_EMAIL,
} from '../firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isStaff: boolean;
  staffLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isStaff, setIsStaff] = useState(false);
  const [staffLoading, setStaffLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsStaff(false);
        setStaffLoading(false);
        return;
      }

      if (
        nextUser.emailVerified &&
        nextUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
      ) {
        setIsStaff(true);
        setStaffLoading(false);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsStaff(false);
        setStaffLoading(false);
        return;
      }

      setStaffLoading(true);
      try {
        const roleSnap = await getDoc(doc(db, 'roles', nextUser.uid));
        setIsStaff(roleSnap.exists());
      } catch {
        setIsStaff(false);
      } finally {
        setStaffLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const errObj = error as { code?: string; message?: string };
      if (errObj?.code === 'auth/popup-closed-by-user') {
        return;
      }
      if (errObj?.code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
        return;
      }
      if (errObj?.code === 'auth/unauthorized-domain') {
        setAuthError(
          `This domain (${window.location.hostname}) is not authorized for Google Sign-In yet. Add it in Firebase Authentication → Settings → Authorized domains.`,
        );
        return;
      }
      if (errObj?.code === 'auth/network-request-failed') {
        setAuthError('Network error while connecting to Google Sign-In. Check your connection and try again.');
        return;
      }
      setAuthError('Unable to sign in with Google right now. Please try again.');
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('Unable to sign out right now. Please try again.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isStaff,
        staffLoading,
        authError,
        signInWithGoogle,
        signOutUser,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
