import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Intelligent Trial Operations | Unlock $4M Annual Revenue - Kitsa",
  description: "Simplify patient recruitment, minimize delays, and maximize trial site revenue with Kitsa's AI-powered clinical trial software and marketplace.",
  openGraph: {
    url: "https://kitsa.com/resources/intelligent-trial-operations",
    type: "article",
    title: "Intelligent Trial Operations | Unlock $4M Annual Revenue - Kitsa",
    description: "Simplify patient recruitment, minimize delays, and maximize trial site revenue with Kitsa's AI-powered clinical trial software.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/intelligent-trial-operations",
  },
};

export default function AIPoweredClinicalTrialSoftwareLayout({ children }: { children: ReactNode }) {
  return children;
}