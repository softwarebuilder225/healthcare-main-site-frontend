"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import PageLoader from "../Common/PageLoader";

interface User {
  name: string;
  email: string;
  role: string;
  image?: string | null;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (tokenOrProvider?: string, userData?: User) => Promise<void>;
  devLogin: (userData?: User) => void;
  logout: () => Promise<void>;
  openSignInModal: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [sessionError, setSessionError] = useState(false);
  const loading = status === "loading" && !sessionError;
  const router = useRouter();

  // Monitor NextAuth session changes
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      // Transform NextAuth session user to your User type
      const nextAuthUser: User = {
        name: session.user.name || "",
        email: session.user.email || "",
        role: (session.user as any).role || "user",
        image: session.user.image,
      };

      setIsAuthenticated(true);
      setUser(nextAuthUser);
      setSessionError(false);

      // Store user data in localStorage for persistence
      localStorage.setItem("user-data", JSON.stringify(nextAuthUser));
    } else if (status === "unauthenticated" && !sessionError) {
      // Only clear localStorage if there's no session error
      // (otherwise we still want to rely on local auth)
      if (localStorage.getItem("user-data")) {
        localStorage.removeItem("user-data");
      }

      setIsAuthenticated(false);
      setUser(null);
    }
  }, [session, status, sessionError]);

  // Fallback to localStorage if session is loading
  useEffect(() => {
    if (status === "loading") {
      const userData = localStorage.getItem("user-data");

      if (userData) {
        try {
          const parsedUserData = JSON.parse(userData);
          setIsAuthenticated(true);
          setUser(parsedUserData);
        } catch (error) {
          console.error("Error parsing user data:", error);
          localStorage.removeItem("user-data");
        }
      }
    }
  }, [status]);

  const login = async (tokenOrProvider: string = "google", userData?: User) => {
    if (userData) {
      // Handle the case when userData is provided
      setIsAuthenticated(true);
      setUser(userData);
      localStorage.setItem("user-data", JSON.stringify(userData));
  
      // Check for redirect parameter
      const urlParams = new URLSearchParams(window.location.search);
      const redirectTo = urlParams.get("redirect");
  
      if (redirectTo) {
        const decodedRedirect = decodeURIComponent(redirectTo);
        router.push(decodedRedirect);
      }
  
      return;
    }
  
    // Get any redirect path from the URL
    const urlParams = new URLSearchParams(window.location.search);
    const redirectTo = urlParams.get("redirect");
    
    // Use a hardcoded production URL for the deployed environment
    const baseUrl = process.env.NODE_ENV === "production" 
      ? "https://dev.kitsa.site" 
      : window.location.origin;
      
    console.log("Using base URL:", baseUrl);
    console.log('STAGE: ', process.env.STAGE)
    
    const callbackUrl = redirectTo
      ? `${baseUrl}${decodeURIComponent(redirectTo)}`
      : baseUrl;
  
    console.log("Login with callbackUrl:", callbackUrl);
  
    // Existing provider-based login
    try {
      await signIn(tokenOrProvider, { 
        callbackUrl,
        redirect: true
      });
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  // Development-only login function (keep for testing)
  const devLogin = (userData?: User) => {
    const defaultUser = {
      name: "Dev User",
      email: "dev@example.com",
      role: "admin",
    };

    const userToStore = userData || defaultUser;

    localStorage.setItem("user-data", JSON.stringify(userToStore));

    setIsAuthenticated(true);
    setUser(userToStore);

    console.log("Development login successful", userToStore);
  };

  const logout = async () => {
    try {
      localStorage.removeItem("user-data");
      setIsAuthenticated(false);
      setUser(null);

      await signOut({ callbackUrl: "/" });
    } catch (error) {
      console.error("Logout error:", error);
      router.push("/");
    }
  };

  const openSignInModal = () => {
    const event = new CustomEvent("openSignInModal");
    window.dispatchEvent(event);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        devLogin,
        logout,
        openSignInModal,
        loading,
      }}
    >
      {loading && !user ? <PageLoader /> : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
