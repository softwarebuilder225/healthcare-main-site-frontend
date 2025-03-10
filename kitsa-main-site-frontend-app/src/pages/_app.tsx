// src/pages/_app.tsx
import { AppProps } from "next/app";
import Head from "next/head";
import { useEffect, useState } from "react";
import { Inter } from "next/font/google";
import "@fontsource/inter";
import "./globals.css";
import "../Style/style.css";
import { ThemeProvider } from "next-themes";
import ScrollToTop from "@/components/ScrollToTop";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "@/components/Layout/Header";
import Footer from "@/components/Layout/Footer";
import PageTransition from "@/components/PageTransition";

import { NavigationProvider } from "@/context/NavigationContext";

import Home from "@/pages/Home";
import Sites from "@/pages/Sites";
import Sponsors from "@/pages/Sponsors";
import AboutUs from "@/pages/AboutUs";
import Contact from "@/pages/Contact";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsAndConditions from "@/pages/TermsConditions";
import SiteFinder from "@/pages/SiteFinder";
import NotFound from "@/pages/NotFound";

// Load Inter font
const font = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

function App({ Component, pageProps }: AppProps) {
  const [isServer, setIsServer] = useState(true);

  useEffect(() => {
    setIsServer(false);
  }, []);

  if (isServer) return null;

  return (
    <div suppressHydrationWarning className={font.className}>
      {typeof window === "undefined" ? null : (
        <ThemeProvider
          attribute="class"
          enableSystem={true}
          defaultTheme="light"
        >
          <Head>
            <title>Clinical trials recruitment AI - Kitsa</title>
            <meta name="description" content="Clinical trials recruitment AI - Kitsa" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <link rel="icon" href="/favicon.ico" />
          </Head>
          <Router>
            <NavigationProvider>
              <ScrollToTop />
              <PageTransition>
                <div className="flex flex-col min-h-screen">
                  <Header />
                  <main className="flex-grow">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/sites/" element={<Sites />} />
                      <Route path="/sponsors/" element={<Sponsors />} />
                      <Route path="/about-us/" element={<AboutUs />} />
                      <Route path="/contact/" element={<Contact />} />
                      <Route
                        path="/privacy-policy/"
                        element={<PrivacyPolicy />}
                      />
                      <Route
                        path="/terms-and-conditions/"
                        element={<TermsAndConditions />}
                      />
                      <Route path="/site-finder/" element={<SiteFinder />} />
                      {/* Add a fallback for any Next.js pages not converted to React Router */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
              </PageTransition>
            </NavigationProvider>
          </Router>
        </ThemeProvider>
      )}
    </div>
  );
}

export default App;
