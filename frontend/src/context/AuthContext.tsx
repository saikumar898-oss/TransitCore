import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { getFirebaseClientAuth, getFirebaseClientDatabase, isFirebaseConfigured } from '../config/firebase';
import { DEMO_USERS } from '../data/demoData';
import { ApiError, isMockApiEnabled, setAuthTokenProvider } from '../services/apiClient';
import { authService } from '../services/authService';
import type { AuthContextValue, AuthUser, UserRole } from '../types/auth';
import { mapInstitutionalIdToAuthEmail } from '../utils/institutionalId';
import { readStorageItem, removeStorageItem, writeStorageItem } from '../utils/storage';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEV_PREVIEW_STORAGE_KEY = 'transitcore_dev_preview_role';

const ROLE_DASHBOARDS: Record<UserRole, string> = {
  student: '/student/dashboard',
  driver: '/driver/dashboard',
  incharge: '/incharge/dashboard',
  admin: '/admin/dashboard',
};

function readInitialDevPreviewRole(): UserRole | null {
  if (!import.meta.env.DEV || !isMockApiEnabled()) {
    return null;
  }
  const stored = readStorageItem(DEV_PREVIEW_STORAGE_KEY);
  if (stored === 'student' || stored === 'driver' || stored === 'incharge' || stored === 'admin') {
    return stored;
  }
  return null;
}

function buildDevPreviewUser(role: UserRole): AuthUser {
  const demoUser = DEMO_USERS[role];
  return {
    uid: demoUser.uid,
    institutionalId: demoUser.identifier,
    email: demoUser.identifier.includes('@')
      ? demoUser.identifier
      : `${demoUser.identifier.toLowerCase()}@transitcore.demo`,
    displayName: demoUser.displayName,
    role,
  };
}

function formatAuthFailureMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === 'ACCOUNT_NOT_PROVISIONED') {
      return 'No institutional account is provisioned for these credentials. Contact your Transport Admin.';
    }
    if (err.code === 'ACCOUNT_INACTIVE') {
      return 'This institutional account has been deactivated by Transport Admin.';
    }
    if (err.code === 'TOKEN_EXPIRED' || err.code === 'TOKEN_REVOKED') {
      return 'Your session has expired or been revoked. Please sign in again.';
    }
    if (err.code === 'NETWORK_ERROR') {
      return 'Unable to reach the TransitCore backend API. Verify the server is running.';
    }
    return err.message;
  }

  const fbCode = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
  switch (fbCode) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid Institutional ID or password.';
    case 'auth/user-disabled':
      return 'This institutional account has been disabled.';
    case 'auth/too-many-requests':
      return 'Too many failed sign-in attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication.';
    default:
      return err instanceof Error ? err.message : 'Unable to complete sign-in.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const realApiMode = !isMockApiEnabled();

  const [devPreviewRole, setDevPreviewRoleState] = useState<UserRole | null>(readInitialDevPreviewRole);
  const [liveUser, setLiveUser] = useState<AuthUser | null>(null);
  const [liveRedirect, setLiveRedirect] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(realApiMode);
  const [authError, setAuthError] = useState<string | null>(null);

  // Prevents onIdTokenChanged from racing with an active signIn() call.
  const signingInRef = useRef(false);

  useEffect(() => {
    if (!realApiMode) {
      setAuthTokenProvider(null);
      setIsLoading(false);
      return;
    }

    // Ensure developer preview is strictly cleared whenever real API mode is enabled.
    removeStorageItem(DEV_PREVIEW_STORAGE_KEY);
    setDevPreviewRoleState(null);

    if (!isFirebaseConfigured()) {
      setAuthTokenProvider(null);
      setAuthError('Firebase Client SDK is not configured. Populate VITE_FIREBASE_* in frontend/.env.');
      setIsLoading(false);
      return;
    }

    const auth = getFirebaseClientAuth();
    getFirebaseClientDatabase();
    setAuthTokenProvider(async () => {
      const current = auth.currentUser;
      if (!current) return null;
      return current.getIdToken();
    });

    const unsubscribe = onIdTokenChanged(auth, async (fbUser) => {
      if (signingInRef.current) {
        return;
      }

      if (!fbUser) {
        setLiveUser(null);
        setLiveRedirect(null);
        setIsLoading(false);
        return;
      }

      try {
        const idToken = await fbUser.getIdToken();
        const session = await authService.getCurrentUser(idToken);
        if (!session) {
          setLiveUser(null);
          setLiveRedirect(null);
        } else {
          setLiveUser(session.user);
          setLiveRedirect(session.portalRedirect);
          setAuthError(null);
        }
      } catch (err) {
        await firebaseSignOut(auth).catch(() => undefined);
        setLiveUser(null);
        setLiveRedirect(null);
        setAuthError(formatAuthFailureMessage(err));
      } finally {
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribe();
      setAuthTokenProvider(null);
    };
  }, [realApiMode]);

  const setDevPreviewRole = useCallback(
    (role: UserRole | null) => {
      if (!import.meta.env.DEV || realApiMode) return;
      if (role) {
        writeStorageItem(DEV_PREVIEW_STORAGE_KEY, role);
      } else {
        removeStorageItem(DEV_PREVIEW_STORAGE_KEY);
      }
      flushSync(() => {
        setDevPreviewRoleState(role);
      });
    },
    [realApiMode]
  );

  const signIn = useCallback(
    async (
      institutionalId: string,
      password: string
    ): Promise<{ user: AuthUser; portalRedirect: string }> => {
      if (!realApiMode) {
        throw new Error(
          'Live backend API mode is disabled (VITE_USE_MOCK_API is not set to "false").'
        );
      }

      if (!isFirebaseConfigured()) {
        throw new Error(
          'Firebase Client SDK is not configured. Populate VITE_FIREBASE_* in frontend/.env.'
        );
      }

      const auth = getFirebaseClientAuth();
      const authEmail = mapInstitutionalIdToAuthEmail(institutionalId);

      signingInRef.current = true;
      setAuthError(null);

      try {
        const credential = await signInWithEmailAndPassword(auth, authEmail, password);
        const idToken = await credential.user.getIdToken(true);
        const session = await authService.getCurrentUser(idToken);

        if (!session) {
          throw new Error('Failed to retrieve verified institutional profile from backend.');
        }

        flushSync(() => {
          setLiveUser(session.user);
          setLiveRedirect(session.portalRedirect);
          setIsLoading(false);
        });

        return session;
      } catch (err) {
        await firebaseSignOut(auth).catch(() => undefined);
        const friendly = formatAuthFailureMessage(err);
        setAuthError(friendly);
        throw new Error(friendly);
      } finally {
        signingInRef.current = false;
      }
    },
    [realApiMode]
  );

  const signOut = useCallback(async () => {
    setAuthError(null);
    if (realApiMode) {
      if (isFirebaseConfigured()) {
        const auth = getFirebaseClientAuth();
        await firebaseSignOut(auth).catch(() => undefined);
      }
      flushSync(() => {
        setLiveUser(null);
        setLiveRedirect(null);
      });
      return;
    }

    setDevPreviewRole(null);
  }, [realApiMode, setDevPreviewRole]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(() => {
    if (realApiMode) {
      return {
        user: liveUser,
        portalRedirect: liveRedirect,
        isAuthenticated: Boolean(liveUser),
        isLoading,
        isDevPreview: false,
        authError,
        signIn,
        setDevPreviewRole,
        signOut,
        clearAuthError,
      };
    }

    const previewUser =
      import.meta.env.DEV && devPreviewRole ? buildDevPreviewUser(devPreviewRole) : null;
    return {
      user: previewUser,
      portalRedirect: previewUser ? ROLE_DASHBOARDS[previewUser.role] : null,
      isAuthenticated: Boolean(previewUser),
      isLoading: false,
      isDevPreview: Boolean(previewUser),
      authError: null,
      signIn,
      setDevPreviewRole,
      signOut,
      clearAuthError,
    };
  }, [
    realApiMode,
    liveUser,
    liveRedirect,
    isLoading,
    authError,
    devPreviewRole,
    signIn,
    setDevPreviewRole,
    signOut,
    clearAuthError,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
