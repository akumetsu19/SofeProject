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
  login: (email: string, password: string, role: 'customer' | 'admin') => Promise<boolean>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: Partial<User>) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock credentials for demo
const MOCK_CREDENTIALS = {
  customer: { email: 'customer@printcraft.com', password: 'customer123' },
  admin: { email: 'admin@printcraft.com', password: 'admin123' },
};

// Mock user database (in real app, this would be in a backend)
const mockUserDB: User[] = [
  {
    id: 'customer-1',
    name: 'Juan Dela Cruz',
    email: 'customer@printcraft.com',
    phone: '09123456789',
    address: 'Pantingan Pilar Bataan',
    role: 'customer',
  },
  {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@printcraft.com',
    phone: '09303893057',
    address: 'Pantingan Pilar Bataan',
    role: 'admin',
  },
  {
    id: 'customer-2',
    name: 'Isaac Gabriel L. Carpio',
    email: 'gabrielcarpio12343@gmail.com',
    phone: '09055776992',
    address: '90A 4th Street Area4 Brgy Pasong Tamo Quezon City',
    role: 'customer',
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    // Check localStorage for persisted session
    const stored = localStorage.getItem('auth_user');
    return stored ? JSON.parse(stored) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    // Load users from localStorage or use default
    const stored = localStorage.getItem('user_db');
    return stored ? JSON.parse(stored) : mockUserDB;
  });

  const login = async (email: string, password: string, role: 'customer' | 'admin'): Promise<boolean> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check credentials
    const validCredentials = MOCK_CREDENTIALS[role];
    
    // Find user in database
    const foundUser = users.find(u => u.email === email && u.role === role);
    
    if (email === validCredentials.email && password === validCredentials.password && foundUser) {
      setUser(foundUser);
      localStorage.setItem('auth_user', JSON.stringify(foundUser));
      return true;
    }
    
    // Also check if it's a registered user
    if (foundUser) {
      // In a real app, you'd verify the password hash here
      // For demo purposes, we'll accept any registered user
      setUser(foundUser);
      localStorage.setItem('auth_user', JSON.stringify(foundUser));
      return true;
    }
    
    return false;
  };

  const register = async (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }): Promise<{ success: boolean; error?: string }> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check if email already exists
    if (users.some(u => u.email === userData.email)) {
      return { success: false, error: 'Email already registered' };
    }

    // Validate phone number
    const phoneRegex = /^(09|\+639)\d{9}$/;
    if (!phoneRegex.test(userData.phone.replace(/\s/g, ''))) {
      return { success: false, error: 'Invalid phone number format. Use: 09XXXXXXXXX' };
    }

    // Create new user
    const newUser: User = {
      id: `customer-${Date.now()}`,
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      address: userData.address,
      role: 'customer',
    };

    // Add to users array
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    
    // Save to localStorage
    localStorage.setItem('user_db', JSON.stringify(updatedUsers));
    
    // Auto-login the new user
    setUser(newUser);
    localStorage.setItem('auth_user', JSON.stringify(newUser));

    return { success: true };
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!user) return;

    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('auth_user', JSON.stringify(updatedUser));

    // Update in users array
    const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
    setUsers(updatedUsers);
    localStorage.setItem('user_db', JSON.stringify(updatedUsers));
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
        register,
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
