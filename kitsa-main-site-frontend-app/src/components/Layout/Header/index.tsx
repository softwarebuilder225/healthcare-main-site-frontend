"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { ToastContainer, toast } from "react-toastify";

import { HeaderItem } from "@/types/menu";
import Signin from "@/components/Auth/SignIn";
import SignUp from "@/components/Auth/SignUp";
import ForgotPassword from "@/components/Auth/ForgotPassword";
import ResetPassword from "@/components/Auth/ResetPassword";
import CustomButton from "@/components/SharedComponent/CustomButton";
import {
  headerMenuData,
  headerAuthMenuData,
  siteFinderHeaderMenuData,
} from "./Navigation/menuData";
import Logo from "./Logo";
import HeaderLink from "./Navigation/HeaderLink";
import MobileHeaderLink from "./Navigation/MobileHeaderLink";
import { useAuth } from "@/components/Contexts/AuthContext";
import {
  getGeocoder,
  MAP_READY_EVENT,
} from "@/app/(site)/sites/Mapbox/service";
import { addGeocoderStyles } from "@/app/(site)/sites/Mapbox/geoCoderStyle";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import { Icon } from "@iconify/react/dist/iconify.js";

const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();

  // **** Authorization Temporary Logic for Site Agent ****
  // AuthorizedDemoUsers are having these email (rohit@kitsa.com, ajay@kitsa.com, rohit.banga@gmail.com, ajay@nyamati.org, ajay.nyamati@gmail.com)
  const isAuthorizedDemoUser = isAuthenticated && (user?.email === "rohit@kitsa.com" || user?.email === "ajay@kitsa.com" || user?.email === "rohit.banga@gmail.com" || user?.email === "ajay@nyamati.org" || user?.email === "ajay.nyamati@gmail.com" || user?.email === "fulai+1@kitsa.ai");
  const filteredSiteFinderHeaderMenuData = isAuthorizedDemoUser
    ? siteFinderHeaderMenuData
    : siteFinderHeaderMenuData.filter(item => item.id !== "site-agent");
  const filteredHeaderAuthMenuData = isAuthorizedDemoUser
    ? headerAuthMenuData
    : headerAuthMenuData.filter(item => item.id !== "site-agent");

  const router = useRouter();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [resetPasswordData, setResetPasswordData] = useState({ token: "", email: "" });

  const signInRef = useRef<HTMLDivElement>(null);
  const signUpRef = useRef<HTMLDivElement>(null);
  const forgotPasswordRef = useRef<HTMLDivElement>(null);
  const resetPasswordRef = useRef<HTMLDivElement>(null);

  const [navbarOpen, setNavbarOpen] = useState(false);
  const [accountNavbarOpen, setAccountNavbarOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const geocoderContainerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [geocoderAdded, setGeocoderAdded] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const prevPathRef = useRef<string | null>(null);
  const prevMobileRef = useRef<boolean | null>(null);

  const pathname = usePathname();
  const isSiteFinder = pathname === "/sites";
  const isSiteAgent = pathname === "/site-agent";
  const isSavedSites = pathname === "/saved-sites";
  const isAccountSettings = pathname.includes("account-settings");

  const isMobileSiteFinder = isMobile && isSiteFinder;

  // Reset the geocoder state when either path changes or screen size changes
  useEffect(() => {
    // If we navigated to sites or resized, reset the geocoder state
    if (
      (prevPathRef.current !== pathname && pathname === "/sites") ||
      (prevMobileRef.current !== isMobile && isSiteFinder)
    ) {
      setGeocoderAdded(false);
    }

    // Update refs
    prevPathRef.current = pathname;
    prevMobileRef.current = isMobile;
  }, [pathname, isMobile, isSiteFinder]);

  // Add global styles for geocoder
  useEffect(() => {
    addGeocoderStyles();

    const params = new URLSearchParams(window.location.search);
    if (params.get("requireAuth") === "true") {
      // Open the sign-in modal
      setIsSignInOpen(true);

      // Clean up the URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete("requireAuth");
      window.history.replaceState({}, "", newUrl.toString());
    }
  }, []);

  // Check for mobile screen size on mount and resize
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768); // Match your md breakpoint
    };

    // Initial check
    checkScreenSize();

    // Add event listener for resize
    window.addEventListener("resize", checkScreenSize);

    // Cleanup
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Listen for map ready event
  useEffect(() => {
    const handleMapReady = () => {
      setMapReady(true);
      // Reset geocoder state to trigger re-add
      if (isMobileSiteFinder) {
        setGeocoderAdded(false);
      }
    };

    window.addEventListener(MAP_READY_EVENT, handleMapReady);

    return () => {
      window.removeEventListener(MAP_READY_EVENT, handleMapReady);
    };
  }, [isMobileSiteFinder]);

  // Handle adding geocoder to the header when in mobile view and sites page
  useEffect(() => {
    // Function to add geocoder to header
    const addGeocoderToHeader = () => {
      // Only add geocoder if we're on the sites page and in mobile view
      if (
        !isMobileSiteFinder ||
        !geocoderContainerRef.current ||
        geocoderAdded
      ) {
        return;
      }

      const geocoder = getGeocoder();

      // Only append if geocoder exists and container is empty
      if (geocoder && geocoderContainerRef.current) {
        try {
          // Get the map instance from window
          const mapInstance = (window as any)._mapboxInstance;

          if (mapInstance) {
            // First ensure any previous instance is removed
            while (geocoderContainerRef.current.firstChild) {
              geocoderContainerRef.current.removeChild(
                geocoderContainerRef.current.firstChild
              );
            }

            // Now add the geocoder
            geocoderContainerRef.current.appendChild(
              geocoder.onAdd(mapInstance)
            );

            // Ensure geocoder has result listener
            geocoder.on("result", (e: any) => {
              // When a result is selected, we need to ensure the map centers on it
              if (mapInstance && e.result && e.result.center) {
                mapInstance.flyTo({
                  center: e.result.center,
                  zoom: 12, // Lower zoom level
                  padding: { top: 50, bottom: 50, left: 50, right: 50 }, // Add padding
                });
              }
            });

            // Style adjustments
            const geocoderContainer =
              geocoderContainerRef.current.querySelector(
                ".mapboxgl-ctrl-geocoder"
              ) as HTMLElement;

            if (geocoderContainer) {
              geocoderContainer.style.width = "100%";
              geocoderContainer.style.maxWidth = "100%";
              geocoderContainer.style.boxShadow = "none";
              geocoderContainer.style.border = "1px solid #e0e0e0";
              geocoderContainer.style.borderRadius = "10px";

              // Ensure the suggestions appear properly
              geocoderContainer.style.position = "relative";

              // Make suggestions dropdown appear over other elements
              const suggestionsEl = geocoderContainer.querySelector(
                ".suggestions"
              ) as HTMLElement;
              if (suggestionsEl) {
                suggestionsEl.style.zIndex = "1000";
                suggestionsEl.style.width = "100%";
              }
            }

            setGeocoderAdded(true);
          } else {
            console.warn("Map instance not available for geocoder yet");
            // Try again after a delay if map isn't ready
            setTimeout(addGeocoderToHeader, 300);
          }
        } catch (error) {
          console.warn("Error adding geocoder to header:", error);
          // Try again after a delay if there was an error
          setTimeout(addGeocoderToHeader, 300);
        }
      } else {
        // If geocoder or container isn't available, try again after a delay
        if (!geocoder) console.warn("Geocoder not available yet");
        setTimeout(addGeocoderToHeader, 300);
      }
    };

    // Try to add geocoder when component mounts, if we're in mobile and on sites
    if (isMobileSiteFinder && !geocoderAdded) {
      // Use a longer timeout for initial page load
      const timeoutId = setTimeout(addGeocoderToHeader, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [isMobileSiteFinder, geocoderAdded]);

  // Listen for geocoder events specifically when the map is ready
  useEffect(() => {
    // ... (geocoder events code)
  }, [mapReady, isMobileSiteFinder, geocoderAdded]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        signInRef.current &&
        !signInRef.current.contains(event.target as Node)
      ) {
        setIsSignInOpen(false);
      }

      if (
        signUpRef.current &&
        !signUpRef.current.contains(event.target as Node)
      ) {
        setIsSignUpOpen(false);
      }

      if (
        forgotPasswordRef.current &&
        !forgotPasswordRef.current.contains(event.target as Node)
      ) {
        setIsForgotPasswordOpen(false);
      }

      if (
        resetPasswordRef.current &&
        !resetPasswordRef.current.contains(event.target as Node)
      ) {
        setIsResetPasswordOpen(false);
      }

      if (
        navbarOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node)
      ) {
        setNavbarOpen(false);
      }

      if (
        accountNavbarOpen &&
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountNavbarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [
    navbarOpen,
    isSignInOpen,
    isSignUpOpen,
    isForgotPasswordOpen,
    isResetPasswordOpen,
    accountNavbarOpen,
  ]);

  // Listen for modal switch events
  useEffect(() => {
    const handleOpenSignIn = (e: any) => {
      if (e.detail?.closeSignUp) {
        setIsSignUpOpen(false);
      }
      if (e.detail?.closeForgotPassword) {
        setIsForgotPasswordOpen(false);
      }
      if (e.detail?.closeResetPassword) {
        setIsResetPasswordOpen(false);
      }
      setIsSignInOpen(true);
    };

    const handleOpenSignUp = (e: any) => {
      if (e.detail?.closeSignIn) {
        setIsSignInOpen(false);
      }
      setIsSignUpOpen(true);
    };

    const handleOpenForgotPassword = (e: any) => {
      if (e.detail?.closeSignIn) {
        setIsSignInOpen(false);
      }
      setIsForgotPasswordOpen(true);
    };

    const handleOpenResetPassword = (e: any) => {
      if (e.detail?.closeForgotPassword) {
        setIsForgotPasswordOpen(false);
      }
      if (e.detail?.token) {
        setResetPasswordData({
          token: e.detail.token,
          email: e.detail.email || ""
        });
      }
      setIsResetPasswordOpen(true);
    };

    const handleCloseSignIn = () => {
      setIsSignInOpen(false);
    };

    const handleCloseSignUp = () => {
      setIsSignUpOpen(false);
    };

    const handleCloseForgotPassword = () => {
      setIsForgotPasswordOpen(false);
    };

    const handleCloseResetPassword = () => {
      setIsResetPasswordOpen(false);
    };

    window.addEventListener("openSignInModal", handleOpenSignIn);
    window.addEventListener("openSignUpModal", handleOpenSignUp);
    window.addEventListener("openForgotPasswordModal", handleOpenForgotPassword);
    window.addEventListener("openResetPasswordModal", handleOpenResetPassword);
    window.addEventListener("closeSignInModal", handleCloseSignIn);
    window.addEventListener("closeSignUpModal", handleCloseSignUp);
    window.addEventListener("closeForgotPasswordModal", handleCloseForgotPassword);
    window.addEventListener("closeResetPasswordModal", handleCloseResetPassword);

    return () => {
      window.removeEventListener("openSignInModal", handleOpenSignIn);
      window.removeEventListener("openSignUpModal", handleOpenSignUp);
      window.removeEventListener("openForgotPasswordModal", handleOpenForgotPassword);
      window.removeEventListener("openResetPasswordModal", handleOpenResetPassword);
      window.removeEventListener("closeSignInModal", handleCloseSignIn);
      window.removeEventListener("closeSignUpModal", handleCloseSignUp);
      window.removeEventListener("closeForgotPasswordModal", handleCloseForgotPassword);
      window.removeEventListener("closeResetPasswordModal", handleCloseResetPassword);
    };
  }, []);

  useEffect(() => {
    if (isSignInOpen || isSignUpOpen || isForgotPasswordOpen || isResetPasswordOpen || navbarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isSignInOpen, isSignUpOpen, isForgotPasswordOpen, isResetPasswordOpen, navbarOpen]);

  const handleClickSiteFinder = () => {
    if (navbarOpen) {
      setNavbarOpen(false);
    }
    router.push("/sites");
  };

  const handleLogout = async () => {
    await logout();
    setAccountNavbarOpen(false);
  };

  // Function to render user avatar (image or initial)
  const renderUserAvatar = () => {
    if (isAuthenticated && user) {
      if (user.image) {
        return (
          <div className="h-full w-full overflow-hidden">
            <Image
              src={user.image}
              alt="User avatar"
              width={32}
              height={32}
              className="h-full w-full object-cover"
              priority
              unoptimized={true} // Add this to prevent Next.js from trying to optimize external images
            />
          </div>
        );
      } else {
        return <>{user?.name ? user.name.charAt(0).toUpperCase() : "U"}</>;
      }
    } else {
      return (
        <div className="h-8 w-8 overflow-hidden rounded-md bg-gray-400">
          <svg
            className="h-full w-full text-gray-200"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
          </svg>
        </div>
      );
    }
  };

  const [view, setView] = useState<'map' | 'list'>('map');
  // Add or update this useEffect to handle toggling between map and list views
  useEffect(() => {
    const handleToggleMapList = (event: CustomEvent) => {
      const { view } = event.detail;
      setView(view);
    };

    window.addEventListener('toggle-map-list-view', handleToggleMapList as EventListener);

    return () => {
      window.removeEventListener('toggle-map-list-view', handleToggleMapList as EventListener);
    };
  }, [geocoderContainerRef]);

  return (
    <header
      className="header fixed top-0 z-50 w-full bg-white dark:bg-gray-600"
      style={{
        height: isMobileSiteFinder ? "45px" : isMobile ? "56px" : "64px",
        boxShadow: "rgb(0 0 0 / 8%) 0 1px 0",
      }}
    >
      <div className="h-full flex items-center">
        <div
          className="container mx-auto flex items-center justify-between h-full"
          style={{
            paddingTop: isMobileSiteFinder ? "2px" : "0",
            paddingBottom: isMobileSiteFinder ? "2px" : "0",
            paddingRight: isSiteFinder || isSiteAgent ? "23.5px" : "16px",
            paddingLeft: isSiteFinder || isSiteAgent ? "8.5px" : "16px",
          }}
        >
          {/* Mobile Search Container - Only for sites */}
          {isMobileSiteFinder ? (
            <>
              {view === "map" ? (
                <div className="block md:hidden w-full max-w-xs">
                  <div
                    ref={geocoderContainerRef}
                    className="geocoder-container w-full"
                    style={{
                      minHeight: "36px",
                      paddingTop: "3px",
                      paddingBottom: "3px",
                    }}
                  ></div>
                </div>
              ) : <div></div>}
            </>
          ) : isMobile ? (
            <div className="flex items-center justify-between w-full">
              <Logo />
              <CustomButton
                name={"Site Finder"}
                onClick={handleClickSiteFinder}
                size="small"
                color="white"
              />
            </div>
          ) : (
            <div className="items-center gap-8 hidden md:flex">
              <Logo />
              <div className="flex items-center gap-3">
                {!isSiteFinder && !isSavedSites && !isSiteAgent ? (
                  <CustomButton
                    name={"Site Finder"}
                    onClick={handleClickSiteFinder}
                    size="small"
                    color="white"
                  />
                ) : (
                  <>
                    {isAuthenticated && (
                      <>
                        {/* TEMPORARY: Use filteredSiteFinderHeaderMenuData for demo user logic */}
                        {filteredSiteFinderHeaderMenuData.map(
                          (item: HeaderItem, index: number) => (
                            <HeaderLink key={index} item={item} />
                          )
                        )}
                        {/* FUTURE: Use original code below */}
                        {/*
                      {siteFinderHeaderMenuData.map(
                        (item: HeaderItem, index: number) => (
                          <HeaderLink key={index} item={item} />
                        )
                      )}
                      */}
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center">
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <nav className="flex items-center gap-3">
                {isSiteFinder || isSavedSites || isSiteAgent ? (
                  <>
                    <a href="/" className="text-gray-800 hover:text-blue-600">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                      >
                        <path d="M3 10.182V22h18V10.182L12 2L3 10.182Z" />
                        <path d="M9 22V16h6v6" />
                      </svg>
                    </a>
                  </>
                ) : (
                  <>
                    {headerMenuData.map((item: HeaderItem, index: number) => (
                      <HeaderLink key={index} item={item} />
                    ))}
                  </>
                )}
              </nav>
              {/* Account Menu - Updated to show different options based on auth status */}
              <div className="relative" ref={accountMenuRef}>
                <button
                  className="flex items-center gap-2 w-[82px] h-[40px] px-2 pl-2 rounded-lg border border-gray-300 bg-white shadow-sm hover:bg-secondary-50"
                  onClick={() => setAccountNavbarOpen(!accountNavbarOpen)}
                  aria-label="Account menu"
                  aria-expanded={accountNavbarOpen}
                  aria-haspopup="true"
                >
                  {/* Hamburger Icon - 24x24px */}
                  <svg
                    className="h-6 w-6 text-gray-600"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="4" y1="6" x2="20" y2="6"></line>
                    <line x1="4" y1="12" x2="20" y2="12"></line>
                    <line x1="4" y1="18" x2="20" y2="18"></line>
                  </svg>

                  {/* User Icon or Image - 32x32px with 6px border radius */}
                  <div className="h-8 w-8 overflow-hidden rounded-md bg-primary text-white flex items-center justify-center">
                    {renderUserAvatar()}
                  </div>
                </button>

                {/* Dropdown Menu with specified dimensions */}
                {accountNavbarOpen && (
                  <div
                    className="absolute right-0 mt-2 top-full w-[178px] rounded-lg bg-white shadow-lg focus:outline-none z-50 p-1"
                    style={
                      isAuthenticated ? { height: "96px" } : { height: "52px" }
                    }
                  >
                    <div
                      className="py-1"
                      role="menu"
                      aria-orientation="vertical"
                    >
                      {isAuthenticated ? (
                        <>
                          <Link
                            href="/account-settings"
                            className="flex items-center w-full px-4 h-10 w-[170px] text-button text-dark-gray hover:text-black hover:bg-secondary rounded-md"
                            role="menuitem"
                            onClick={() => setAccountNavbarOpen(false)}
                          >
                            Account Settings
                          </Link>
                          {/* Border divider with consistent spacing */}
                          <div className="border-t  border-[#E6E6E6] mt-[2px] mb-[2px]"></div>
                          <button
                            className="flex items-center w-full px-4 h-10 w-[170px] text-button text-dark-gray hover:text-black hover:bg-secondary rounded-md"
                            role="menuitem"
                            onClick={handleLogout}
                          >
                            Sign Out
                          </button>
                        </>
                      ) : (
                        <button
                          className="flex items-center w-full px-4 h-10 w-[170px] text-button text-dark-gray hover:text-black hover:bg-secondary rounded-md"
                          role="menuitem"
                          onClick={() => {
                            setIsSignInOpen(true);
                            setAccountNavbarOpen(false);
                          }}
                        >
                          Log in
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Buttons and Hamburger */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setNavbarOpen(!navbarOpen)}
                className="p-2 rounded-lg bg-gray-50 ml-2"
                aria-label="Toggle mobile menu"
              >
                <span className="block w-6 h-0.5 bg-gray-900"></span>
                <span className="block w-6 h-0.5 bg-gray-900 mt-1.5"></span>
                <span className="block w-6 h-0.5 bg-gray-900 mt-1.5"></span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {navbarOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-50" />
      )}

      {/* Mobile Menu Panel */}
      <div
        ref={mobileMenuRef}
        className={`lg:hidden fixed top-0 right-0 w-full bg-darkmode shadow-lg transform transition-transform duration-300 max-w-xs ${navbarOpen ? "translate-x-0" : "translate-x-full"
          } z-50 bg-white pb-2 overflow-y-auto`}
        style={{ maxHeight: "80vh" }}
      >
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-medium">Menu</h2>
          <button
            onClick={() => setNavbarOpen(false)}
            className="p-2 rounded-full hover:bg-gray-200"
            aria-label="Close menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <nav className="flex flex-col items-start p-4">
          {headerMenuData.map((item: HeaderItem, index: number) => (
            <MobileHeaderLink
              key={index}
              item={item}
              closeMenu={() => setNavbarOpen(false)}
            />
          ))}
          {isAuthenticated ? (
            <>
              {filteredHeaderAuthMenuData.map((item: HeaderItem, index: number) => (
                <MobileHeaderLink
                  key={index}
                  item={item}
                  closeMenu={() => setNavbarOpen(false)}
                />
              ))}
              {/* FUTURE: Use original code below */
              /*
              {headerAuthMenuData.map((item: HeaderItem, index: number) => (
                <MobileHeaderLink
                  key={index}
                  item={item}
                  closeMenu={() => setNavbarOpen(false)}
                />
              ))}
              */}
              <div className="mt-4 px-3 w-full">
                <button
                  className="text-button text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 rounded-lg h-8 w-full flex items-center justify-center px-3.5 transition-all duration-500 ease-in-out"
                  onClick={() => {
                    handleLogout();
                    setNavbarOpen(false);
                  }}
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="mt-4 px-3 w-full">
              <button
                className="text-button text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 rounded-lg h-8 w-full flex items-center justify-center px-3.5 transition-all duration-500 ease-in-out"
                onClick={() => {
                  setIsSignInOpen(true);
                  setNavbarOpen(false);
                }}
              >
                Login
              </button>
            </div>
          )}
        </nav>
      </div>

      {/* Sign In Modal - Moved outside of desktop navigation to be accessible from both mobile and desktop */}
      {isSignInOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[100]">
          <div
            ref={signInRef}
            className="relative mx-auto w-full max-w-md overflow-hidden rounded-lg px-8 pt-14 pb-8 text-center bg-white dark:bg-gray-600 bg-opacity-90 backdrop-blur-md"
          >
            <button
              onClick={() => setIsSignInOpen(false)}
              className="absolute top-0 right-0 mr-8 mt-8 dark:invert"
              aria-label="Close Sign In Modal"
            >
              <Icon
                icon="tabler:currency-xrp"
                className="text-black hover:text-brand text-24 inline-block me-2"
              />
            </button>
            <Signin />
          </div>
        </div>
      )}

      {/* Sign Up Modal */}
      {isSignUpOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[100]">
          <div
            ref={signUpRef}
            className="relative mx-auto w-full max-w-md overflow-hidden rounded-lg px-8 pt-14 pb-8 text-center bg-white dark:bg-gray-600 bg-opacity-90 backdrop-blur-md"
          >
            <button
              onClick={() => setIsSignUpOpen(false)}
              className="absolute top-0 right-0 mr-8 mt-8 dark:invert"
              aria-label="Close Sign Up Modal"
            >
              <Icon
                icon="tabler:currency-xrp"
                className="text-black hover:text-brand text-24 inline-block me-2"
              />
            </button>
            <SignUp />
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {isForgotPasswordOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[100]">
          <div
            ref={forgotPasswordRef}
            className="relative mx-auto w-full max-w-md overflow-hidden rounded-lg px-8 pt-14 pb-8 text-center bg-white dark:bg-gray-600 bg-opacity-90 backdrop-blur-md"
          >
            <button
              onClick={() => setIsForgotPasswordOpen(false)}
              className="absolute top-0 right-0 mr-8 mt-8 dark:invert"
              aria-label="Close Forgot Password Modal"
            >
              <Icon
                icon="tabler:currency-xrp"
                className="text-black hover:text-brand text-24 inline-block me-2"
              />
            </button>
            <ForgotPassword />
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {isResetPasswordOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[100]">
          <div
            ref={resetPasswordRef}
            className="relative mx-auto w-full max-w-md overflow-hidden rounded-lg px-8 pt-14 pb-8 text-center bg-white dark:bg-gray-600 bg-opacity-90 backdrop-blur-md"
          >
            <button
              onClick={() => setIsResetPasswordOpen(false)}
              className="absolute top-0 right-0 mr-8 mt-8 dark:invert"
              aria-label="Close Reset Password Modal"
            >
              <Icon
                icon="tabler:currency-xrp"
                className="text-black hover:text-brand text-24 inline-block me-2"
              />
            </button>
            <ResetPassword
              token={resetPasswordData.token}
              email={resetPasswordData.email}
            />
          </div>
        </div>
      )}

      {!isAccountSettings && !isSavedSites && (
        <ToastContainer position="bottom-right" autoClose={5000} limit={3} />
      )}
    </header>
  );
};

export default Header;