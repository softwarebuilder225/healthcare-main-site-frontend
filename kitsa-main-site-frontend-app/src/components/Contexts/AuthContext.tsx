"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession, signIn } from "next-auth/react";
import PageLoader from "@/components/Common/PageLoader";
import { jwtDecode } from "jwt-decode"; // You'll need to install this: npm install jwt-decode
import toast from "react-hot-toast";

interface User {
  name: string;
  email: string;
  role: string;
  image?: string | null;
  id?: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  login: (loginData: LoginData) => Promise<boolean>;
  logout: () => Promise<void>;
  openSignInModal: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Token expiration check interval in milliseconds (e.g., check every minute)
const TOKEN_CHECK_INTERVAL = 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState(false);
  const loading = status === "loading" && !sessionError;
  const router = useRouter();
  const tokenCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Check if token is expired
  const isTokenExpired = (token: string) => {
    try {
      const decodedToken: any = jwtDecode(token);
      // Multiplying by 1000 because JWT exp is in seconds, not milliseconds
      const expirationTime = decodedToken.exp * 1000;
      const currentTime = Date.now();

      // Return true if token is expired, false otherwise
      return currentTime > expirationTime;
    } catch (error) {
      console.error("Error decoding token:", error);
      return true; // Treat decoding errors as expired tokens
    }
  };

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

      const accessToken = (session as any).accessToken || null;

      // Check if token is valid before setting authenticated state
      if (accessToken && !isTokenExpired(accessToken)) {
        setIsAuthenticated(true);
        setUser(nextAuthUser);
        setToken(accessToken);
        setSessionError(false);

        // Store user data and token in localStorage for persistence
        localStorage.setItem("user-data", JSON.stringify(nextAuthUser));
        localStorage.setItem("auth-token", accessToken);
      } else {
        // Token is expired or invalid, trigger logout
        logout();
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
          // Check if stored token is expired
          if (!isTokenExpired(storedToken)) {
            const parsedUserData = JSON.parse(userData);
            setIsAuthenticated(true);
            setUser(parsedUserData);
            setToken(storedToken);
          } else {
            // Token is expired, clear localStorage and reset state
            localStorage.removeItem("user-data");
            localStorage.removeItem("auth-token");
            setIsAuthenticated(false);
            setUser(null);
            setToken(null);
          }
        } catch (error) {
          console.error("Error parsing user data:", error);
          localStorage.removeItem("user-data");
          localStorage.removeItem("auth-token");
        }
      }
    }
  }, [status, sessionError]);

  // Set up periodic token expiration check
  useEffect(() => {
    const checkTokenExpiration = () => {
      if (token && isTokenExpired(token)) {
        console.log("Token expired, logging out...");
        logout();
      }
    };

    // Start the interval when component mounts and we have a token
    if (token) {
      tokenCheckIntervalRef.current = setInterval(
        checkTokenExpiration,
        TOKEN_CHECK_INTERVAL
      );
    }

    // Cleanup interval on unmount or when token changes
    return () => {
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
      }
    };
  }, [token]);

  // Login function
  const login = async (loginData: LoginData): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Check for success flag in response
      if (!data.success) {
        throw new Error(data.message || "Login failed");
      }

      // Extract user data and token based on your API's response structure
      const responseUser = data.user;

      if (!responseUser) {
        throw new Error("User data not found in response");
      }

      // Extract the nested user data and access token
      const accessToken = responseUser.access_token;
      const userInfo = responseUser.user;

      if (!accessToken || !userInfo) {
        throw new Error("Missing token or user information");
      }

      // Create user object from response
      const userData: User = {
        id: userInfo.id?.toString() || undefined,
        name: userInfo.name || "",
        email: userInfo.email || "",
        role: "user", // Default role if not provided
        image: null, // Default image if not provided
      };

      // Store user data and token in localStorage
      localStorage.setItem("user-data", JSON.stringify(userData));
      localStorage.setItem("auth-token", accessToken);

      // Update state
      setIsAuthenticated(true);
      setUser(userData);
      setToken(accessToken);

      // Close all Signin modals
      const event = new CustomEvent("closeSignInModal");
      window.dispatchEvent(event);

      toast.success("Successfully logged in!");

      // Skip NextAuth sync for now as it's causing issues
      // We already have our own authentication working

      return true;
    } catch (error) {
      console.error("Login error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Login failed. Please try again."
      );
      return false;
    }
  };

  const logout = async () => {
    try {
      // Clear all auth data from localStorage
      localStorage.removeItem("user-data");
      localStorage.removeItem("auth-token");

      // Reset state
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);

      // Clean up interval
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
        tokenCheckIntervalRef.current = null;
      }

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
        login,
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
