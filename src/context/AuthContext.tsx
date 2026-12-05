import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, UserRole } from '@/types/jastip';
import { api } from '@/services/api';
import { USER_ROLES } from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (fullName: string, email: string, password: string, initialRole: UserRole) => Promise<User>;
  logout: () => Promise<void>;
  switchRole: (newRole: UserRole) => Promise<void>;
  updateProfile: (updatedName: string) => Promise<User | null>;
  updateSaldo: (amount: number) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>(USER_ROLES.PENITIP);
  const [isLoading, setIsLoading] = useState(true);

  // Auto-Login: Periksa sesi tersimpan di AsyncStorage saat aplikasi dibuka
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const savedSession = await api.getSavedSession();
        if (savedSession && isMounted) {
          setUser(savedSession);
          setRole(savedSession.role);
        }
      } catch (error: unknown) {
        console.warn('Auto-login error:', getErrorMessage(error, 'Failed to restore session'));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const loggedUser = await api.login(email, password);
    setUser(loggedUser);
    setRole(loggedUser.role);
    return loggedUser;
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    initialRole: UserRole
  ): Promise<User> => {
    const newUser = await api.register(fullName, email, password, initialRole);
    setUser(newUser);
    setRole(newUser.role);
    return newUser;
  };

  const logout = async () => {
    await api.clearSession();
    setUser(null);
    setRole(USER_ROLES.PENITIP);
  };

  const switchRole = async (newRole: UserRole) => {
    if (user) {
      const updatedUser = await api.switchRole(user, newRole);
      setUser(updatedUser);
      setRole(updatedUser.role);
    } else {
      setRole(newRole);
    }
  };

  const updateProfile = async (updatedName: string): Promise<User | null> => {
    if (!user) return null;
    const updatedUser = await api.updateProfile(user, updatedName);
    setUser(updatedUser);
    return updatedUser;
  };

  const updateSaldo = async (amount: number) => {
    if (user) {
      const updatedBalance = await api.topupSaldo(user.id, amount);
      setUser({ ...user, saldo: updatedBalance });
    }
  };

  const refreshUser = useCallback(async () => {
    try {
      const savedSession = await api.getSavedSession();
      if (!savedSession) return;

      let latestUser = savedSession;
      try {
        const latestSaldo = await api.getSaldo(savedSession.id);
        latestUser = { ...savedSession, saldo: latestSaldo };
      } catch {
        // Tetap gunakan data sesi tersimpan jika sinkronisasi saldo sementara gagal
      }

      setUser((prevUser) => {
        if (
          !prevUser ||
          prevUser.id !== latestUser.id ||
          prevUser.saldo !== latestUser.saldo ||
          prevUser.role !== latestUser.role ||
          prevUser.nama !== latestUser.nama
        ) {
          return latestUser;
        }
        return prevUser;
      });
      setRole(latestUser.role);
    } catch (error: unknown) {
      console.warn('refreshUser error:', getErrorMessage(error, 'Failed to refresh user'));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoggedIn: !!user,
        isLoading,
        login,
        register,
        logout,
        switchRole,
        updateProfile,
        updateSaldo,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
