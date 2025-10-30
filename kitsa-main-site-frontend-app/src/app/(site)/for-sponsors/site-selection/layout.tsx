import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Clinical Trial Site Selection Software | Reinvented with AI - Kitsa",
  description: "Access every active clinical trial site in the U.S. with deep data and AgenticAI. Match your protocol to the right sites in 50% less time at lower cost.",
  keywords: [
    "clinical trial site selection",
    "site selection software",
    "clinical trial sites",
    "AI site selection",
    "site selection process",
    "clinical research sites",
    "trial site matching",
    "site feasibility",
    "clinical trial recruitment sites",
    "research site network"
  ],
  openGraph: {
    url: "https://kitsa.com/for-sponsors/site-selection",
    type: "website",
    title: "Clinical Trial Site Selection Software | Reinvented with AI - Kitsa",
    description: "Access every active clinical trial site in the U.S. with deep data and AgenticAI. Match your protocol to the right sites in 50% less time.",
    images: [
      {
        url: "https://kitsa.com/images/Sponsors/site-selection-main-hero.png",
        width: 1200,
        height: 630,
        alt: "Clinical Trial Site Selection Platform"
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clinical Trial Site Selection Software | Reinvented with AI - Kitsa",
    description: "Access every active clinical trial site in the U.S. with deep data and AgenticAI. Match your protocol to the right sites in 50% less time.",
    images: ["https://kitsa.com/images/Sponsors/site-selection-main-hero.png"],
  },
  alternates: {
    canonical: "https://kitsa.com/for-sponsors/site-selection",
  },
};

export default function SiteSelectionLayout({ children }: { children: ReactNode }) {
  return children;
}