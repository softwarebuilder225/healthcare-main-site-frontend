"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import PageLoader from "../Common/PageLoader";

interface User {
  name: string;
  email: string;
  role: string;
  image?: string | null;
  id?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  logout: () => Promise<void>;
  openSignInModal: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState(false);
  const loading = status === "loading" && !sessionError;
  const router = useRouter();

  // Monitor NextAuth session changes
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      // Transform NextAuth session user to your User type
      const nextAuthUser: User = {
        id: (session.user as any).id || undefined,
        name: session.user.name || "",
        email: session.user.email || "",
        role: (session.user as any).role || "user",
        image: session.user.image,
      };

      setIsAuthenticated(true);
      setUser(nextAuthUser);
      setToken((session as any).accessToken || null);
      setSessionError(false);

      // Store user data and token in localStorage for persistence
      localStorage.setItem("user-data", JSON.stringify(nextAuthUser));
      if ((session as any).accessToken) {
        localStorage.setItem("auth-token", (session as any).accessToken);
      }
    } else if (status === "unauthenticated" && !sessionError) {
      // Only clear localStorage if there's no session error
      // (otherwise we still want to rely on local auth)
      const hasLocalAuth =
        localStorage.getItem("user-data") && localStorage.getItem("auth-token");

      if (!hasLocalAuth) {
        setIsAuthenticated(false);
        setUser(null);
        setToken(null);
      }
    }
  }, [session, status, sessionError]);

  // Fallback to localStorage if session is loading or fails
  useEffect(() => {
    if (status === "loading" || sessionError) {
      const userData = localStorage.getItem("user-data");
      const storedToken = localStorage.getItem("auth-token");

      if (userData && storedToken) {
        try {
          const parsedUserData = JSON.parse(userData);
          setIsAuthenticated(true);
          setUser(parsedUserData);
          setToken(storedToken);
        } catch (error) {
          console.error("Error parsing user data:", error);
          localStorage.removeItem("user-data");
          localStorage.removeItem("auth-token");
        }
      }
    }
  }, [status, sessionError]);

  const logout = async () => {
    try {
      // Clear all auth data from localStorage
      localStorage.removeItem("user-data");
      localStorage.removeItem("auth-token");

      // Reset state
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);

      // Sign out of NextAuth session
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
        token,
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
