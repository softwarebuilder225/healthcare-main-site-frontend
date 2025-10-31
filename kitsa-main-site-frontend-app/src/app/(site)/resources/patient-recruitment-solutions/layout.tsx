import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Boost Patient Recruitment Solutions with AI Analytics",
  description: "Automate screening and accelerate clinical trial patient enrollment with AI-powered patient recruitment solutions.",
  openGraph: {
    url: "https://kitsa.com/resources/leveraging-AI-and-predictive-analytics",
    type: "article",
    title: "Boost Patient Recruitment Solutions with AI Analytics",
    description: "Automate screening and accelerate clinical trial patient enrollment with AI-powered patient recruitment solutions.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/leveraging-AI-and-predictive-analytics",
  },
};

export default function AIPoweredClinicalTrialSoftwareLayout({ children }: { children: ReactNode }) {
  return children;
}