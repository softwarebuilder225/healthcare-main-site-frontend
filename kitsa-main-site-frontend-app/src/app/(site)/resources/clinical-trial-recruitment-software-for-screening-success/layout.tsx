import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Clinical Trial Recruitment Software for Screening Success - Kitsa",
  description: "Streamline clinical trial recruitment and improve screening success rates with Kitsa's advanced software solutions for research sites.",
  openGraph: {
    url: "https://kitsa.com/resources/clinical-trial-recruitment-software-for-screening-success",
    type: "article",
    title: "Clinical Trial Recruitment Software for Screening Success - Kitsa",
    description: "Streamline clinical trial recruitment and improve screening success rates with Kitsa's advanced software solutions for sites.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/clinical-trial-recruitment-software-for-screening-success",
  },
};

export default function ClinicalTrialRecruitmentSoftwareLayout({ children }: { children: ReactNode }) {
  return children;
}