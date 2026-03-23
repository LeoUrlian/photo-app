import type { LoginResponse, User } from '@/types';
import { AuthContext, type AuthProviderProps } from '@/types/auth';
import api from '@/utils/api';
import { useState } from 'react';

function newSession(): User | null {
  const token = localStorage.getItem('nex_token');
  const raw = localStorage.getItem('nex_user');
  if (!token || !raw) return null;
  try {
    const user = JSON.parse(raw) as User;
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    return user;
  } catch {
    localStorage.clear();
    return null;
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(newSession);

  const login = async (email: string, password: string): Promise<User> => {
    const { data } = await api.post<LoginResponse>('/auth/login', {
      email,
      password,
    });
    const { token, user: loggedUser } = data;
    localStorage.setItem('nex_token', token);
    localStorage.setItem('nex_user', JSON.stringify(loggedUser));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(loggedUser);
    return loggedUser;
  };

  const logout = (): void => {
    localStorage.removeItem('nex_token');
    localStorage.removeItem('nex_user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
