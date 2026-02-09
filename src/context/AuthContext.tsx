import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getStoredCredentials,
  setStoredCredentials,
  clearStoredCredentials,
} from '../api/client';
import type { Role } from '../types';

interface AuthState {
  username: string | null;
  role: Role | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => void;
  registerAndLogin: (username: string, password: string, role: Role) => void;
  logout: () => void;
  refreshFromStorage: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readState(): AuthState {
  const creds = getStoredCredentials();
  if (!creds) {
    return {
      username: null,
      role: null,
      isAuthenticated: false,
      isAdmin: false,
    };
  }
  return {
    username: creds.username,
    role: creds.role ?? null,
    isAuthenticated: true,
    isAdmin: creds.role === 'ADMIN',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(readState);

  const refreshFromStorage = useCallback(() => {
    setState(readState());
  }, []);

  const login = useCallback((username: string, password: string) => {
    setStoredCredentials(username, password);
    setState(readState());
  }, []);

  const registerAndLogin = useCallback(
    (username: string, password: string, role: Role) => {
      setStoredCredentials(username, password, role);
      setState(readState());
    },
    []
  );

  const logout = useCallback(() => {
    clearStoredCredentials();
    setState(readState());
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login,
      registerAndLogin,
      logout,
      refreshFromStorage,
    }),
    [state, login, registerAndLogin, logout, refreshFromStorage]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
