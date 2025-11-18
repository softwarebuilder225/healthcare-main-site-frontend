import { Metadata } from "next";
import { useEffect, useState, ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kitsa",
  description:
    "Terms and Conditions for Kitsa's clinical trial matching platform. Review our legal terms governing the use of our services that connect patients with clinical trials using AI technology.",
  keywords: [
    "Terms and Conditions",
    "Introduction",
    "Eligibility",
    "Use of Our Services",
    "Privacy",
    "Intellectual Property",
    "Disclaimers",
    "Limitation of Liability",
    "Indemnification",
    "Modifications to the Services and Terms",
    "Termination",
    "Governing Law and Jurisdiction",
    "Severability",
    "Entire Agreement",
    "Contact Information",
  ],
  openGraph: {
    url: "https://kitsa.com",
    type: "website",
    title: "Kitsa",
    description:
      "Terms and Conditions for Kitsa's clinical trial matching platform. Review our legal terms governing the use of our services that connect patients with clinical trials using AI technology.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/terms-and-conditions",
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
