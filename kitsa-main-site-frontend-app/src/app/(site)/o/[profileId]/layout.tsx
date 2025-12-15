"use client";

import React, { useEffect, useState } from "react";

import MainCard from "@/components/ui/MainCard";

export default function OrganizationViewLayout({
  children,
}: {
  children: React.ReactNode;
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
      style={{
        minHeight: `calc(100dvh - ${headerHeight}px)`,
        marginTop: `${headerHeight}px`,
      }}
    >
      <MainCard
        className="relative w-full max-w-5xl mx-auto p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        bgColor="bg-transparent"
        border={false}
      >
        <div className="w-full">{children}</div>
      </MainCard>
    </main>
  );
}
