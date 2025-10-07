import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Clinical Trial Software to Reduce Manual Work - Kitsa",
  description: "Reduce manual work in clinical trials with Kitsa's automated software solutions. Streamline processes and improve efficiency for research sites.",
  openGraph: {
    url: "https://kitsa.com/resources/clinical-trial-software-to-reduce-manual-work",
    type: "article",
    title: "Clinical Trial Software to Reduce Manual Work - Kitsa",
    description: "Reduce manual work in clinical trials with Kitsa's automated software solutions. Streamline processes and improve efficiency.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/clinical-trial-software-to-reduce-manual-work",
  },
};

export default function ClinicalTrialSoftwareReduceManualWorkLayout({ children }: { children: ReactNode }) {
  return children;
}