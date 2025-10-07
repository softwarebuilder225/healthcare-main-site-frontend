import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI-Powered Clinical Trial Software | Unlock $4M Annual Revenue - Kitsa",
  description: "Simplify patient recruitment, minimize delays, and maximize trial site revenue with Kitsa's AI-powered clinical trial software and marketplace.",
  openGraph: {
    url: "https://kitsa.com/resources/ai-powered-clinical-trial-software",
    type: "article",
    title: "AI-Powered Clinical Trial Software | Unlock $4M Annual Revenue - Kitsa",
    description: "Simplify patient recruitment, minimize delays, and maximize trial site revenue with Kitsa's AI-powered clinical trial software.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/ai-powered-clinical-trial-software",
  },
};

export default function AIPoweredClinicalTrialSoftwareLayout({ children }: { children: ReactNode }) {
  return children;
}