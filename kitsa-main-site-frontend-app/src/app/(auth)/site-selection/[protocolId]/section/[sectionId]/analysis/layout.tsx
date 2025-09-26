"use client";

import { useEffect, useState, ReactNode } from "react";
import RequireAuth from "@/components/contexts/RequireAuth";

/**
 * Client component wrapper that creates a static height for the main content area
 * based on the header height
 */
export default function ClientMainContent({
  children,
}: {
  children: ReactNode;
}) {
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    // Get the header element and its height
    const headerElement = document.querySelector("header");
    if (headerElement) {
      const height = headerElement.offsetHeight;
      setHeaderHeight(height);
    }

    // Update on resize
    const handleResize = () => {
      const headerElement = document.querySelector("header");
      if (headerElement) {
        const height = headerElement.offsetHeight;
        setHeaderHeight(height);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <main
      className="flex flex-col"
      style={{
        minHeight: `calc(100vh - ${headerHeight}px)`,
        marginTop: `${headerHeight}px`,
      }}
    >
      <RequireAuth>
        <div className="flex-1 flex flex-col">{children}</div>
      </RequireAuth>
    </main>
  );
}
