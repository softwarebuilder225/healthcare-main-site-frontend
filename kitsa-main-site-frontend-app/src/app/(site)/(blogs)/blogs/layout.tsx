"use client";

import { Metadata } from "next";
import { useEffect, useState, ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kitsa Blog",
  description:
    "Stay updated with the latest insights on clinical trials and AI in healthcare",
  keywords: [
    "Clinical Trials",
    "Healthcare",
    "AI",
    "Machine Learning",
    "Patient Recruitment",
    "Medical Research",
    "Healthcare Innovation",
    "Artificial Intelligence",
    "LLM",
    "Clinical Research",
  ],
  openGraph: {
    url: "https://kitsa.com/blogs",
    type: "website",
    title: "Kitsa Blog",
    description:
      "Stay updated with the latest insights on clinical trials and AI in healthcare",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/blogs",
  },
};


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
      style={{
        minHeight: `calc(100dvh - ${headerHeight}px)`,
        marginTop: `${headerHeight}px`,
      }}
    >
      {children}
    </main>
  );
}
