// src/context/AuthContext.tsx
import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useToast } from "@/components/ui/use-toast"; // ✅ Import toast hook

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUserProfile: (profile: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'umuhinzihub_auth';

// ✅ Load auth data from localStorage
const loadAuthData = () => {
  const data = localStorage.getItem(AUTH_STORAGE_KEY);
  if (data) {
    try {
      const { token, user } = JSON.parse(data);
      if (token && user) return { token, user };
    } catch (e) {
      console.error("Failed to parse auth data from localStorage", e);
    }
  }
  return { token: null, user: null };
};

// ✅ Save or clear auth data
const saveAuthData = (token: string | null, user: User | null) => {
  if (token && user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user }));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { token: initialToken, user: initialUser } = loadAuthData();
  const [token, setToken] = useState<string | null>(initialToken);
  const [user, setUser] = useState<User | null>(initialUser);
  const { toast } = useToast(); // ✅ Initialize toast

  // Keep auth data in sync with localStorage
  useEffect(() => {
    saveAuthData(token, user);
  }, [token, user]);

  // ✅ Handle login
  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    saveAuthData(newToken, newUser);
  };

  // ✅ Handle logout + instant redirect
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);

    // Show logout toast
    toast({
      title: "Logged Out",
      description: "You have successfully logged out.",
    });

    // ✅ Redirect to login page
    window.location.href = "/login";
  };
  
  // ✅ Update user profile locally
  const updateUserProfile = (profile: Partial<User>) => {
    setUser(prevUser => (prevUser ? { ...prevUser, ...profile } : null));
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, login, logout, updateUserProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ✅ Hook for using auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};