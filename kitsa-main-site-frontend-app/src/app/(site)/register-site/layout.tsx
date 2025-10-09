import { Metadata } from "next";
import { ReactNode } from "react";
import { generateMetadata } from "@/utils/seo";
import ClientMainContent from "../../../components/layout/ClientMainContent";

export const metadata: Metadata = generateMetadata({
  title: "Register Your Clinical Trial Site | Kitsa",
  description: "Register your clinical trial site with Kitsa to connect with sponsors and improve patient recruitment through our AI-powered platform.",
  keywords: ["clinical trial services",
    "clinical trials gov",
    "clinical trial gov",
    "find clinical trials",
    "patient recruitment",
    "clinical trial search",
    "clinical research network",
    "clinical trial matching",
    "register clinical trial site",
    "site registration",
    "trial site network",
    "patient recruitment platform"
  ],
  canonical: "https://kitsa.com/register-site",
});

export default function RegisterSiteLayout({ children }: { children: ReactNode }) {
  return <ClientMainContent>{children}</ClientMainContent>;
}
