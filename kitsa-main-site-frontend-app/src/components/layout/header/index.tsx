"use client";

import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { HeaderItem } from "@/types/header-menu";
import { UserOrg } from "@/types/auth";
import Signin from "@/components/auth/signin";
import SignUp from "@/components/auth/signup";
import ForgotPassword from "@/components/auth/forgot-password";
import ResetPassword from "@/components/auth/reset-password";
import AuthModalEventHandler from "@/components/contexts/AuthModalEventHandler";
import { AccountDropdown } from "./menu/AccountDropdown";
import { MobileMenu } from "./menu/MobileMenu";
import { updateUserActiveOrg } from "@/app/api/user/orgs";

import { desktopAuthMenu, desktopNonAuthMenu } from "./menu/MenuData";
import { useModalState, Modal } from "./menu/ModalLayout";
import Logo from "./logo";
import HeaderLink from "./navigation/HeaderLink";
import { useAuth } from "@/components/contexts/AuthContext";
import Button from "@/components/ui/Button";
import {
  filterMenuByApps,
  getActiveOrgType,
  getAccessibleApps,
  clearAccessibleAppsCache,
} from "@/utils/appPermissions";
import {
  ACTIVE_ORG_UPDATED,
  dispatchActiveOrgUpdated,
} from "@/utils/activeOrgEvent";

interface ModalMessage {
  message: string;
  messageType: "success" | "error" | "info" | "";
}

const usePageDetection = (pathname: string | null) => {
  return useMemo(
    () => ({
      isSiteFinder: pathname === "/s" || pathname === "/l",
    }),
    [pathname]
  );
};

