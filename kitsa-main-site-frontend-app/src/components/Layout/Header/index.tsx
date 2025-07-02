"use client";

import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import { House } from "lucide-react";

import { HeaderItem } from "@/types/header-menu";
import { UserOrg } from "@/types/auth";
import Signin from "@/components/Auth/SignIn";
import SignUp from "@/components/Auth/SignUp";
import ForgotPassword from "@/components/Auth/ForgotPassword";
import ResetPassword from "@/components/Auth/ResetPassword";
import CustomButton from "@/components/SharedComponent/CustomButton";
import AuthModalEventHandler from "@/components/Contexts/AuthModalEventHandler";
import { AccountDropdown } from "./Menu/AccountDropdown";
import { MobileMenu, MobileGeoSearch } from "./Menu/MobileMenu";
import { updateUserActiveOrg } from "@/app/api/user/orgs";

import {
  headerMenuData,
  kitsaMenuData,
  myProtocolsMenuData,
  trialFinderMenuData,
  headerAuthMenuData,
  siteFinderHeaderMenuData,
} from "./Menu/menuData";
import { useModalState, Modal } from "./Menu/ModalLayout";
import Logo from "./Logo";
import HeaderLink from "./Navigation/HeaderLink";
import { useAuth } from "@/components/Contexts/AuthContext";

// Constants
const AUTHORIZED_DEMO_EMAILS = [
  "rohit@kitsa.com",
  "ajay@kitsa.com",
  "rohit.banga@gmail.com",
  "ajay@nyamati.org",
  "ajay.nyamati@gmail.com",
  "fulai@kitsa.ai",
  "devm1023@gmail.com",
];

// Custom Hooks
const useAuthorizationFilter = (
  isAuthenticated: boolean,
  userEmail?: string,
  activeOrganization?: UserOrg
) => {
  console.log("activeOrganization", activeOrganization);
  return useMemo(() => {
    const isAuthorizedDemoUser =
      isAuthenticated &&
      userEmail &&
      activeOrganization &&
      activeOrganization.org_type === "kitsa";

    return {
      filteredSiteFinderHeaderMenuData: isAuthorizedDemoUser
        ? siteFinderHeaderMenuData
        : siteFinderHeaderMenuData.filter(
            (item) => item.id !== "site-agent" && item.id !== "protocol-agent"
          ),
      filteredHeaderAuthMenuData: isAuthorizedDemoUser
        ? headerAuthMenuData
        : headerAuthMenuData.filter(
            (item) => item.id !== "site-agent" && item.id !== "protocol-agent"
          ),
    };
  }, [isAuthenticated, userEmail]);
};

const usePageDetection = (pathname: string | null) => {
  return useMemo(
    () => ({
      isMapView: pathname === "/s",
      isSiteFinder: pathname === "/s" || pathname === "/l",
      isSiteAgent: pathname === "/site-agent",
      isProtocolAgent: pathname === "/protocol-agent",
      isSavedSites: pathname === "/saved-sites",
      isAccountSettings: pathname
        ? pathname.includes("account-settings")
        : false,
    }),
    [pathname]
  );
};

