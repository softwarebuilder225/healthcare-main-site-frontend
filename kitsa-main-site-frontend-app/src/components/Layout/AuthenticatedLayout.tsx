"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/Auth/AuthContext";

const AuthenticatedLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true); // Start open by default
  const [isMobile, setIsMobile] = useState(false);

  // Set sidebar and detect mobile based on screen size
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);

      // Only auto-close on initial load for mobile
      if (mobile) {
        setSidebarOpen(false);
      }
    };

    // Run once on mount
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Toggle sidebar function
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar - Changed from fixed to relative for all screen sizes */}
      <aside
        className={`min-h-screen bg-white shadow-lg transform transition-all duration-300 ease-in-out ${
          sidebarOpen ? "w-64" : "w-16"
        } flex flex-col relative z-10`}
      >
        {/* Sidebar Header with Logo */}
        <div
          className={`border-b border-gray-200 transition-all duration-300 ${
            sidebarOpen ? "p-4" : "p-3 justify-center"
          }`}
        >
          {sidebarOpen ? (
            <span className="text-xl font-semibold text-blue-600">Kitsa</span>
          ) : (
            <span className="text-xl font-semibold text-blue-600 flex justify-center">
              K
            </span>
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-2 py-4 overflow-y-auto">
          <div className="space-y-1">
            <Link
              href="/"
              className={`flex items-center py-3 rounded-md hover:bg-blue-50 text-body hover:text-primary transition-colors ${
                pathname === "/" ? "bg-blue-50 text-primary" : "text-dark-gray"
              } ${sidebarOpen ? "px-4" : "px-3 justify-center"}`}
              title="Go to Home"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${
                  pathname === "/" ? "text-primary" : "text-dark-gray"
                } ${sidebarOpen ? "h-5 w-5" : "h-6 w-6"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              {sidebarOpen && <span className="ml-3">Go to Home</span>}
            </Link>

            <Link
              href="/account-settings"
              className={`flex items-center py-3 rounded-md transition-colors ${
                pathname === "/account-settings"
                  ? "bg-blue-50 text-primary"
                  : "text-dark-gray hover:bg-blue-50 hover:text-primary"
              } ${sidebarOpen ? "px-4" : "px-3 justify-center"}`}
              title="Account Settings"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${
                  pathname === "/account-settings"
                    ? "text-primary"
                    : "text-dark-gray"
                } ${sidebarOpen ? "h-5 w-5" : "h-6 w-6"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 002.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              {sidebarOpen && <span className="ml-3">Account Settings</span>}
            </Link>

            <Link
              href="/saved-sites"
              className={`flex items-center py-3 rounded-md transition-colors ${
                pathname === "/saved-sites"
                  ? "bg-blue-50 text-primary"
                  : "text-dark-gray hover:bg-blue-50 hover:text-primary"
              } ${sidebarOpen ? "px-4" : "px-3 justify-center"}`}
              title="Saved Sites"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${
                  pathname === "/saved-sites"
                    ? "text-primary"
                    : "text-dark-gray"
                } ${sidebarOpen ? "h-5 w-5" : "h-6 w-6"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
              {sidebarOpen && <span className="ml-3">Saved Sites</span>}
            </Link>

            <Link
              href="#"
              className={`flex items-center py-3 rounded-md transition-colors ${
                pathname === "/managed-sites"
                  ? "bg-blue-50 text-primary"
                  : "text-dark-gray hover:bg-blue-50 hover:text-primary"
              } ${sidebarOpen ? "px-4" : "px-3 justify-center"}`}
              title="Managed Sites"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${
                  pathname === "/managed-sites"
                    ? "text-primary"
                    : "text-dark-gray"
                } ${sidebarOpen ? "h-5 w-5" : "h-6 w-6"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              {sidebarOpen && <span className="ml-3">Managed Sites</span>}
            </Link>
          </div>
        </nav>

        {/* Small icon button for collapse/expand at bottom */}
        <div className="mt-auto border-t border-gray-200 p-2 flex justify-center">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-full bg-primary text-white hover:bg-primary focus:outline-none transition-colors"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 5l7 7-7 7M5 5l7 7-7 7"
                />
              </svg>
            )}
          </button>
        </div>
      </aside>

      {/* Sidebar overlay for mobile - keep this for when sidebar is open on mobile */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-primary bg-opacity-50 z-0"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main content - adjust margin to accommodate sidebar width */}
      <main
        className={`flex-1 min-h-screen transition-all duration-300 ease-in-out ${
          sidebarOpen ? (isMobile ? "ml-0" : "ml-0") : "ml-0"
        }`}
      >
        {/* Mobile toggle button - moved to be always visible when sidebar is collapsed */}
        {isMobile && !sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="fixed top-4 left-4 z-40 flex items-center justify-center w-10 h-10 bg-blue-500 rounded-full shadow-md text-white hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="Open sidebar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        )}
        {children}
      </main>
    </div>
  );
};

export default AuthenticatedLayout;
