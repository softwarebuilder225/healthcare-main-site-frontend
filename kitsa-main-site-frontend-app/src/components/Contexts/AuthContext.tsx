"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import PageLoader from '../Common/PageLoader';

interface User {
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (token: string, userData: User) => void;
  devLogin: (userData?: User) => void;
  logout: () => void;
  openSignInModal: () => void;
  loading: boolean; // Add loading state to the interface
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // Add loading state
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in on mount
    const token = localStorage.getItem('auth-token');
    const userData = localStorage.getItem('user-data');
    
    if (token && userData) {
      try {
        const parsedUserData = JSON.parse(userData);
        setIsAuthenticated(true);
        setUser(parsedUserData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        // Clear invalid data
        localStorage.removeItem('auth-token');
        localStorage.removeItem('user-data');
        document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      }
    }
    
    setLoading(false);
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('auth-token', token);
    localStorage.setItem('user-data', JSON.stringify(userData));
    
    // Also store in cookies for middleware
    document.cookie = `auth-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}`; // 7 days
    
    setIsAuthenticated(true);
    setUser(userData);
  };
  
  // Development-only login function
  const devLogin = (userData?: User) => {
    const defaultUser = {
      name: 'Dev User',
      email: 'dev@example.com',
      role: 'admin'
    };
    
    const userToStore = userData || defaultUser;
    
    // Set a token
    const devToken = 'dev-token-' + Math.random().toString(36).substring(2);
    
    // Store in localStorage
    localStorage.setItem('auth-token', devToken);
    localStorage.setItem('user-data', JSON.stringify(userToStore));
    
    // Store in cookies for middleware
    document.cookie = `auth-token=${devToken}; path=/; max-age=${60 * 60 * 24 * 7}`; // 7 days
    
    setIsAuthenticated(true);
    setUser(userToStore);
    
    console.log('Development login successful', userToStore);
  };

  const logout = () => {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user-data');
    
    // Remove from cookies
    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    
    setIsAuthenticated(false);
    setUser(null);
    
    // Redirect to home after logout
    router.push('/');
  };

  const openSignInModal = () => {
    // Use the existing event system from your Header component
    const event = new CustomEvent('openSignInModal');
    window.dispatchEvent(event);
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user, 
      login, 
      devLogin, 
      logout, 
      openSignInModal,
      loading 
    }}>
      {loading ? (
        <PageLoader />
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}