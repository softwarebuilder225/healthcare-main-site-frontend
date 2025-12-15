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
import { getLatestTermsConditionsDef, acceptLatestTermsConditions } from "@/app/api/auth/terms_conditions";

import { desktopAuthMenu, desktopNonAuthMenu } from "./menu/MenuData";
import { useModalState, Modal as AuthModal } from "./menu/ModalLayout";
import Logo from "./logo";
import HeaderLink from "./navigation/HeaderLink";
import { useAuth } from "@/components/contexts/AuthContext";
import Button from "@/components/ui/Button";
import UiModal from "@/components/ui/Modal";
import { FILTERS_STORAGE_KEY } from "@/constants/sites";
import {
  filterMenuByApps,
  getActiveOrgType,
  getAccessibleApps,
  clearAccessibleAppsCache,
} from "@/utils/appPermissions";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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

// Helper: build a stable key for "read to bottom" per user/org/version
const getTcReadKey = (
  userId?: number | string,
  orgId?: number | string,
  version?: string | number
) => (userId && orgId && version ? `tc-read-${userId}-${orgId}-${version}` : "");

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

  // Listen for active-org updates from localStorage
  useEffect(() => {
    const handleActiveOrgUpdate = () => {
      const stored = localStorage.getItem("active-org");
      const newActiveOrg = stored ? JSON.parse(stored) : null;
      setActiveOrganization(newActiveOrg);
    };

    // Listen for custom event when active-org is updated
    window.addEventListener("activeOrgUpdated", handleActiveOrgUpdate);

    return () => {
      window.removeEventListener("activeOrgUpdated", handleActiveOrgUpdate);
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


  const [tcAccepted, setTcAccepted] = useState<boolean | null>(null);

  const [tcDef, setTcDef] = useState<{
    id?: number;
    version?: string;
    description?: string | null;
    content?: string;
    active?: boolean;
    tc_accept?: boolean | null;
  }>({});
  const [loadingTcDef, setLoadingTcDef] = useState(false);
  const [updatingTc, setUpdatingTc] = useState(false);

  const [isTcRequiredModalOpen, setIsTcRequiredModalOpen] = useState(false);
  const [isTcUnknownModalOpen, setIsTcUnknownModalOpen] = useState(false);

  const [tcChoice, setTcChoice] = useState<"accept" | "decline" | "">("");
  const [hasReachedBottom, setHasReachedBottom] = useState(false);
  const [isDeclineConfirmOpen, setIsDeclineConfirmOpen] = useState(false);

  // MOVE THIS STATE UP BEFORE ANY EFFECTS THAT USE IT
  const [selectedOrgUqId, setSelectedOrgUqId] = useState<string | null>(null);

  // When either T&C modal opens, initialize hasReachedBottom from localStorage for this user/org/version.
  useEffect(() => {
    if (!(isTcUnknownModalOpen || isTcRequiredModalOpen)) return;

    // Preselect choice based on saved acceptance
    setTcChoice(
      tcAccepted === true ? "accept" : tcAccepted === false ? "decline" : ""
    );

    // Resolve orgId for selected org
    const orgIdCandidate =
      selectedOrgUqId && availableOrganizations
        ? availableOrganizations.find((org) => org.org_uq_id === selectedOrgUqId)?.id
        : undefined;
    const orgId: number = Number(orgIdCandidate);

    const userId = user?.id ? Number(user.id) : undefined;
    const version = tcDef?.version;

    const readKey = getTcReadKey(userId, orgId, version);
    if (readKey) {
      const persisted = localStorage.getItem(readKey);
      setHasReachedBottom(persisted === "true");
    } else {
      // Fallback: if we can’t build a key, don’t block on scroll
      setHasReachedBottom(false);
    }
  }, [
    isTcUnknownModalOpen,
    isTcRequiredModalOpen,
    tcAccepted,
    selectedOrgUqId,
    availableOrganizations,
    tcDef?.version,
    user?.id
  ]);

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

  const switchActiveOrg = async (orgUqId: string) => {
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

      // Add this to reload main content
      location.reload();
    } catch (error) {
      console.error("Failed to update active organization:", error);
    }
  };

  // Handlers
  const handleOrganizationSelect = useCallback(
    async (orgUqId: string) => {
      // resolve orgId for the selected org
      const org = availableOrganizations.find((o) => o.org_uq_id === orgUqId);
      const orgId = Number(org?.id);
      if (!org || !orgId || Number.isNaN(orgId)) {
        console.error("Organization not found or invalid orgId");
        return;
      }

      // remember selection for follow-up (accept, switch)
      setSelectedOrgUqId(orgUqId);

      // show loading on the selected org item while fetching T&C
      setUpdatingActiveOrg(true);

      // fetch latest T&C for this org before deciding
      try {
        setLoadingTcDef(true);
        const def: any = await getLatestTermsConditionsDef(true, orgId);
        setTcDef(def);

        const nextVal: boolean | null =
          typeof def?.tc_accept === "undefined"
            ? null
            : def.tc_accept === true
              ? true
              : def.tc_accept === false
                ? false
                : null;

        setTcAccepted(nextVal);
        localStorage.setItem(
          `user-${user?.id}-${orgId}-tc-accepted`,
          nextVal === null ? "null" : String(nextVal)
        );

        // preselect radio in the modal
        setTcChoice(nextVal === true ? "accept" : nextVal === false ? "decline" : "");

        // open modal when not accepted; otherwise proceed to switch
        if (nextVal !== true) {
          setIsTcRequiredModalOpen(true);
          // stop loading because we’re not switching yet
          setUpdatingActiveOrg(false);
          return;
        }

        // switchActiveOrg will manage updatingActiveOrg during the switch
        await switchActiveOrg(orgUqId);
      } catch (error) {
        console.error("Failed to fetch latest T&C for selected org:", error);
        // safe fallback: require user decision
        setIsTcRequiredModalOpen(true);
        setUpdatingActiveOrg(false);
      } finally {
        setLoadingTcDef(false);
      }
    },
    [availableOrganizations, user] // keep dependencies minimal
  );

  const handleClickSiteFinder = useCallback(() => {
    if (navbarOpen) setNavbarOpen(false);
    router.push("/s");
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

  // Initial localStorage fallback (unchanged)
  useEffect(() => {
    if (user && user.id) {
      const accepted = localStorage.getItem(
        `user-${user.id}-${activeOrganization.id}-tc-accepted`
      );
      setTcAccepted(
        accepted === "true" ? true : accepted === "false" ? false : null
      );
    }
  }, [user?.id, activeOrganization?.id]);

  // Fetch latest Terms & Conditions definition on load
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoadingTcDef(true);
      try {
        const orgIdCandidate =
          selectedOrgUqId && availableOrganizations
            ? availableOrganizations.find((org) => org.org_uq_id === selectedOrgUqId)?.id
            : undefined;
        const orgId: number = Number(orgIdCandidate);

        const def: any = await getLatestTermsConditionsDef(true, orgId);
        if (cancelled) return;
        setTcDef(def);
        if (typeof def.tc_accept !== "undefined") {
          const nextVal =
            def.tc_accept === true
              ? true
              : def.tc_accept === false
                ? false
                : null;
          setTcAccepted(nextVal);
          localStorage.setItem(
            `user-${user.id}-${orgId}-tc-accepted`,
            nextVal === null ? "null" : String(nextVal)
          );
        }
      } catch (error) {
        console.error("Failed to fetch latest Terms & Conditions definition:", error);
      } finally {
        if (!cancelled) setLoadingTcDef(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id, selectedOrgUqId, availableOrganizations]);

  const handleUpdateTcAccepted = async (value: boolean | null) => {
    if (!user) return;

    const userId = Number(user.id);

    // Get the org ID from selectedOrgUqId and availableOrganizations
    const orgIdCandidate =
      selectedOrgUqId && availableOrganizations
        ? availableOrganizations.find((org) => org.org_uq_id === selectedOrgUqId)?.id
        : undefined;
    const orgId: number = Number(orgIdCandidate);

    if (!userId || !orgId || Number.isNaN(userId) || Number.isNaN(orgId)) {
      console.error("Missing user_id or org_id for T&C acceptance");
      return;
    }

    setUpdatingTc(true);
    try {
      await acceptLatestTermsConditions({
        tc_accept: value,
        user_id: userId,
        org_id: orgId,
      });
      setTcAccepted(value);
      localStorage.setItem(
        `user-${user.id}-${orgId}-tc-accepted`,
        value === null ? "null" : String(value)
      );

      if (value === true && selectedOrgUqId) {
        await switchActiveOrg(selectedOrgUqId);
      }
      setIsTcUnknownModalOpen(false);
      setIsTcRequiredModalOpen(false);
    } catch (e) {
      console.error("Failed updating tc acceptance", e);
    } finally {
      setUpdatingTc(false);
    }
  };

  // Helper types reused locally
  type TcDef = {
    id?: number;
    version?: string;
    description?: string | null;
    content?: string;
    active?: boolean;
    tc_accept?: boolean | null;
  };

  // Simple checkbox icons (checked/unchecked)
  const CheckboxChecked: React.FC<{ className?: string }> = ({ className }) => (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <rect x="1.5" y="1.5" width="17" height="17" rx="3" stroke="#007BFF" strokeWidth="2" fill="#E6F2FF" />
      <path d="M6 10.5l2.5 2.5L14 7.5" stroke="#007BFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  const CheckboxUnchecked: React.FC<{ className?: string }> = ({ className }) => (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <rect x="1.5" y="1.5" width="17" height="17" rx="3" stroke="#9CA3AF" strokeWidth="2" fill="white" />
    </svg>
  );

  // Compact, reusable T&C preview
  const TermsPreview: React.FC<{
    loading: boolean;
    def: TcDef;
    className?: string;
    onReachedBottomChange?: (atBottom: boolean) => void;
  }> = ({ loading, def, className, onReachedBottomChange }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      const container = containerRef.current;
      const sentinel = bottomSentinelRef.current;
      if (!container || !sentinel || !onReachedBottomChange) return;

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting) {
            onReachedBottomChange(true);
          }
        },
        { root: container, threshold: 1.0 }
      );

      observer.observe(sentinel);
      return () => observer.disconnect();
    }, [onReachedBottomChange]);

    if (loading) {
      return (
        <div
          ref={containerRef}
          className={`rounded-lg border border-gray-200 bg-white flex flex-col max-h-[60vh] min-h-0 overflow-y-auto ${className || ""}`}
        >
          <div className="px-4 py-3">
            <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
            <div className="mt-2 h-3 w-72 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="px-4 pb-4 flex-1">
            <div className="space-y-2">
              <div className="h-3 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-11/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-10/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-9/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-11/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-10/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-9/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-9/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-11/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-10/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-9/12 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
      );
    }

    const content = (def?.content || "").trim();
    const hasContent = content.length > 0;
    const isProbablyHtml = /<\/?[a-z][\s\S]*>/i.test(content);

    return (
      <div
        ref={containerRef}
        className={`rounded-lg border border-gray-200 bg-white flex flex-col max-h-[60vh] min-h-0 overflow-y-auto ${className || ""}`}
      >
        <div className="px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
              Version {def?.version || "-"}
            </span>
            {def?.active && (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                Active
              </span>
            )}
          </div>
          {def?.description && (
            <p className="mt-2 text-xs text-gray-600">{def.description}</p>
          )}
        </div>

        {/* Content (Markdown or HTML) */}
        {hasContent ? (
          isProbablyHtml ? (
            <div
              className="px-4 pb-4 prose prose-sm max-w-none text-gray-700"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : (
            <div className="px-4 pb-4 prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          )
        ) : (
          <div className="px-4 pb-4 prose prose-sm max-w-none text-gray-700">
            <p className="text-gray-500 text-sm">No terms available.</p>
          </div>
        )}

        {/* Bottom sentinel for intersection detection */}
        <div ref={bottomSentinelRef} className="h-1" />
      </div>
    );
  };

  // Persist the “read to bottom” latch whenever it becomes true.
  useEffect(() => {
    if (!hasReachedBottom) return;

    const orgIdCandidate =
      selectedOrgUqId && availableOrganizations
        ? availableOrganizations.find((org) => org.org_uq_id === selectedOrgUqId)?.id
        : undefined;
    const orgId: number = Number(orgIdCandidate);
    const userId = user?.id ? Number(user.id) : undefined;
    const version = tcDef?.version;

    const readKey = getTcReadKey(userId, orgId, version);
    if (readKey) {
      localStorage.setItem(readKey, "true");
    }
  }, [
    hasReachedBottom,
    selectedOrgUqId,
    availableOrganizations,
    tcDef?.version,
    user?.id
  ]);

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
        className={`header fixed top-0 z-50 w-full bg-white dark:bg-gray-600 ${headerHeight}`}
        style={{ boxShadow: "rgb(0 0 0 / 8%) 0 1px 0" }}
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
                  onClick={handleClickSiteFinder}
                  size="small"
                  variant="quaternary"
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
                    onClick={handleClickSiteFinder}
                    size="small"
                    variant="quaternary"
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

        <AuthModal
          isOpen={modalState.modals.signIn}
          onClose={() => modalState.closeModal("signIn")}
          ariaLabel="Close Sign In Modal"
        >
          <Signin
            initialMessage={signInMessage?.message}
            initialMessageType={signInMessage?.messageType}
            onMessageClear={() => setSignInMessage(null)}
          />
        </AuthModal>

        <AuthModal
          isOpen={modalState.modals.signUp}
          onClose={() => modalState.closeModal("signUp")}
          ariaLabel="Close Sign Up Modal"
        >
          <SignUp />
        </AuthModal>

        <AuthModal
          isOpen={modalState.modals.forgotPassword}
          onClose={() => modalState.closeModal("forgotPassword")}
          ariaLabel="Close Forgot Password Modal"
        >
          <ForgotPassword />
        </AuthModal>

        <AuthModal
          isOpen={modalState.modals.resetPassword}
          onClose={() => modalState.closeModal("resetPassword")}
          ariaLabel="Close Reset Password Modal"
          backdrop={false}
        >
          <ResetPassword
            token={modalState.resetPasswordData.token}
            email={modalState.resetPasswordData.email}
          />
        </AuthModal>

        {/* Terms not accepted modal (UI Modal) */}
        <UiModal
          isOpen={isTcRequiredModalOpen}
          onClose={() => setIsTcRequiredModalOpen(false)}
          title="Accept Terms and Conditions"
          size="xl"
          className="z-[60]"
          footer={
            <div className="flex justify-end gap-2">
              <Button
                variant="tertiary"
                title="Close"
                onClick={() => setIsTcRequiredModalOpen(false)}
              />
              <Button
                variant="primary"
                title="Continue"
                disabled={updatingTc}
                onClick={async () => {
                  const value =
                    tcChoice === "accept" ? true : tcChoice === "decline" ? false : null;
                  await handleUpdateTcAccepted(value);
                }}
              />
            </div>
          }
        >
          <div className="px-6 py-4 space-y-4">
            {/* Styled T&C preview */}
            <TermsPreview
              loading={loadingTcDef}
              def={tcDef as TcDef}
              className="h-[340px]"
              onReachedBottomChange={setHasReachedBottom}
            />

            {/* Sticky decision section */}
            <div className="sticky bottom-0 z-10 bg-white dark:bg-gray-700 border-t border-gray-200 py-3">
              {!hasReachedBottom && (
                <p className="text-xs text-gray-500">
                  Scroll to the bottom to enable Accept/Decline.
                </p>
              )}
              {hasReachedBottom && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    title="Accept"
                    disabled={updatingTc}
                    onClick={() => setTcChoice("accept")}
                    startIcon={
                      tcChoice === "accept" ? (
                        <CheckboxChecked className="mr-1" />
                      ) : (
                        <CheckboxUnchecked className="mr-1" />
                      )
                    }
                    aria-pressed={tcChoice === "accept"}
                  />
                  <Button
                    variant="secondary"
                    title="Decline"
                    disabled={updatingTc}
                    onClick={() => setIsDeclineConfirmOpen(true)}
                    startIcon={
                      tcChoice === "decline" ? (
                        <CheckboxChecked className="mr-1" />
                      ) : (
                        <CheckboxUnchecked className="mr-1" />
                      )
                    }
                    aria-pressed={tcChoice === "decline"}
                  />
                </div>
              )}
            </div>
          </div>
        </UiModal>

        {/* Terms status unknown modal (UI Modal) */}
        <UiModal
          isOpen={isTcUnknownModalOpen}
          onClose={() => setIsTcUnknownModalOpen(false)}
          title="Action Required"
          size="xl"
          className="z-[60]"
          footer={
            <div className="flex justify-end gap-2">
              <Button
                variant="tertiary"
                title="Close"
                onClick={() => setIsTcUnknownModalOpen(false)}
              />
              <Button
                variant="primary"
                title="Continue"
                disabled={updatingTc}
                onClick={async () => {
                  const value =
                    tcChoice === "accept" ? true : tcChoice === "decline" ? false : null;
                  await handleUpdateTcAccepted(value);
                }}
              />
            </div>
          }
        >
          <div className="px-6 py-4 space-y-4">
            {/* New styled T&C preview */}
            <TermsPreview
              loading={loadingTcDef}
              def={tcDef as TcDef}
              className="h-[340px]"
              onReachedBottomChange={setHasReachedBottom}
            />

            {/* Sticky decision section */}
            <div className="sticky bottom-0 z-10 bg-white dark:bg-gray-700 border-t border-gray-200 py-3">
              {!hasReachedBottom && (
                <p className="text-xs text-gray-500">
                  Scroll to the bottom to enable Accept/Decline.
                </p>
              )}
              {hasReachedBottom && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    title="Accept"
                    disabled={updatingTc}
                    onClick={() => setTcChoice("accept")}
                    startIcon={
                      tcChoice === "accept" ? (
                        <CheckboxChecked className="mr-1" />
                      ) : (
                        <CheckboxUnchecked className="mr-1" />
                      )
                    }
                    aria-pressed={tcChoice === "accept"}
                  />
                  <Button
                    variant="secondary"
                    title="Decline"
                    disabled={updatingTc}
                    onClick={() => setIsDeclineConfirmOpen(true)}
                    startIcon={
                      tcChoice === "decline" ? (
                        <CheckboxChecked className="mr-1" />
                      ) : (
                        <CheckboxUnchecked className="mr-1" />
                      )
                    }
                    aria-pressed={tcChoice === "decline"}
                  />
                </div>
              )}
            </div>
          </div>
        </UiModal>

        {/* Decline confirmation modal */}
        <UiModal
          isOpen={isDeclineConfirmOpen}
          onClose={() => setIsDeclineConfirmOpen(false)}
          title="Confirm Decline"
          size="md"
          className="z-[70]"
          footer={
            <div className="flex justify-end gap-2">
              <Button
                variant="tertiary"
                title="Cancel"
                onClick={() => setIsDeclineConfirmOpen(false)}
              />
              <Button
                variant="secondary"
                title="Confirm Decline"
                onClick={() => {
                  setTcChoice("decline");
                  setIsDeclineConfirmOpen(false);
                }}
              />
            </div>
          }
        >
          <div className="px-6 py-4">
            <p className="text-sm text-gray-800">
              Are you sure you want to decline the Terms & Conditions?
            </p>
            <p className="mt-2 text-xs text-gray-600">
              You can still change your decision by clicking Continue afterward.
            </p>
          </div>
        </UiModal>
      </header>
    </AuthModalEventHandler>
  );
};

export default Header;
