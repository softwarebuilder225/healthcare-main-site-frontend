import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI Clinical Trial Solutions for Faster, Smarter Trials",
  description:
    "Kitsa’s clinical trial solutions help sites improve patient recruitment, reduce trial delays, and generate $1M–$4M extra revenue per year",
  keywords: [
    "Clinical trial solutions",
    "Clinical trial management software",
    "patient recruitment",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/ai-driven-clinical-operations",
    type: "article",
    title: "AI Clinical Trial Solutions for Faster, Smarter Trials",
    description:
      "Kitsa’s clinical trial solutions help sites improve patient recruitment, reduce trial delays, and generate $1M–$4M extra revenue per year",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/ai-driven-clinical-operations",
  },
};

export default function AIPoweredClinicalTrialSolutionsPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}