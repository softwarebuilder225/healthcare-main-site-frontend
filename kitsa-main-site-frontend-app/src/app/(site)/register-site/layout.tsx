import { Metadata } from "next";
import { ReactNode } from "react";
import { generateMetadata } from "@/utils/seo";
import ClientMainContent from "../../../components/layout/ClientMainContent";

export const metadata: Metadata = generateMetadata({
  title: "Register Your Site | Kitsa",
  description: "Register your website with Kitsa to unlock powerful AI features and improve your online presence.",
  canonical: "https://kitsa.com/register-site",
});

export default function RegisterSiteLayout({ children }: { children: ReactNode }) {
  return <ClientMainContent>{children}</ClientMainContent>;
}
