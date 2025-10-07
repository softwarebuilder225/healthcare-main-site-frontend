import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Faster Clinical Trial Site Selection - Kitsa",
  description: "Accelerate clinical trial site selection with Kitsa's innovative platform. Find qualified research sites faster and optimize trial timelines.",
  openGraph: {
    url: "https://kitsa.com/resources/faster-clinical-trial-site-selection",
    type: "article",
    title: "Faster Clinical Trial Site Selection - Kitsa",
    description: "Accelerate clinical trial site selection with Kitsa's innovative platform. Find qualified research sites faster and optimize trials.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/faster-clinical-trial-site-selection",
  },
};

export default function FasterClinicalTrialSiteSelectionLayout({ children }: { children: ReactNode }) {
  return children;
}