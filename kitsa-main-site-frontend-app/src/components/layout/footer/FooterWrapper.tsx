"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/layout/footer";

export default function FooterWrapper() {
  const pathname = usePathname();

  const isPublicPage =
    pathname === "/" ||
    pathname.startsWith("/about-us") ||
    pathname.startsWith("/contact") ||
    pathname.startsWith("/data-deletion") ||
    pathname.startsWith("/for-sites") ||
    pathname.startsWith("/for-sponsors") ||
    pathname.startsWith("/seo-pillar") ||
    pathname.startsWith("/sub-topics") ||
    pathname.startsWith("/temrs-and-conditions") ||
    pathname.startsWith("/privacy-policy") ||
    pathname.startsWith("/claim") ||
    pathname.startsWith("/blogs") ||
    pathname.startsWith("/register-site");

  return isPublicPage ? <Footer /> : null;
}
