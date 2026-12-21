import React, { createContext, useContext, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { DEMO_USERS } from '../data/demoData';
import type { AuthContextValue, AuthUser, UserRole } from '../types/auth';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEV_PREVIEW_STORAGE_KEY = 'transitcore_dev_preview_role';

function readInitialDevPreviewRole(): UserRole | null {
  if (!import.meta.env.DEV) return null;
  const stored = window.sessionStorage.getItem(DEV_PREVIEW_STORAGE_KEY);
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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [devPreviewRole, setDevPreviewRoleState] = useState<UserRole | null>(readInitialDevPreviewRole);

  const setDevPreviewRole = (role: UserRole | null) => {
    if (!import.meta.env.DEV) return;
    window.localStorage.removeItem(DEV_PREVIEW_STORAGE_KEY);
    if (role) {
      window.sessionStorage.setItem(DEV_PREVIEW_STORAGE_KEY, role);
    } else {
      window.sessionStorage.removeItem(DEV_PREVIEW_STORAGE_KEY);
    }
    flushSync(() => {
      setDevPreviewRoleState(role);
    });
  };

  const signOut = async () => {
    setDevPreviewRole(null);
  };

  const value = useMemo<AuthContextValue>(() => {
    const user = import.meta.env.DEV && devPreviewRole ? buildDevPreviewUser(devPreviewRole) : null;
    return {
      user,
      isAuthenticated: Boolean(user),
      isLoading: false,
      isDevPreview: Boolean(user),
      setDevPreviewRole,
      signOut,
    };
  }, [devPreviewRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