// Main Header Component
const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [activeOrganization, setActiveOrganization] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("active-org");
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  });
  const FILTERS_STORAGE_KEY = "list-view-table-filters";
  const [availableOrganizations, setAvailableOrganizations] = useState<
    UserOrg[]
  >([]);

  const router = useRouter();
  const pathname = usePathname();

  const pageDetection = usePageDetection(pathname);
  const modalState = useModalState();

  // State for filtered menus based on app permissions
  const [filteredDesktopAuthMenu, setFilteredDesktopAuthMenu] = useState<
    HeaderItem[]
  >([]);
  const [isLoadingMenus, setIsLoadingMenus] = useState(true);

  // Listen for active-org updates from localStorage (use document so event is received when dispatched from any client component)
  useEffect(() => {
    const handleActiveOrgUpdate = () => {
      // Update active organization
      const storedActiveOrg = localStorage.getItem("active-org");
      const newActiveOrg = storedActiveOrg ? JSON.parse(storedActiveOrg) : null;
      setActiveOrganization(newActiveOrg);

      // Also update available organizations from localStorage
      const userData = localStorage.getItem("user-data");

      let kitsa_admin = false;
      if (userData) {
        try {
          kitsa_admin = JSON.parse(userData).kitsa_admin;
        } catch (error) {
          kitsa_admin = false;
        }
      }

      const storageKey = kitsa_admin ? "all-orgs" : "available-orgs";
      const next = localStorage.getItem(storageKey)
        ? (JSON.parse(localStorage.getItem(storageKey) || "[]") as UserOrg[])
        : ([] as UserOrg[]);

      setAvailableOrganizations((prev) => {
        const prevStr = JSON.stringify(prev);
        const nextStr = JSON.stringify(next);
        return prevStr === nextStr ? prev : next;
      });
    };

    document.addEventListener(ACTIVE_ORG_UPDATED, handleActiveOrgUpdate);
    window.addEventListener(ACTIVE_ORG_UPDATED, handleActiveOrgUpdate);

    return () => {
      document.removeEventListener(ACTIVE_ORG_UPDATED, handleActiveOrgUpdate);
      window.removeEventListener(ACTIVE_ORG_UPDATED, handleActiveOrgUpdate);
    };
  }, []);

  // Clear active organization when user is not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setActiveOrganization(null);
      setAvailableOrganizations([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const userData = localStorage.getItem("user-data");

    let kitsa_admin = false;
    if (userData) {
      try {
        kitsa_admin = JSON.parse(userData).kitsa_admin;
      } catch (error) {
        kitsa_admin = false;
      }
    }

    const storageKey = kitsa_admin ? "all-orgs" : "available-orgs";
    const next = localStorage.getItem(storageKey)
      ? (JSON.parse(localStorage.getItem(storageKey) || "[]") as UserOrg[])
      : ([] as UserOrg[]);

    setAvailableOrganizations((prev) => {
      const prevStr = JSON.stringify(prev);
      const nextStr = JSON.stringify(next);
      return prevStr === nextStr ? prev : next;
    });
  }, [activeOrganization?.org_type, activeOrganization?.role]);

  // Get filtered menus based on app permissions
  useEffect(() => {
    const loadFilteredMenus = async () => {
      if (!isAuthenticated) {
        setFilteredDesktopAuthMenu([]);
        setIsLoadingMenus(false);
        return;
      }

      try {
        const orgType = getActiveOrgType();
        const accessibleApps = await getAccessibleApps();
        const filtered = await filterMenuByApps(
          desktopAuthMenu,
          orgType,
          accessibleApps
        );
        setFilteredDesktopAuthMenu(filtered);
      } catch (error) {
        setFilteredDesktopAuthMenu(desktopAuthMenu);
      } finally {
        setIsLoadingMenus(false);
      }
    };

    loadFilteredMenus();
  }, [isAuthenticated]);

  if (!pageDetection.isSiteFinder) {
    localStorage.removeItem(FILTERS_STORAGE_KEY);
  }

  // Navigation state
  const [navbarOpen, setNavbarOpen] = useState(false);
  const [accountNavbarOpen, setAccountNavbarOpen] = useState(false);
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);

  // Modal message state
  const [signInMessage, setSignInMessage] = useState<ModalMessage | null>(null);

  // Refs
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const signInRef = useRef<HTMLDivElement>(null);
  const signUpRef = useRef<HTMLDivElement>(null);
  const forgotPasswordRef = useRef<HTMLDivElement>(null);
  const resetPasswordRef = useRef<HTMLDivElement>(null);

  const [updatingActiveOrg, setUpdatingActiveOrg] = useState(false);

  // Close org switcher when account dropdown closes
  useEffect(() => {
    if (!accountNavbarOpen) {
      setShowOrgSwitcher(false);
    }
  }, [accountNavbarOpen]);

  // Handlers
  const handleOrganizationSelect = useCallback(
    async (orgUqId: string) => {
      try {
        // Find the organization by unique ID to get the numeric ID
        const organization: UserOrg | undefined = availableOrganizations.find(
          (org: UserOrg) => org.org_uq_id === orgUqId
        );

        if (!organization && orgUqId !== "no-org") {
          throw new Error("Organization not found");
        }

        setUpdatingActiveOrg(true);
        // Call the API with the numeric org_id
        const response = await updateUserActiveOrg({
          org_id: organization?.id ? Number(organization.id) : null,
          user_id: Number(user?.id || 0),
        });
        setUpdatingActiveOrg(false);

        // Update local state with the result
        localStorage.setItem("active-org", JSON.stringify(response));
        setActiveOrganization(response); // Update state immediately

        // Clear accessible apps cache since permissions may have changed
        clearAccessibleAppsCache();

        setShowOrgSwitcher(false); // Go back to main view after selection

        // Dispatch event to notify other components
        dispatchActiveOrgUpdated();

        // Navigate to home page and reload
        window.location.href = "/";
      } catch (error) {
        console.error("Failed to update active organization:", error);
      }
    },
    [availableOrganizations, user?.id]
  );

  const handleClickSiteFinder = useCallback(() => {
    if (navbarOpen) setNavbarOpen(false);
    router.push("/l");
  }, [navbarOpen, router]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      setAccountNavbarOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }, [logout]);

  const handleSignIn = useCallback(() => {
    modalState.openModal("signIn");
    setAccountNavbarOpen(false);
  }, [modalState]);

  // Header styling
  const headerHeight = pageDetection.isSiteFinder
    ? "h-[45px] md:h-16"
    : "h-14 md:h-16";

  const [scrollbarWidth, setScrollbarWidth] = useState(0);
  useEffect(() => {
    const checkScrollbar = () => {
      // Calculate scrollbar width
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      setScrollbarWidth(scrollbarWidth);
    };

    // Check on mount and after a brief delay to ensure DOM is ready
    const timeoutId = setTimeout(checkScrollbar, 100);
    checkScrollbar();

    // Check on resize
    window.addEventListener("resize", checkScrollbar);

    // Optional: Use MutationObserver to detect content changes
    const observer = new MutationObserver(() => {
      setTimeout(checkScrollbar, 50);
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", checkScrollbar);
      observer.disconnect();
    };
  }, []);

  return (
    <AuthModalEventHandler
      isSignInOpen={modalState.modals.signIn}
      setIsSignInOpen={(open) =>
        open ? modalState.openModal("signIn") : modalState.closeModal("signIn")
      }
      isSignUpOpen={modalState.modals.signUp}
      setIsSignUpOpen={(open) =>
        open ? modalState.openModal("signUp") : modalState.closeModal("signUp")
      }
      isForgotPasswordOpen={modalState.modals.forgotPassword}
      setIsForgotPasswordOpen={(open) =>
        open
          ? modalState.openModal("forgotPassword")
          : modalState.closeModal("forgotPassword")
      }
      isResetPasswordOpen={modalState.modals.resetPassword}
      setIsResetPasswordOpen={(open) =>
        open
          ? modalState.openModal("resetPassword")
          : modalState.closeModal("resetPassword")
      }
      setResetPasswordData={modalState.setResetPasswordData}
      navbarOpen={navbarOpen}
      setNavbarOpen={setNavbarOpen}
      mobileMenuRef={mobileMenuRef}
      accountNavbarOpen={accountNavbarOpen}
      setAccountNavbarOpen={setAccountNavbarOpen}
      accountMenuRef={accountMenuRef}
      signInRef={signInRef}
      signUpRef={signUpRef}
      forgotPasswordRef={forgotPasswordRef}
      resetPasswordRef={resetPasswordRef}
      setSignInMessage={setSignInMessage}
    >
      <header
        className={`header fixed top-0 z-50 w-full bg-[#f3f4f6] border-b border-gray-200/40 ${headerHeight}`}
        style={{ boxShadow: "none" }}
      >
        <div className="h-full flex items-center">
          <div
            className={`flex flex-1 items-center justify-between h-full px-2 md:px-10`}
          >
            {pageDetection.isSiteFinder && (
              <div className="block md:hidden"></div>
            )}

            {!pageDetection.isSiteFinder && (
              <div className="flex items-center justify-between w-full md:hidden">
                <Logo />
                <Button
                  title="Site Finder"
                  size="medium"
                  onClick={handleClickSiteFinder}
                  variant="secondary"
                  className="text-white bg-[#007BFF] hover:bg-[#1677ff]"
                />
              </div>
            )}

            <div className="items-center gap-2 hidden md:flex">
              <Logo />
              {!isAuthenticated && (
                <div className="flex items-center gap-3">
                  <Button
                    title="Site Finder"
                    size="medium"
                    onClick={handleClickSiteFinder}
                    variant="secondary"
                    className="text-white bg-[#007BFF] hover:bg-[#1677ff]"
                  />
                </div>
              )}
              {isAuthenticated && (
                <>
                  {filteredDesktopAuthMenu.map(
                    (item: HeaderItem, index: number) => (
                      <HeaderLink key={index} item={item} />
                    )
                  )}
                </>
              )}
            </div>

            <div className="flex items-center">
              <div className="hidden md:flex items-center gap-6">
                <nav className="flex items-center gap-3">
                  {!isAuthenticated && (
                    <>
                      {desktopNonAuthMenu.map(
                        (item: HeaderItem, index: number) => (
                          <HeaderLink key={index} item={item} align="right" />
                        )
                      )}
                    </>
                  )}
                </nav>

                <AccountDropdown
                  isAuthenticated={isAuthenticated}
                  accountNavbarOpen={accountNavbarOpen}
                  setAccountNavbarOpen={setAccountNavbarOpen}
                  onSignIn={handleSignIn}
                  onLogout={handleLogout}
                  accountMenuRef={accountMenuRef}
                  user={user ?? undefined}
                  activeOrganization={activeOrganization}
                  availableOrganizations={availableOrganizations}
                  updatingActiveOrg={updatingActiveOrg}
                  handleOrganizationSelect={handleOrganizationSelect}
                  showOrgSwitcher={showOrgSwitcher}
                  setShowOrgSwitcher={setShowOrgSwitcher}
                />
              </div>

              <div className="flex items-center gap-2 md:hidden">
                <button
                  onClick={() => setNavbarOpen(!navbarOpen)}
                  className="p-2 rounded-lg bg-slate-100 ml-2 transition-colors duration-200 hover:bg-slate-200"
                  aria-label="Toggle mobile menu"
                >
                  <span className="block w-6 h-0.5 bg-slate-700 transition-all duration-200" />
                  <span className="block w-6 h-0.5 bg-slate-700 mt-1.5 transition-all duration-200" />
                  <span className="block w-6 h-0.5 bg-slate-700 mt-1.5 transition-all duration-200" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <MobileMenu
          navbarOpen={navbarOpen}
          setNavbarOpen={setNavbarOpen}
          mobileMenuRef={mobileMenuRef}
          isAuthenticated={isAuthenticated}
          onSignIn={handleSignIn}
          onLogout={handleLogout}
          user={user ?? undefined}
          activeOrganization={activeOrganization}
          availableOrganizations={availableOrganizations}
          updatingActiveOrg={updatingActiveOrg}
          handleOrganizationSelect={handleOrganizationSelect}
          showOrgSwitcher={showOrgSwitcher}
          setShowOrgSwitcher={setShowOrgSwitcher}
        />

        <Modal
          isOpen={modalState.modals.signIn}
          onClose={() => modalState.closeModal("signIn")}
          ariaLabel="Close Sign In Modal"
        >
          <Signin
            initialMessage={signInMessage?.message}
            initialMessageType={signInMessage?.messageType}
            onMessageClear={() => setSignInMessage(null)}
          />
        </Modal>

        <Modal
          isOpen={modalState.modals.signUp}
          onClose={() => modalState.closeModal("signUp")}
          ariaLabel="Close Sign Up Modal"
        >
          <SignUp />
        </Modal>

        <Modal
          isOpen={modalState.modals.forgotPassword}
          onClose={() => modalState.closeModal("forgotPassword")}
          ariaLabel="Close Forgot Password Modal"
        >
          <ForgotPassword />
        </Modal>

        <Modal
          isOpen={modalState.modals.resetPassword}
          onClose={() => modalState.closeModal("resetPassword")}
          ariaLabel="Close Reset Password Modal"
          backdrop={false}
        >
          <ResetPassword
            token={modalState.resetPasswordData.token}
            email={modalState.resetPasswordData.email}
          />
        </Modal>
      </header>
    </AuthModalEventHandler>
  );
};

export default Header;
