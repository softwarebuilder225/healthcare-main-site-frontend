import { Inter } from "next/font/google";
import "@fontsource/inter";
import type { Viewport, Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./globals.css";
import "../Style/style.css";
import Header from "@/components/Layout/Header";
import Footer from "@/components/Layout/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import ClientProviders from "@/components/Contexts/ClientProviders";

// Load Inter font
const font = Inter({
  subsets: ["latin"],
  variable: '--font-inter',
  fallback: ['Helvetica', 'sans-serif'],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Making clinical trials accessible to anyone, anywhere!",
  metadataBase: new URL("https://kitsa.site"),
  applicationName: "Kitsa | Clinical trials recruitment AI",
  // ... rest of your metadata
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={font.className}>
      <body>
        <ClientProviders>
          <Header />
          {children}
          <Footer />
          <ScrollToTop />
          <ToastContainer 
            position="bottom-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={true}
            containerId="toast-container"
            className="toast-container-custom"
            toastClassName="custom-toast"
            limit={3}
          />
        </ClientProviders>

        {process.env.NODE_ENV === "production" && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GAID || ""} />
        )}
      </body>
    </html>
  );
}
