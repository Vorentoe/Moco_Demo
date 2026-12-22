import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  auth,
  googleProvider,
  isBootstrapAdminEmail,
} from '../lib/firebase';
import { loadMyAccess } from '../lib/dataClient';

export type StaffRole = 'admin' | 'editor' | 'reviewer';

export interface StaffProfile {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  departmentId: string;
  active: boolean;
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  staffProfile: StaffProfile | null;
  isAdmin: boolean;
  isStaff: boolean;
  staffLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshStaffRole: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [staffProfile, setStaffProfile] = useState<StaffProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [staffLoading, setStaffLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadRoleForUser = useCallback(async (u: User | null) => {
    if (!u || !u.emailVerified) {
      setStaffProfile(null);
      setIsAdmin(false);
      setStaffLoading(false);
      return;
    }

    setStaffLoading(true);
    try {
      const { isAdmin: adminFound, profile: data } = await loadMyAccess();
      const profile: StaffProfile | null = data && {
        uid: String(data.id || u.uid),
        email: String(data.email || u.email || ''),
        displayName: String(data.displayName || u.displayName || 'County Staff'),
        role: (data.role as StaffRole) || 'reviewer',
        departmentId: String(data.departmentId || 'ALL'),
        active: Boolean(data.active),
      };

      setIsAdmin(adminFound);
      setStaffProfile(profile);
    } catch (err) {
      console.error('Failed to verify staff role:', err);
      setIsAdmin(isBootstrapAdminEmail(u.email, u.emailVerified));
      setStaffProfile(null);
    } finally {
      setStaffLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void loadRoleForUser(nextUser);
    });
    return unsubscribe;
  }, [loadRoleForUser]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshStaffRole = useCallback(async () => {
    await loadRoleForUser(auth.currentUser);
  }, [loadRoleForUser]);

  const isStaff = isAdmin || Boolean(staffProfile?.active);

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        staffProfile,
        isAdmin,
        isStaff,
        staffLoading,
        authError,
        signInWithGoogle,
        signOutUser,
        refreshStaffRole,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