// Main Header Component
const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Custom hooks
  const { filteredSiteFinderHeaderMenuData, filteredHeaderAuthMenuData } =
    useAuthorizationFilter(
      isAuthenticated,
      user?.email,
      user?.active_organization || undefined
    );
  const pageDetection = usePageDetection(pathname);
  const modalState = useModalState();

  // Navigation state
  const [navbarOpen, setNavbarOpen] = useState(false);
  const [accountNavbarOpen, setAccountNavbarOpen] = useState(false);
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);

  // Refs
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const signInRef = useRef<HTMLDivElement>(null);
  const signUpRef = useRef<HTMLDivElement>(null);
  const forgotPasswordRef = useRef<HTMLDivElement>(null);
  const resetPasswordRef = useRef<HTMLDivElement>(null);

  // Active organization state - derived from user data
  const [activeOrganization, setActiveOrganization] = useState<UserOrg | null>(
    null
  );
  const [availableOrganizations, setAvailableOrganizations] = useState<
    UserOrg[]
  >([]);

  // Sync activeOrganization with user data when user changes
  useEffect(() => {
    if (user && isAuthenticated) {
      setActiveOrganization(user?.active_organization || null);
      setAvailableOrganizations(user.available_organizations || []);
    } else {
      setActiveOrganization(null);
      setAvailableOrganizations([]);
    }
  }, [user, isAuthenticated]);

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
        const organization = availableOrganizations.find(
          (org) => org.org_uq_id === orgUqId
        );

        if (!organization) {
          throw new Error("Organization not found");
        }

        // Call the API with the numeric org_id
        await updateUserActiveOrg({
          org_id: Number(organization.id),
          user_id: Number(user?.id || 0),
        });

        // Update local state with the result
        setActiveOrganization(organization);
      } catch (error) {
        console.error("Failed to update active organization:", error);
        // Handle error (show toast, etc.)
        // You might want to add a toast notification here:
        // toast.error('Failed to update active organization');
      }
    },
    [availableOrganizations]
  );

  const handleClickSiteFinder = useCallback(() => {
    if (navbarOpen) setNavbarOpen(false);
    router.push("/s");
  }, [navbarOpen, router]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      setAccountNavbarOpen(false);
      setActiveOrganization(null); // Clear active organization on logout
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
  const containerPadding =
    pageDetection.isSiteFinder || pageDetection.isSiteAgent
      ? "px-[8.5px] md:px-[23.5px]"
      : "px-4";
  const containerVerticalPadding = pageDetection.isSiteFinder
    ? "py-[2px] md:py-0"
    : "";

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
    >
      <header
        className={`header fixed top-0 z-50 w-full bg-white dark:bg-gray-600 ${headerHeight}`}
        style={{ boxShadow: "rgb(0 0 0 / 8%) 0 1px 0" }}
      >
        <div className="h-full flex items-center">
          <div
            className={`container mx-auto flex items-center justify-between h-full ${containerPadding} ${containerVerticalPadding}`}
          >
            {pageDetection.isSiteFinder && (
              <>
                {pageDetection.isMapView ? (
                  <MobileGeoSearch isSiteFinder={pageDetection.isSiteFinder} />
                ) : (
                  <div className="block md:hidden"></div>
                )}
              </>
            )}

            {!pageDetection.isSiteFinder && (
              <div className="flex items-center justify-between w-full md:hidden">
                <Logo />
                <CustomButton
                  name="Site Finder"
                  onClick={handleClickSiteFinder}
                  size="small"
                  color="white"
                />
              </div>
            )}

            <div className="items-center gap-8 hidden md:flex">
              <Logo />
              <div className="flex items-center gap-3">
                {!pageDetection.isSiteFinder &&
                !pageDetection.isSavedSites &&
                !pageDetection.isSiteAgent &&
                !pageDetection.isProtocolAgent ? (
                  <CustomButton
                    name="Site Finder"
                    onClick={handleClickSiteFinder}
                    size="small"
                    color="white"
                  />
                ) : (
                  isAuthenticated &&
                  filteredSiteFinderHeaderMenuData.map(
                    (item: HeaderItem, index: number) => (
                      <HeaderLink key={index} item={item} />
                    )
                  )
                )}
              </div>
              {isAuthenticated && activeOrganization?.org_type === "kitsa" && (
                <>
                  {myProtocolsMenuData.map(
                    (item: HeaderItem, index: number) => (
                      <HeaderLink key={index} item={item} />
                    )
                  )}
                </>
              )}
              {isAuthenticated && activeOrganization?.org_type === "kitsa" && (
                <>
                  {trialFinderMenuData.map(
                    (item: HeaderItem, index: number) => (
                      <HeaderLink key={index} item={item} />
                    )
                  )}
                </>
              )}
              {isAuthenticated && activeOrganization?.org_type === "kitsa" && (
                <>
                  {kitsaMenuData.map((item: HeaderItem, index: number) => (
                    <HeaderLink key={index} item={item} />
                  ))}
                </>
              )}
            </div>

            <div className="flex items-center">
              <div className="hidden md:flex items-center gap-6">
                <nav className="flex items-center gap-3">
                  {pageDetection.isSiteFinder ||
                  pageDetection.isSavedSites ||
                  pageDetection.isSiteAgent ||
                  !pageDetection.isProtocolAgent ? (
                    <House
                      size={24}
                      onClick={() => router.push("/")}
                      className="text-gray-800 hover:text-brand cursor-pointer transition-colors duration-200"
                    />
                  ) : (
                    headerMenuData.map((item: HeaderItem, index: number) => (
                      <HeaderLink key={index} item={item} />
                    ))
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
                  handleOrganizationSelect={handleOrganizationSelect}
                  showOrgSwitcher={showOrgSwitcher}
                  setShowOrgSwitcher={setShowOrgSwitcher}
                />
              </div>

              <div className="flex items-center gap-2 md:hidden">
                <button
                  onClick={() => setNavbarOpen(!navbarOpen)}
                  className="p-2 rounded-lg bg-gray-50 ml-2 transition-colors duration-200 hover:bg-gray-100"
                  aria-label="Toggle mobile menu"
                >
                  <span className="block w-6 h-0.5 bg-gray-900 transition-all duration-200" />
                  <span className="block w-6 h-0.5 bg-gray-900 mt-1.5 transition-all duration-200" />
                  <span className="block w-6 h-0.5 bg-gray-900 mt-1.5 transition-all duration-200" />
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
          filteredHeaderAuthMenuData={filteredHeaderAuthMenuData}
          onSignIn={handleSignIn}
          onLogout={handleLogout}
          user={user ?? undefined}
          activeOrganization={activeOrganization}
          availableOrganizations={availableOrganizations}
          handleOrganizationSelect={handleOrganizationSelect}
          showOrgSwitcher={showOrgSwitcher}
          setShowOrgSwitcher={setShowOrgSwitcher}
        />

        <Modal
          isOpen={modalState.modals.signIn}
          onClose={() => modalState.closeModal("signIn")}
          ariaLabel="Close Sign In Modal"
        >
          <Signin />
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
        >
          <ResetPassword
            token={modalState.resetPasswordData.token}
            email={modalState.resetPasswordData.email}
          />
        </Modal>

        {!pageDetection.isAccountSettings && !pageDetection.isSavedSites && (
          <ToastContainer position="bottom-right" autoClose={5000} limit={3} />
        )}
      </header>
    </AuthModalEventHandler>
  );
};

export default Header;
