"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HeaderItem } from "@/types/menu";
import Signin from "@/components/Auth/SignIn";
import SignUp from "@/components/Auth/SignUp";
import { headerMenuData } from "./Navigation/menuData";
import Logo from "./Logo";
import HeaderLink from "./Navigation/HeaderLink";
import MobileHeaderLink from "./Navigation/MobileHeaderLink";
import { useAuth } from "@/components/Auth/AuthContext";
import {
  getGeocoder,
  MAP_READY_EVENT,
} from "@/app/(site)/site-finder/Mapbox/service";
import { addGeocoderStyles } from "@/app/(site)/site-finder/Mapbox/geoCoderStyle";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import { Icon } from "@iconify/react/dist/iconify.js";

const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const router = useRouter();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const signInRef = useRef<HTMLDivElement>(null);
  const signUpRef = useRef<HTMLDivElement>(null);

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
  const isSiteFinder = pathname === "/site-finder";
  const isMobileSiteFinder = isMobile && isSiteFinder;

  // Reset the geocoder state when either path changes or screen size changes
  useEffect(() => {
    // If we navigated to site-finder or resized, reset the geocoder state
    if (
      (prevPathRef.current !== pathname && pathname === "/site-finder") ||
      (prevMobileRef.current !== isMobile && isSiteFinder)
    ) {
      console.log("Path or screen size changed, resetting geocoder state");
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
    if (params.get('requireAuth') === 'true') {
      // Open the sign-in modal
      setIsSignInOpen(true);
      
      // Clean up the URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('requireAuth');
      window.history.replaceState({}, '', newUrl.toString());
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
      console.log("Map ready event received");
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

  // Handle adding geocoder to the header when in mobile view and site-finder page
  useEffect(() => {
    // Function to add geocoder to header
    const addGeocoderToHeader = () => {
      // Only add geocoder if we're on the site-finder page and in mobile view
      if (
        !isMobileSiteFinder ||
        !geocoderContainerRef.current ||
        geocoderAdded
      ) {
        return;
      }

      console.log("Attempting to add geocoder to header");
      const geocoder = getGeocoder();

      // Only append if geocoder exists and container is empty
      if (geocoder && geocoderContainerRef.current) {
        try {
          // Get the map instance from window
          const mapInstance = (window as any)._mapboxInstance;

          if (mapInstance) {
            console.log("Map instance found, adding geocoder to header");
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
            console.log("Geocoder successfully added to header");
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

    // Try to add geocoder when component mounts, if we're in mobile and on site-finder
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
  }, [navbarOpen, isSignInOpen, isSignUpOpen, accountNavbarOpen]);

  // Listen for modal switch events
  useEffect(() => {
    const handleOpenSignIn = (e: any) => {
      if (e.detail?.closeSignUp) {
        setIsSignUpOpen(false);
      }
      setIsSignInOpen(true);
    };

    const handleOpenSignUp = (e: any) => {
      if (e.detail?.closeSignIn) {
        setIsSignInOpen(false);
      }
      setIsSignUpOpen(true);
    };

    const handleCloseSignIn = () => {
      setIsSignInOpen(false);
    };

    const handleCloseSignUp = () => {
      setIsSignUpOpen(false);
    };

    window.addEventListener("openSignInModal", handleOpenSignIn);
    window.addEventListener("openSignUpModal", handleOpenSignUp);
    window.addEventListener("closeSignInModal", handleCloseSignIn);
    window.addEventListener("closeSignUpModal", handleCloseSignUp);

    return () => {
      window.removeEventListener("openSignInModal", handleOpenSignIn);
      window.removeEventListener("openSignUpModal", handleOpenSignUp);
      window.removeEventListener("closeSignInModal", handleCloseSignIn);
      window.removeEventListener("closeSignUpModal", handleCloseSignUp);
    };
  }, []);

  useEffect(() => {
    if (isSignInOpen || isSignUpOpen || navbarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isSignInOpen, isSignUpOpen, navbarOpen]);

  const handleClickSiteFinder = () => {
    if (navbarOpen) {
      setNavbarOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setAccountNavbarOpen(false);
    router.push('/');
  };

  return (
    <header
      className="header fixed top-0 z-50 w-full bg-white dark:bg-gray-600"
      style={{
        height: isMobileSiteFinder ? "45px" : isMobile ? "56px" : "64px",
      }}
    >
      <div className="h-full flex items-center">
        <div
          className="container mx-auto flex items-center justify-between px-4 h-full"
          style={{
            paddingTop: isMobileSiteFinder ? "2px" : "0",
            paddingBottom: isMobileSiteFinder ? "2px" : "0",
          }}
        >
          {/* Mobile Search Container - Only for site-finder */}
          {isMobileSiteFinder ? (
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
          ) : isMobile ? (
            <div className="flex items-center justify-between w-full">
              <Logo />
              <Link
                href="/site-finder"
                className="text-xs font-medium bg-white text-primary rounded-lg border-2 border-primary h-8 w-[99px] flex items-center justify-center px-3.5 md:hidden hover:bg-primary hover:text-white transition-all duration-500 ease-in-out"
                onClick={handleClickSiteFinder}
              >
                Site Finder
              </Link>
            </div>
          ) : (
            <div className="hidden md:block">
              <Logo />
            </div>
          )}

          <div className="flex items-center">
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <nav className="flex items-center gap-3">
                {headerMenuData.map((item: HeaderItem, index: number) => (
                  <HeaderLink key={index} item={item} />
                ))}
              </nav>
              <div className="flex items-center gap-4">
                <Link
                  href="/site-finder"
                  className="text-base font-medium bg-white text-primary rounded-lg border-2 border-primary h-10 w-[124px] flex items-center justify-center px-3.5 hover:bg-primary hover:text-white transition-all duration-500 ease-in-out"
                  onClick={handleClickSiteFinder}
                >
                  Site Finder
                </Link>
              </div>
              {/* Account Menu - Updated to show different options based on auth status */}
              <div
                className="flex items-center gap-4 relative"
                ref={accountMenuRef}
              >
                <button
                  className="flex items-center rounded-full border border-gray-300 bg-white shadow-sm hover:bg-gray-50"
                  onClick={() => setAccountNavbarOpen(!accountNavbarOpen)}
                  aria-label="Account menu"
                  aria-expanded={accountNavbarOpen}
                  aria-haspopup="true"
                  style={{ height: "40px", padding: "0px" }}
                >
                  <div className="flex h-10 w-24">
                    <div className="flex items-center justify-center pl-3">
                      <svg
                        className="h-5 w-5 text-gray-600"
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
                    </div>
                    <div className="flex items-center justify-center ml-3 mr-1">
                      {isAuthenticated ? (
                        <div className="h-8 w-8 overflow-hidden rounded-full bg-primary text-white flex items-center justify-center">
                          {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                        </div>
                      ) : (
                        <div className="h-8 w-8 overflow-hidden rounded-full bg-gray-400">
                          <svg
                            className="h-full w-full text-gray-200"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                </button>

                {/* Dropdown Menu - Different for authenticated vs. unauthenticated */}
                {accountNavbarOpen && (
                  <div className="absolute right-0 mt-2 top-full w-56 rounded-md bg-white shadow-lg focus:outline-none z-50">
                    <div
                      className="py-1"
                      role="menu"
                      aria-orientation="vertical"
                    >
                      {isAuthenticated ? (
                        <>
                          <Link
                            href="/profile"
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                            role="menuitem"
                            onClick={() => setAccountNavbarOpen(false)}
                          >
                            Profile
                          </Link>
                          <Link
                            href="/settings"
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                            role="menuitem"
                            onClick={() => setAccountNavbarOpen(false)}
                          >
                            Settings
                          </Link>
                          <button
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                            role="menuitem"
                            onClick={handleLogout}
                          >
                            Log out
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                            role="menuitem"
                            onClick={() => {
                              setIsSignUpOpen(true);
                              setAccountNavbarOpen(false);
                            }}
                          >
                            Sign up
                          </button>
                          <button
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                            role="menuitem"
                            onClick={() => {
                              setIsSignInOpen(true);
                              setAccountNavbarOpen(false);
                            }}
                          >
                            Log in
                          </button>
                        </>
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
        className={`lg:hidden fixed top-0 right-0 w-full bg-darkmode shadow-lg transform transition-transform duration-300 max-w-xs ${
          navbarOpen ? "translate-x-0" : "translate-x-full"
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
          <div className="mt-4 flex justify-between px-3 w-full">
            {isAuthenticated ? (
              // Authenticated user - show logout
              <button
                className="text-base font-medium bg-primary text-white rounded-lg border-1 border-primary h-8 w-full flex items-center justify-center px-3.5 hover:bg-primary/50 hover:border-primary/50 hover:text-white transition-all duration-500 ease-in-out"
                onClick={() => {
                  handleLogout();
                  setNavbarOpen(false);
                }}
              >
                Log out
              </button>
            ) : (
              // Unauthenticated user - show login/signup
              <>
                <button
                  className="text-base font-medium bg-primary text-white rounded-lg border-1 border-primary h-8 w-[100px] flex items-center justify-center px-3.5 hover:bg-primary/50 hover:border-primary/50 hover:text-white transition-all duration-500 ease-in-out"
                  onClick={() => {
                    setIsSignInOpen(true);
                    setNavbarOpen(false);
                  }}
                >
                  Login
                </button>
                <button
                  className="text-base font-medium bg-primary text-white rounded-lg border-1 border-primary h-8 w-[100px] flex items-center justify-center px-3.5 hover:bg-primary/50 hover:border-primary/50 hover:text-white transition-all duration-500 ease-in-out"
                  onClick={() => {
                    setIsSignUpOpen(true);
                    setNavbarOpen(false);
                  }}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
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
                className="text-black hover:text-primary text-24 inline-block me-2"
              />
            </button>
            <Signin />
          </div>
        </div>
      )}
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
                className="text-black hover:text-primary text-24 inline-block me-2"
              />
            </button>
            <SignUp />
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;