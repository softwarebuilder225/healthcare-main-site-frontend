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

  const fetchUserOrgData = async (userId: string) => {
    if (!userId) {
      console.warn("⚠️ fetchUserOrgData called without userId");
      return;
    }

    if (isLoadingUserData) {
      console.log("🔄 fetchUserOrgData already in progress, skipping");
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
    } catch (error) {
      console.error("❌ Error fetching user organization data:", error);
      localStorage.removeItem("user-data");
      localStorage.removeItem("active-org");
      localStorage.removeItem("available-orgs");
      localStorage.removeItem("all-orgs");
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoadingUserData(false);
    }
  };

  // Check authentication status with backend
  const checkAuthStatus = async (): Promise<boolean> => {
    try {
      const response = await authStatus(false);

      if (response) {
        setIsAuthenticated(true);

        return true;
      }

      // Only clear state if we get a definitive "not authenticated" response
      // Don't clear on network errors
      console.log("Backend returned no user data");
      localStorage.removeItem("user-data");
      localStorage.removeItem("active-org");
      localStorage.removeItem("available-orgs");
      localStorage.removeItem("all-orgs");
      setIsAuthenticated(false);
      setUser(null);
      return false;
    } catch (error: any) {
      // Don't automatically clear auth state on network errors
      // Only clear if it's a clear authentication failure (401, 403)
      if (error.status === 401 || error.status === 403) {
        localStorage.removeItem("user-data");
        localStorage.removeItem("active-org");
        localStorage.removeItem("available-orgs");
        localStorage.removeItem("all-orgs");
        setIsAuthenticated(false);
        setUser(null);
      }

      return false;
    }
  };

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);

      // Try to get user from localStorage first (for faster UI)
      const userData = localStorage.getItem("user-data");
      let hasLocalUser = false;

      if (userData) {
        try {
          const parsedUserData = JSON.parse(userData);
          setUser(parsedUserData);
          setIsAuthenticated(true);
          hasLocalUser = true;
          console.log("✅ Restored user from localStorage");
        } catch (error) {
          console.error("Error parsing user data:", error);
          localStorage.removeItem("user-data");
        }
      }

      // Then verify with backend (cookies might be expired)
      try {
        const isValidAuth = await checkAuthStatus();

        // If backend auth fails but we had local data, it might be a network issue
        // Don't immediately log out the user, give them a chance
        if (!isValidAuth && hasLocalUser) {
          console.warn(
            "⚠️ Backend auth check failed but user data exists locally"
          );
          // You might want to show a warning instead of logging out immediately
          // For now, we'll trust the backend, but you can modify this behavior
        }
      } catch (error) {
        console.error("Backend auth check error:", error);
        // Network error - if we have local data, keep user logged in temporarily
        if (!hasLocalUser) {
          setIsAuthenticated(false);
          setUser(null);
        }
      }

      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Set up periodic authentication check
  useEffect(() => {
    if (isAuthenticated) {
      authCheckIntervalRef.current = setInterval(
        checkAuthStatus,
        AUTH_CHECK_INTERVAL
      );
    } else {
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
        console.log("🔄 Fetching user org data for ID:", userData.id);
        await fetchUserOrgData(userData.id);
        console.log("✅ User org data fetched successfully");
      }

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
      // Call logout endpoint to clear httpOnly cookies
      await logoutAPI();
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      // Clear all auth data from localStorage
      localStorage.removeItem("user-data");
      localStorage.removeItem("session-token");
      localStorage.removeItem("login-redirect");
      localStorage.removeItem("active-org");
      localStorage.removeItem("available-orgs");
      localStorage.removeItem("all-orgs");
      localStorage.removeItem("map-bounds");
      localStorage.removeItem("protocol-feasibility-section-name"); // temporary as per Rohit's need
      localStorage.removeItem("client-favorites-cache");

      // Clear table filters and column visibility
      if (typeof window !== "undefined") {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (
            key?.endsWith("table-filters") ||
            key?.endsWith("column-visibility")
          ) {
            localStorage.removeItem(key);
            i--;
          }
        }
      }

      // Clear accessible apps cache
      clearAccessibleAppsCache();

      // Reset state
      setIsAuthenticated(false);
      setUser(null);
      setIsLoadingUserData(false);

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
