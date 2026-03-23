import { createContext, type ReactNode } from 'react';
import type { AuthState, User } from './index';

export interface AuthContextValue extends AuthState {
  user: User | null;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}

export interface AuthProviderProps {
  children: ReactNode;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}
