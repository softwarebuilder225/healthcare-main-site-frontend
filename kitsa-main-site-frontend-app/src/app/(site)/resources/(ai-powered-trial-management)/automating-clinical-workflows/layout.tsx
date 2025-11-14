import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Boost Patient Recruitment Solutions with AI Analytics",
  description: "Automate screening and accelerate clinical trial patient enrollment with AI-powered patient recruitment solutions.",
  keywords: [
    "patient recruitment solutions",
    "clinical trial recruitment software",
    "AI analytics",
    "predictive analytics",
    "clinical trial patient enrollment ",
    "automated screening",
    "participant matching",
    "clinical research",
    "study feasibility",
    "site engagement",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/automating-clinical-workflows",
    type: "article",
    title: "Boost Patient Recruitment Solutions with AI Analytics",
    description: "Automate screening and accelerate clinical trial patient enrollment with AI-powered patient recruitment solutions.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/automating-clinical-workflows",
  },
};

export default function AIPoweredClinicalTrialSoftwareLayout({ children }: { children: ReactNode }) {
  return children;
}