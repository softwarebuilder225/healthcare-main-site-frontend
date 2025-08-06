"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const AuthenticatedLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile based on screen size
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
    };

    // Run once on mount
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="flex" style={{ height: "calc(100vh - 64px)" }}>
      {/* Sidebar - Always expanded on desktop, collapsed on mobile */}
      <aside
        className={`bg-white transform transition-all duration-300 ease-in-out ${
          isMobile ? "w-16" : "w-64"
        } flex flex-col relative z-10`}
        style={{
          boxShadow: "rgb(0 0 0 / 8%) 1px 0 0",
          height: "calc(100vh - 64px)",
        }}
      >
        {/* Navigation links */}
        <nav className="flex-1 px-2 py-4 overflow-y-auto">
          <div className="space-y-1">
            <Link
              href="/saved-sites"
              className={`flex items-center py-3 rounded-md transition-colors ${
                pathname === "/saved-sites"
                  ? "bg-secondary text-[#0057c2]"
                  : "text-secondary-900 hover:bg-secondary hover:text-black"
              } ${isMobile ? "px-3 justify-center" : "px-4"}`}
              title="Saved Sites"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${
                  pathname === "/saved-sites"
                    ? "text-[#0057c2]"
                    : "text-secondary-900"
                } ${isMobile ? "h-6 w-6" : "h-5 w-5"}`}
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
              {!isMobile && <span className="ml-3">Saved Sites</span>}
            </Link>

            <Link
              href="/managed-sites"
              className={`flex items-center py-3 rounded-md transition-colors ${
                pathname === "/managed-sites"
                  ? "bg-secondary text-[#0057c2]"
                  : "text-secondary-900 hover:bg-secondary hover:text-black"
              } ${isMobile ? "px-3 justify-center" : "px-4"}`}
              title="Managed Sites"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${
                  pathname === "/managed-sites"
                    ? "text-[#0057c2]"
                    : "text-secondary-900"
                } ${isMobile ? "h-6 w-6" : "h-5 w-5"}`}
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
              {!isMobile && <span className="ml-3">Managed Sites</span>}
            </Link>

            <Link
              href="/site-agent"
              className={`flex items-center py-3 rounded-md transition-colors ${
                pathname === "/site-agent"
                  ? "bg-secondary text-[#0057c2]"
                  : "text-secondary-900 hover:bg-secondary hover:text-black"
              } ${isMobile ? "px-3 justify-center" : "px-4"}`}
              title="Site Agent"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${
                  pathname === "/site-agent"
                    ? "text-[#0057c2]"
                    : "text-secondary-900"
                } ${isMobile ? "h-6 w-6" : "h-5 w-5"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {!isMobile && <span className="ml-3">Site Agent</span>}
            </Link>
          </div>
        </nav>
      </aside>

      {/* Sidebar overlay for mobile - when sidebar is shown on mobile */}
      {isMobile && <div className="fixed inset-0 z-0" aria-hidden="true" />}

      {/* Main content - adjust margin to accommodate sidebar width */}
      <main
        className={`flex-1 transition-all duration-300 ease-in-out`}
        style={{ height: "calc(100vh - 64px)" }}
      >
        {children}
      </main>
    </div>
  );
};

export default AuthenticatedLayout;
