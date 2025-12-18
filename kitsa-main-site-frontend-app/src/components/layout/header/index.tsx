"use client";

import React, { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, ScrollText, CheckCircle2 } from "lucide-react";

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
import MainCard from "@/components/ui/MainCard";
import { FILTERS_STORAGE_KEY } from "@/constants/sites";
import {
  filterMenuByApps,
  getActiveOrgType,
  getAccessibleApps,
  clearAccessibleAppsCache,
} from "@/utils/appPermissions";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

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

  const [isDeclineConfirmOpen, setIsDeclineConfirmOpen] = useState(false);
  const [hasReachedBottom, setHasReachedBottom] = useState(false);

  // Stable callback to avoid changing identity every render
  const handleReachedBottomChange = useCallback((atBottom: boolean) => {
    setHasReachedBottom((prev) => (prev !== atBottom ? atBottom : prev));
  }, []);

  const [selectedOrgUqId, setSelectedOrgUqId] = useState<string | null>(null);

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

        // open modal when not accepted; otherwise proceed to switch
        if (nextVal !== true) {
          setIsTcRequiredModalOpen(true);
          // stop loading because we're not switching yet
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
    [availableOrganizations, user]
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

  // T&C preview
  const TermsPreview: React.FC<{
    loading: boolean;
    def: TcDef;
    className?: string;
    onReachedBottomChange?: (atBottom: boolean) => void;
  }> = React.memo(({ loading, def, className, onReachedBottomChange }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const bottomSentinelRef = useRef<HTMLDivElement>(null);
    const [atBottom, setAtBottom] = useState(false);
    const [progress, setProgress] = useState(0);
    const notifiedRef = useRef(false);
    const userInteractedRef = useRef(false);

    // reset flags when content/version changes
    useEffect(() => {
      notifiedRef.current = false;
      userInteractedRef.current = false;
      setAtBottom(false);
      setProgress(0);
      const el = scrollRef.current;
      if (el) el.scrollTop = 0;
    }, [def?.content, def?.version]);

    useEffect(() => {
      const el = scrollRef.current;
      if (!el) return;

      const markInteracted = () => {
        userInteractedRef.current = true;
      };

      el.addEventListener("wheel", markInteracted, { passive: true });
      el.addEventListener("touchstart", markInteracted, { passive: true });
      el.addEventListener("keydown", (e) => {
        // Arrow/Page keys inside the scroll area
        if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "End", "Home", "Space"].includes(e.key)) {
          userInteractedRef.current = true;
        }
      });

      const onScroll = () => {
        const max = el.scrollHeight - el.clientHeight;
        const p = max > 0 ? Math.min(1, el.scrollTop / max) : 1;
        setProgress((prev) => (prev !== p ? p : prev));

        const reached =
          Math.ceil(el.scrollTop + el.clientHeight) >= Math.floor(el.scrollHeight) - 1;

        if (reached !== atBottom) setAtBottom(reached);

        // Only notify when user interacted AND reached bottom
        if (reached && userInteractedRef.current && !notifiedRef.current) {
          notifiedRef.current = true;
          setTimeout(() => onReachedBottomChange?.(true), 0);
        }
      };

      // Initial measure without notifying
      const raf = requestAnimationFrame(onScroll);
      el.addEventListener("scroll", onScroll, { passive: true });

      const resizeObs = new ResizeObserver(() => {
        // recompute; do not notify unless interacted
        onScroll();
      });
      resizeObs.observe(el);

      return () => {
        cancelAnimationFrame(raf);
        el.removeEventListener("scroll", onScroll);
        resizeObs.disconnect();
        el.removeEventListener("wheel", markInteracted);
        el.removeEventListener("touchstart", markInteracted);
      };
    }, [onReachedBottomChange, atBottom]);

    if (loading) {
      return (
        <MainCard className="p-2">
          <div className="px-4 py-3 border-b border-[#DDDDDD] bg-gray-50 dark:bg-gray-700/40">
            <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="h-0.5 bg-gray-100 dark:bg-gray-600" />
          <div className="relative">
            <div ref={scrollRef} className="max-h-[60vh] min-h-[240px] overflow-y-auto">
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
              {/* sentinel still present to keep layout consistent */}
              <div ref={bottomSentinelRef} className="h-2 w-full" />
            </div>
            {/* Scroll fades */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-white/80 dark:from-gray-700/80 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/80 dark:from-gray-700/80 to-transparent" />
          </div>
        </MainCard>
      );
    }

    const content = (def?.content || "").trim();
    const hasContent = content.length > 0;
    const isProbablyHtml = /<\/?[a-z][\s\S]*>/i.test(content);

    return (
      <MainCard className="p-2">
        <div className="relative">
          <div
            ref={scrollRef}
            className={`max-h-[60vh] min-h-[240px] overflow-y-auto ${className ?? ""}`}
          >
            {hasContent ? (
              isProbablyHtml ? (
                <div
                  className="px-4 pb-6 pt-4 prose prose-sm max-w-none text-gray-700 dark:text-gray-100"
                  dangerouslySetInnerHTML={{ __html: def?.content || "" }}
                />
              ) : (
                <div className="px-4 pb-6 pt-4 prose prose-sm max-w-none text-gray-700 dark:text-gray-100">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                    components={{
                      h1: ({ node, ...props }) => (
                        <h1
                          {...props}
                          className="text-xl font-bold mt-6 mb-3 first:mt-0 text-gray-900"
                        />
                      ),
                      h2: ({ node, ...props }) => (
                        <h2
                          {...props}
                          className="text-lg font-bold mt-6 mb-3 first:mt-0 text-gray-900"
                        />
                      ),
                      h3: ({ node, ...props }) => (
                        <h3
                          {...props}
                          className="text-base font-semibold mt-5 mb-2 first:mt-0 text-gray-900"
                        />
                      ),
                      h4: ({ node, ...props }) => (
                        <h4
                          {...props}
                          className="text-sm font-semibold mt-4 mb-2 first:mt-0 text-gray-900"
                        />
                      ),
                      p: ({ node, ...props }) => (
                        <p
                          {...props}
                          className="mb-3 leading-relaxed text-gray-800 last:mb-0"
                        />
                      ),
                      ul: ({ node, ...props }) => (
                        <ul
                          {...props}
                          className="my-3 ml-6 list-disc space-y-1.5 text-gray-800"
                        />
                      ),
                      ol: ({ node, ...props }) => (
                        <ol
                          {...props}
                          className="my-3 ml-6 list-decimal space-y-1.5 text-gray-800"
                        />
                      ),
                      li: ({ node, ...props }) => (
                        <li {...props} className="leading-relaxed pl-1" />
                      ),
                      a: ({ node, ...props }) => (
                        <a
                          {...props}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          {props.children}
                        </a>
                      ),
                      table: ({ node, ...props }) => (
                        <div className="my-4 overflow-x-auto">
                          <table
                            {...props}
                            className="min-w-full border-collapse border border-gray-300"
                          />
                        </div>
                      ),
                      thead: ({ node, ...props }) => (
                        <thead {...props} className="bg-gray-50" />
                      ),
                      tr: ({ node, ...props }) => (
                        <tr
                          {...props}
                          className="border-b border-gray-300"
                        />
                      ),
                      th: ({ node, ...props }) => (
                        <th
                          {...props}
                          className="border border-gray-300 px-4 py-2 text-left font-semibold text-gray-900 bg-gray-50"
                        />
                      ),
                      td: ({ node, ...props }) => (
                        <td
                          {...props}
                          className="border border-gray-300 px-4 py-2 text-gray-800"
                        />
                      ),
                      blockquote: ({ node, ...props }) => (
                        <blockquote
                          {...props}
                          className="border-l-4 border-gray-300 pl-4 my-4 italic text-gray-700"
                        />
                      ),
                      code: ({ node, className, children, ...props }: any) => {
                        const match = /language-(\w+)/.exec(className || "");
                        const isInline = !match;
                        if (isInline) {
                          return (
                            <code
                              {...props}
                              className="bg-[#1F2937] text-[#F9FAFB] px-1.5 py-0.5 rounded text-sm font-mono"
                            >
                              {children}
                            </code>
                          );
                        }
                        return (
                          <code
                            {...props}
                            className={`${className || ""} block bg-[#1F2937] text-[#F9FAFB] p-3 rounded my-3 overflow-x-auto text-sm font-mono`}
                          >
                            {children}
                          </code>
                        );
                      },
                      pre: ({ node, children, ...props }: any) => {
                        const hasHighlightedCode =
                          node?.children?.[0]?.properties?.className?.some(
                            (cls: string) =>
                              typeof cls === "string" &&
                              (cls.includes("hljs") || cls.includes("language-"))
                          );
                        if (hasHighlightedCode) {
                          return (
                            <pre
                              {...props}
                              className="bg-[#1F2937] text-[#F9FAFB] rounded my-3 overflow-x-auto p-0"
                            >
                              {children}
                            </pre>
                          );
                        }
                        return (
                          <pre
                            {...props}
                            className="bg-[#1F2937] text-[#F9FAFB] p-3 rounded my-3 overflow-x-auto"
                          >
                            {children}
                          </pre>
                        );
                      },
                      hr: ({ node, ...props }) => (
                        <hr
                          {...props}
                          className="my-6 border-t border-gray-300"
                        />
                      ),
                      strong: ({ node, ...props }) => (
                        <strong
                          {...props}
                          className="font-semibold text-gray-900"
                        />
                      ),
                      em: ({ node, ...props }) => (
                        <em {...props} className="italic" />
                      ),
                    }}
                  >
                    {def?.content || ""}
                  </ReactMarkdown>
                </div>
              )
            ) : (
              <div className="px-4 pb-6 pt-4 prose prose-sm max-w-none text-gray-700 dark:text-gray-100">
                <p className="text-gray-500 text-sm">No terms available.</p>
              </div>
            )}
            <div ref={bottomSentinelRef} className="h-2 w-full" />
          </div>

          {progress > 0 && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-white/80 dark:from-gray-700/80 to-transparent" />
          )}
          {!atBottom && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/80 dark:from-gray-700/80 to-transparent" />
          )}
        </div>
      </MainCard>
    );
  });

  // Before the JSX, derive a single open flag and a dynamic title
  const isAnyTcModalOpen = isTcRequiredModalOpen;
  const tcModalTitle = isTcRequiredModalOpen ? "Terms and Conditions" : "Action Required";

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

        {/* Terms modal */}
        <UiModal
          isOpen={isAnyTcModalOpen}
          onClose={() => {
            setIsTcRequiredModalOpen(false);
            setHasReachedBottom(false);
          }}
          title={tcModalTitle}
          size="xl"
          className="z-[60]"
          footer={
            <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-2 bg-gray-50 px-3 py-2 text-gray-700">
                {tcAccepted === false ? (
                  <>
                    <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                    <div className="text-xs sm:text-sm">
                      <span className="font-medium">Action required:</span>{" "}
                      You previously declined the Terms &amp; Conditions for this organization.{" "}
                      <span className="text-gray-600">
                        To continue, please review the terms and confirm by selecting Agree.
                      </span>
                      {!hasReachedBottom && (
                        <span className="ml-1 text-gray-500">
                          Scroll to the end to enable Agree.
                        </span>
                      )}
                    </div>
                  </>
                ) : hasReachedBottom ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                    <span className="text-xs sm:text-sm">
                      You’ve reached the end. Select Agree to continue.
                    </span>
                  </>
                ) : (
                  <>
                    <ScrollText className="h-4 w-4 text-gray-500 mt-0.5" />
                    <span className="text-xs sm:text-sm">
                      Please review the terms and scroll to the end to enable actions.
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center justify-end gap-2">
                {tcAccepted !== false && (
                  <Button
                    variant="tertiary"
                    title="Decline"
                    disabled={updatingTc || !hasReachedBottom}
                    onClick={() => setIsDeclineConfirmOpen(true)}
                  />
                )}
                <Button
                  variant="secondary"
                  title="Agree"
                  disabled={updatingTc || !hasReachedBottom}
                  onClick={async () => {
                    await handleUpdateTcAccepted(true);
                  }}
                />
              </div>
            </div>
          }
        >
          <div className="px-6 py-4 space-y-4">
            <TermsPreview
              loading={loadingTcDef}
              def={tcDef as TcDef}
              className="h-[340px]"
              onReachedBottomChange={handleReachedBottomChange}
            />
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
                onClick={async () => {
                  setIsDeclineConfirmOpen(false);
                  await handleUpdateTcAccepted(false);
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
              You can still change your decision by clicking Accept afterward.
            </p>
          </div>
        </UiModal>
      </header>
    </AuthModalEventHandler>
  );
};

export default Header;