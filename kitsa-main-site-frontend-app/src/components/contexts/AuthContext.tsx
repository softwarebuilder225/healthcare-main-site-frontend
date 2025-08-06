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
import { jwtDecode } from "jwt-decode";
import { login as userLogin } from "@/app/api/auth/login";
import { getUserOrgs, getUserActiveOrg } from "@/app/api/user/orgs";
import { AuthContextType, User, LoginData, OAuthData } from "@/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Token expiration check interval in milliseconds (e.g., check every minute)
const TOKEN_CHECK_INTERVAL = 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState(false);
  const [isLoadingUserData, setIsLoadingUserData] = useState(false);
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

  const fetchUserOrgData = async (userId: string) => {
    if (!userId) {
      console.warn("⚠️ fetchUserOrgData called without userId");
      return;
    }

    if (isLoadingUserData) {
      console.log("🔄 fetchUserOrgData already in progress, skipping");
      return;
    }

    console.log("🔄 Starting fetchUserOrgData for user:", userId);
    setIsLoadingUserData(true);

    try {
      const [activeOrgResponse, userOrgsResponse] = await Promise.all([
        getUserActiveOrg({ user_id: userId }),
        getUserOrgs({ user_id: userId }),
      ]);

      console.log("✅ Org data responses received:", {
        activeOrg: activeOrgResponse?.active_org,
        orgsCount: userOrgsResponse?.orgs?.length || 0,
      });

      const activeOrg = activeOrgResponse?.active_org || null;
      const orgs = userOrgsResponse?.orgs || [];
      // add no-org into orgs
      // orgs.unshift({
      //   id: null,
      //   name: "No Organization",
      //   org_type: "no-org",
      //   org_uq_id: "no-org",
      //   description: "No Organization",
      //   website: null,
      //   logo_url: null,
      //   role: "viewer", // Default role for no-org
      // });

      localStorage.setItem("active-org", JSON.stringify(activeOrg));
      localStorage.setItem("available-orgs", JSON.stringify(orgs));

      console.log("✅ Organization state updated successfully");
    } catch (error) {
      console.error("❌ Error fetching user organization data:", error);
      // Set empty states on error to prevent stale data
      localStorage.removeItem("active-org");
      localStorage.removeItem("available-orgs");
    } finally {
      setIsLoadingUserData(false);
      console.log("✅ fetchUserOrgData completed");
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
      const response = await userLogin(loginData);

      // Check for success flag in response
      if (!response?.success) {
        throw new Error(response.message || "Login failed");
      }

      // Extract user data and token based on your API's response structure
      const responseUser = response.user;

      if (!responseUser) {
        throw new Error("User data not found in response");
      }

      // Extract the nested user data and access token
      const accessToken = responseUser?.access_token;
      const userInfo = responseUser?.user;

      if (!accessToken || !userInfo) {
        throw new Error("Missing token or user information");
      }

      // Create user object from response
      const userData: User = {
        id: userInfo.id?.toString() || "",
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

      await fetchUserOrgData(userData.id);

      // Close all Signin modals
      const event = new CustomEvent("closeSignInModal");
      window.dispatchEvent(event);

      // await fetchUserOrgData(userInfo.id);

      return true;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  // Handle OAuth login success
  const handleOAuthSuccess = async (oauthData: OAuthData): Promise<boolean> => {
    try {
      // Validate input data
      if (!oauthData) {
        throw new Error("Invalid OAuth data - no data provided");
      }

      if (!oauthData.access_token) {
        throw new Error("Invalid OAuth data - no access token");
      }

      if (!oauthData.user) {
        throw new Error("Invalid OAuth data - no user data");
      }

      const { access_token, user: oauthUser, provider } = oauthData;

      // Create user object from OAuth data with better type handling
      const userData: User = {
        id: oauthUser.id ? String(oauthUser.id) : "",
        name: oauthUser.name || "",
        email: oauthUser.email || "",
        role: "user", // Default role
        image: oauthUser.image || null,
        is_email_verified: Boolean(oauthUser.is_email_verified),
        has_password: Boolean(oauthUser.has_password),
        provider: provider,
      };

      // Store session data in localStorage
      localStorage.setItem("user-data", JSON.stringify(userData));
      localStorage.setItem("auth-token", access_token);

      // Store the session token if available
      if (oauthData.session_token) {
        localStorage.setItem("session-token", oauthData.session_token);
      } else {
        console.log("⚠️ No session token provided");
      }

      // Update state
      setIsAuthenticated(true);
      setUser(userData);
      setToken(access_token);
      setSessionError(false);

      // Fetch user organization data BEFORE any redirects
      if (userData.id) {
        console.log("🔄 Fetching user org data for ID:", userData.id);
        await fetchUserOrgData(userData.id);
        console.log("✅ User org data fetched successfully");
      }

      // Close all Signin modals
      const event = new CustomEvent("closeSignInModal");
      window.dispatchEvent(event);

      // Attempt to sync with NextAuth session (but don't await to prevent redirects)
      // Use setTimeout to make it non-blocking
      setTimeout(async () => {
        try {
          await signIn("credentials", {
            redirect: false, // Ensure no redirect
            token: access_token,
            userData: JSON.stringify(userData),
            provider: oauthData.provider,
          });
        } catch (nextAuthError) {
          console.error("❌ Failed to sync with NextAuth:", nextAuthError);
          // Continue anyway as we have local auth
        }
      }, 0);

      return true;
    } catch (error) {
      console.error("💥 OAuth login error in handleOAuthSuccess:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      // Clear all auth data from localStorage
      localStorage.removeItem("user-data");
      localStorage.removeItem("auth-token");
      localStorage.removeItem("session-token");
      localStorage.removeItem("login-redirect");
      localStorage.removeItem("active-org");
      localStorage.removeItem("available-orgs");

      localStorage.removeItem("protocol-feasibility-section-name");
      localStorage.removeItem("scenarioName");
      localStorage.removeItem("scenarioId");

      // Clear local storage items
      if (typeof window !== "undefined") {
        // Clear items with specific patterns
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key?.endsWith("table-filters")) {
            localStorage.removeItem(key);
            i--;
          }
        }

        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key?.endsWith("column-visibility")) {
            localStorage.removeItem(key);
            i--;
          }
        }
      }

      // Reset state
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);
      setIsLoadingUserData(false);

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

  const updateUser = (updates: any) => {
    setUser((prevUser) => ({ ...prevUser, ...updates }));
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
        fetchUserOrgData,
        login,
        logout,
        updateUser,
        openSignInModal,
        loading: loading || isLoadingUserData,
        handleOAuthSuccess,
      }}
    >
      {loading && !user ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        children
      )}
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
