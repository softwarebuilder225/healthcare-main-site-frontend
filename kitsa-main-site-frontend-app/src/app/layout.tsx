import type { Viewport, Metadata } from "next";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { ToastContainer } from "react-toastify";
import { generateOrganizationJsonLd } from "@/utils/seo";
import "react-toastify/dist/ReactToastify.css";

import "./globals.css";
import "../style/style.css";

import Header from "@/components/layout/header";
import FooterWrapper from "@/components/layout/footer/FooterWrapper";
import ScrollToTop from "@/components/ui/ScrollToTop";
import ClientProviders from "@/components/contexts/ClientProviders";
import SitePasswordGate from "@/components/ui/SitePasswordGate";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Kitsa | Clinical Research Network",
  description:
    "Making clinical trials accessible to anyone, anywhere! Discover clinical trials near you with Kitsa's AI-powered platform. Connect patients with researchers for better health outcomes.",
  metadataBase: new URL("https://kitsa.com"),
  applicationName: "Kitsa | Clinical Research Network",
  keywords: [
    "clinical trials",
    "medical research",
    "patient recruitment",
    "clinical studies",
    "healthcare",
    "AI",
    "trial finder",
  ],
  authors: [{ name: "Kitsa" }],
  creator: "Kitsa",
  publisher: "Kitsa",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "https://kitsa.com/images/Logo/logo-twitter-linkedIn.png",
  },
  alternates: {
    canonical: "https://kitsa.com",
  },
  openGraph: {
    type: "website",
    url: "https://kitsa.com",
    title: "Kitsa | Clinical Research Network",
    description:
      "Making clinical trials accessible to anyone, anywhere! Discover clinical trials near you with Kitsa's AI-powered platform.",
    siteName: "Kitsa",
    images: [
      {
        url: "https://kitsa.com/images/Logo/logo-twitter-linkedIn.png",
        width: 800,
        height: 800,
        alt: "Kitsa - Clinical Research Network",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kitsa | Clinical Research Network",
    description: "Making clinical trials accessible to anyone, anywhere!",
    images: ["https://kitsa.com/images/Logo/logo-twitter-linkedIn.png"],
    creator: "@KitsaAI",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = generateOrganizationJsonLd();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&display=swap&family=Public+Sans:wght@400;500;600;700"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-roboto">
        <SitePasswordGate>
          <ClientProviders>
            <Header />
            {children}
            <ToastContainer position="top-right" newestOnTop limit={5} />
            <FooterWrapper />
            <ScrollToTop />
          </ClientProviders>
        </SitePasswordGate>

        {process.env.NODE_ENV === "production" && (
          <>
            <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GAID || ""} />
            <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID || ""} />
          </>
        )}
      </body>
    </html>
  );
}
