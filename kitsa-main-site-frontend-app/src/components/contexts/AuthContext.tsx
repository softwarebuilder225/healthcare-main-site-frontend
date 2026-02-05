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
import {
  login as userLogin,
  logout as logoutAPI,
  authStatus,
} from "@/app/api/auth/login";
import { getUserOrgs, getUserActiveOrg } from "@/app/api/user/orgs";
import { AuthContextType, User, LoginData, OAuthData } from "@/types/auth";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { clearAccessibleAppsCache } from "@/utils/appPermissions";
import { websiteWebSocketService } from "@/services/websocket";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth check interval in milliseconds (check every 5 minutes)
const AUTH_CHECK_INTERVAL = 5 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoadingUserData, setIsLoadingUserData] = useState(false);
  const router = useRouter();
  const authCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const clearLocalStorage = async () => {
    localStorage.removeItem("user-data");
    localStorage.removeItem("session-token");
    localStorage.removeItem("login-redirect");
    localStorage.removeItem("active-org");
    localStorage.removeItem("available-orgs");
    localStorage.removeItem("all-orgs");
    localStorage.removeItem("protocol-feasibility-section-name"); // temporary as per Rohit's need
    localStorage.removeItem("client-favorites-cache");

    // Clear table filters and column visibility
    if (typeof window !== "undefined") {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key?.endsWith("table-filters") ||
          key?.endsWith("column-visibility") ||
          key?.endsWith("layout-mode") ||
          key?.endsWith("sidebar-collapsed")
        ) {
          localStorage.removeItem(key);
          i--;
        }
      }
    }
  };

  const fetchUserOrgData = async (userId: string) => {
    if (!userId) {
      console.warn("⚠️ fetchUserOrgData called without userId");
      return;
    }

    if (isLoadingUserData) {
      return;
    }

    setIsLoadingUserData(true);

    try {
      const [activeOrgResponse, userOrgsResponse, allOrgsResponse] =
        await Promise.all([
          getUserActiveOrg({ user_id: userId }),
          getUserOrgs({ user_id: userId }),
          websiteGeneralFilterValues({
            module: "all_org_list",
          }),
        ]);

      const activeOrg = activeOrgResponse?.active_org || null;
      const orgs = userOrgsResponse?.orgs || [];
      const allOrgs = allOrgsResponse?.organizations || [];
      localStorage.setItem("active-org", JSON.stringify(activeOrg));
      localStorage.setItem("available-orgs", JSON.stringify(orgs));
      localStorage.setItem(
        "all-orgs",
        JSON.stringify(
          allOrgs.map((org: any) => ({
            ...org,
            id: org.org_id,
          }))
        )
      );
      // Dispatch event to notify Header component to update
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("activeOrgUpdated"));
      }
    } catch (error) {
      console.error("❌ Error fetching user organization data:", error);
      await logout();
    } finally {
      setIsLoadingUserData(false);
    }
  };

  // Helper function to clear authentication state
  const clearAuthState = async () => {
    try {
      await fetch("/api/auth/clear-cookies", { method: "POST" });
    } catch (error) {
      console.error("Failed to clear cookies:", error);
    }

    setIsAuthenticated(false);
    setUser(null);
    setIsLoadingUserData(false);
    await clearLocalStorage();

    // Dispatch event to notify Header component to clear active org state
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("activeOrgUpdated"));
    }
  };

  // Check authentication status with backend
  const checkAuthStatus = async (): Promise<boolean> => {
    const response = await authStatus(false);

    if (response) {
      // Only set authenticated to true if user data and org data exist in localStorage
      const userDataString = localStorage.getItem("user-data");
      const allOrgsString = localStorage.getItem("all-orgs");
      const availableOrgsString = localStorage.getItem("available-orgs");

      const hasUserData = !!userDataString;
      const hasOrgData = !!allOrgsString || !!availableOrgsString;

      if (hasUserData && hasOrgData) {
        setIsAuthenticated(true);
      } else {
        // Backend says authenticated but localStorage data is missing
        // Treat as not authenticated and clear state
        await clearAuthState();
      }
    } else {
      await clearAuthState();
    }
    return response;
  };

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);

      await checkAuthStatus();

      const userDataString = localStorage.getItem("user-data");
      if (userDataString) {
        const userData: User = JSON.parse(userDataString);
        setUser(userData);
      }

      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Set up periodic authentication check and connect websocket
  useEffect(() => {
    if (isAuthenticated) {
      // Connect social feed websocket when authenticated (reset flag first to allow reconnection)
      websiteWebSocketService.resetManualCloseFlag();
      websiteWebSocketService.connect();

      authCheckIntervalRef.current = setInterval(
        checkAuthStatus,
        AUTH_CHECK_INTERVAL
      );
    } else {
      // Disconnect websocket when not authenticated
      websiteWebSocketService.disconnect();

      if (authCheckIntervalRef.current) {
        clearInterval(authCheckIntervalRef.current);
      }
    }

    return () => {
      if (authCheckIntervalRef.current) {
        clearInterval(authCheckIntervalRef.current);
      }
    };
  }, [isAuthenticated]);

  // Listen for 401 unauthorized events from API interceptors
  useEffect(() => {
    const handleUnauthorized = async (event: Event) => {
      const customEvent = event as CustomEvent;
      console.warn(
        "Unauthorized access detected, logging out...",
        customEvent.detail
      );
      // Automatically logout when 401 is detected
      await logout();
    };

    window.addEventListener("unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("unauthorized", handleUnauthorized);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // logout is stable, no need to include in deps

  // Login function
  const login = async (loginData: LoginData): Promise<boolean> => {
    try {
      const response = await userLogin(loginData);

      // Check for success flag in response
      if (!response?.success) {
        throw new Error(response.message || "Login failed");
      }

      const responseUser = response.user;
      if (!responseUser) {
        throw new Error("User data not found in response");
      }

      // Create user object from response
      const userData: User = {
        id: responseUser.id?.toString() || "",
        name: responseUser.name || "",
        email: responseUser.email || "",
        role: "user",
        image: responseUser.image || null,
        kitsa_admin: responseUser.kitsa_admin || false,
      };

      // Store user data (token is in httpOnly cookie)
      localStorage.setItem("user-data", JSON.stringify(userData));

      // Clear accessible apps cache before fetching new org data
      clearAccessibleAppsCache();

      await fetchUserOrgData(userData.id);

      // Update state
      setIsAuthenticated(true);
      setUser(userData);

      // Connect social feed websocket (reset flag first to allow reconnection after logout)
      websiteWebSocketService.resetManualCloseFlag();
      websiteWebSocketService.connect();

      // Close all Signin modals
      const event = new CustomEvent("closeSignInModal");
      window.dispatchEvent(event);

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
      if (!oauthData || !oauthData.user) {
        throw new Error("Invalid OAuth data");
      }

      const { user: oauthUser, provider } = oauthData;

      // Create user object from OAuth data
      const userData: User = {
        id: oauthUser.id ? String(oauthUser.id) : "",
        name: oauthUser.name || "",
        email: oauthUser.email || "",
        role: "user",
        image: oauthUser.image || null,
        is_email_verified: Boolean(oauthUser.is_email_verified),
        has_password: Boolean(oauthUser.has_password),
        provider: provider,
        kitsa_admin: oauthUser.kitsa_admin || false,
      };

      // Store user data (token is in httpOnly cookie)
      localStorage.setItem("user-data", JSON.stringify(userData));

      // Clear accessible apps cache before fetching new org data
      clearAccessibleAppsCache();

      // Update state
      setIsAuthenticated(true);
      setUser(userData);

      // Fetch user organization data
      if (userData.id) {
        await fetchUserOrgData(userData.id);
      }

      // Connect social feed websocket (reset flag first to allow reconnection after logout)
      websiteWebSocketService.resetManualCloseFlag();
      websiteWebSocketService.connect();

      // Close all Signin modals
      const event = new CustomEvent("closeSignInModal");
      window.dispatchEvent(event);

      return true;
    } catch (error) {
      console.error("OAuth login error:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await logoutAPI();
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      // Also clear cookies via frontend route handler (in case backend didn't clear them)
      try {
        await fetch("/api/auth/clear-cookies", { method: "POST" });
      } catch (error) {
        console.error("Failed to clear cookies:", error);
      }

      // Clear accessible apps cache
      clearAccessibleAppsCache();

      // Reset state
      setIsAuthenticated(false);
      setUser(null);
      setIsLoadingUserData(false);

      // Disconnect social feed websocket
      websiteWebSocketService.disconnect();

      // Clear all auth data from localStorage
      await clearLocalStorage();
      localStorage.removeItem("map-bounds");

      // Clean up interval
      if (authCheckIntervalRef.current) {
        clearInterval(authCheckIntervalRef.current);
        authCheckIntervalRef.current = null;
      }

      // Redirect to home
      router.push("/");
    }
  };

  const updateUser = (updates: any) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updatedUser = { ...prevUser, ...updates };
      localStorage.setItem("user-data", JSON.stringify(updatedUser));
      return updatedUser;
    });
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
        token: null, // No longer exposing token since it's in httpOnly cookie
        fetchUserOrgData,
        login,
        logout,
        updateUser,
        openSignInModal,
        loading: loading || isLoadingUserData,
        handleOAuthSuccess,
      }}
    >
      {loading ? (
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
