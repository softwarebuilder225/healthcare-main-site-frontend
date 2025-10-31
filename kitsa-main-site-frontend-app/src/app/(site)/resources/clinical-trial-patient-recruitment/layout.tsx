import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Improve Diversity and Inclusion in Clinical Trials with AI",
  description: "Improve diversity and inclusion in clinical trials using AI-powered screening and referral networks. Expand access, speed recruitment, and meet sponsor expectations.",
  openGraph: {
    url: "https://kitsa.com/resources/patient-diversity-in-clinical-trials",
    type: "article",
    title: "Improve Diversity and Inclusion in Clinical Trials with AI",
    description: "Improve diversity and inclusion in clinical trials using AI-powered screening and referral networks. Expand access, speed recruitment, and meet sponsor expectations.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/patient-diversity-in-clinical-trials",
  },
};

export default function PatientDiversityInClinicalTrialsLayout({ children }: { children: ReactNode }) {
  return children;
}