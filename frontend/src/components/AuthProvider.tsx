import { createContext, useContext, useState, ReactNode } from 'react';

type UserRole = 'customer' | 'admin' | null;

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: 'customer' | 'admin';
}

interface AuthContextType {
  user: User | null;
  login: (
    email: string,
    password: string,
    role: 'customer' | 'admin'
  ) => Promise<{ success: boolean; otpRequired?: boolean; message?: string }>;
  verifyOtp: (email: string, otp: string, role: 'customer' | 'admin') => Promise<{ success: boolean }>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
  resetPassword: (email: string, token: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
  updateProfile: (updates: Partial<User>) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('auth_user');
    return stored ? JSON.parse(stored) : null;
  });

  // Vite exposes import.meta.env; cast to any to avoid TS issues in this file
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000/api';

  const login = async (
    email: string,
    password: string,
    role: 'customer' | 'admin'
  ): Promise<{ success: boolean; otpRequired?: boolean; message?: string }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, message: data.code || data.message };
      }

      if (data.otpRequired) {
        return { success: true, otpRequired: true };
      }

      // Fallback: if backend ever returns user directly
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('auth_user', JSON.stringify(data.user));
        return { success: true };
      }

      return { success: false };
    } catch {
      return { success: false };
    }
  };

  const verifyOtp = async (
    email: string,
    otp: string,
    role: 'customer' | 'admin'
  ): Promise<{ success: boolean }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, role }),
      });

      if (!res.ok) {
        return { success: false };
      }

      const data = await res.json();

      if (!data.success || !data.user) {
        return { success: false };
      }

      setUser(data.user);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      return { success: true };
    } catch {
      return { success: false };
    }
  };

  const register = async (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, error: data.message || 'Registration failed' };
      }

      if (data.user) {
        setUser(data.user);
        localStorage.setItem('auth_user', JSON.stringify(data.user));
      }

      return { success: true };
    } catch {
      return { success: false, error: 'Registration failed' };
    }
  };

  const forgotPassword = async (
    email: string,
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, message: data.message };
      }

      return { success: true, message: data.message };
    } catch {
      return { success: false, message: 'Failed to send reset email' };
    }
  };

  const resetPassword = async (
    email: string,
    token: string,
    newPassword: string,
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, newPassword }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Failed to reset password' };
      }

      return { success: true };
    } catch {
      return { success: false, message: 'Failed to reset password' };
    }
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!user) return;

    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('auth_user', JSON.stringify(updatedUser));
    // Persist profile changes to backend
    const payload = {
      userId: user.id,
      name: updatedUser.name,
      phone: updatedUser.phone,
      address: updatedUser.address,
    };

    // Fire-and-forget; UI stays responsive even if this fails
    fetch(`${API_BASE}/users/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Optional: you could add error handling/toast here later
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        verifyOtp,
        register,
        forgotPassword,
        resetPassword,
        updateProfile,
        logout,
        isAuthenticated: user !== null,
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
