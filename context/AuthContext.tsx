import React, { createContext, useContext, ReactNode } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => boolean;
  register: (name: string, email: string, pass: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [storedUsers, setStoredUsers] = useLocalStorage<Record<string, any>>('users', {});
  const [user, setUser] = useLocalStorage<User | null>('currentUser', null);

  const login = (email: string, pass: string): boolean => {
    const storedUser = storedUsers[email.toLowerCase()];
    if (storedUser && storedUser.password === pass) {
      const loggedInUser: User = {
        id: storedUser.id,
        name: storedUser.name,
        email: storedUser.email,
      };
      setUser(loggedInUser);
      return true;
    }
    return false;
  };

  const register = (name: string, email: string, pass: string): boolean => {
    const lowerEmail = email.toLowerCase();
    if (storedUsers[lowerEmail]) {
      // User already exists
      return false;
    }
    const newUser = {
      id: crypto.randomUUID(),
      name,
      email: lowerEmail,
      password: pass, // In a real app, this should be hashed
    };
    setStoredUsers(prev => ({ ...prev, [lowerEmail]: newUser }));
    setUser({ id: newUser.id, name: newUser.name, email: newUser.email });
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
