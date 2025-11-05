import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Unlock Growth with AI-Powered Clinical Trial Recruitment Strategies",
  description: "Accelerate enrollment with AI-powered clinical trial recruitment strategies. Reduce screening failures, save staff time, and unlock up to $4M in site revenue.",
  keywords: [
    "clinical trial recruitment strategies",
    "Clinical trial recruitment challenges",
    "Clinical trial recruitment",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/clinical-trial-recruitment-solutions",
    type: "article",
    title: "Unlock Growth with AI-Powered Clinical Trial Recruitment Strategies",
    description: "Accelerate enrollment with AI-powered clinical trial recruitment strategies. Reduce screening failures, save staff time, and unlock up to $4M in site revenue.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/clinical-trial-recruitment-solutions",
  },
};

export default function AIPoweredClinicalTrialSoftwareLayout({ children }: { children: ReactNode }) {
  return children;
}