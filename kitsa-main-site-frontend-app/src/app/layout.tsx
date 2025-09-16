import type { Viewport, Metadata } from "next";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./globals.css";
import "../Style/style.css";

import Header from "@/components/layout/header";
import FooterWrapper from "@/components/layout/footer/FooterWrapper";
import ScrollToTop from "@/components/ui/ScrollToTop";
import ClientProviders from "@/components/contexts/ClientProviders";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Making clinical trials accessible to anyone, anywhere!",
  metadataBase: new URL("https://kitsa.com"),
  applicationName: "Kitsa | Clinical trials recruitment AI",
  alternates: {
    canonical: "./",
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
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&display=swap&family=Public+Sans:wght@400;500;600;700"
          rel="stylesheet"
        />
      </head>
      <body className="font-roboto">
        <ClientProviders>
          <Header />
          {children}
          <ToastContainer position="top-right" newestOnTop limit={5} />
          <FooterWrapper />
          <ScrollToTop />
        </ClientProviders>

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
