import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Clinical Trial Solutions for Patient Recruitment - Kitsa",
  description: "Optimize patient recruitment for clinical trials with Kitsa's comprehensive solutions. Accelerate enrollment and improve trial outcomes.",
  openGraph: {
    url: "https://kitsa.com/resources/clinical-trial-solutions-for-patient-recruitment",
    type: "article",
    title: "Clinical Trial Solutions for Patient Recruitment - Kitsa",
    description: "Optimize patient recruitment for clinical trials with Kitsa's comprehensive solutions. Accelerate enrollment and improve trial outcomes.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/clinical-trial-solutions-for-patient-recruitment",
  },
};

export default function ClinicalTrialSolutionsPatientRecruitmentLayout({ children }: { children: ReactNode }) {
  return children;
}