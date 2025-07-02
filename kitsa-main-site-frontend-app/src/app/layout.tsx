import { Inter, Roboto } from "next/font/google";
import "@fontsource/inter";
import type { Viewport, Metadata } from "next";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./globals.css";
import "../Style/style.css";

import Header from "@/components/Layout/Header";
import Footer from "@/components/Layout/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import ClientProviders from "@/components/Contexts/ClientProviders";
import PathErrorHandler from "@/components/Contexts/PathErrorHandler";

// Load Inter font (default)
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  fallback: ["Helvetica", "sans-serif"],
  display: "swap",
});

// Load Roboto font
const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto",
  fallback: ["Helvetica", "sans-serif"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Making clinical trials accessible to anyone, anywhere!",
  metadataBase: new URL("https://kitsa.com"),
  applicationName: "Kitsa | Clinical trials recruitment AI",
  // ... rest of your metadata
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${roboto.variable} ${inter.className}`}
      >
        <ClientProviders>
          <PathErrorHandler>
            <Header />
            {children}
            <ToastContainer
              position="bottom-right"
              hideProgressBar
              closeButton={false}
              newestOnTop
              draggable={false}
            />
            <Footer />
            <ScrollToTop />
          </PathErrorHandler>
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
