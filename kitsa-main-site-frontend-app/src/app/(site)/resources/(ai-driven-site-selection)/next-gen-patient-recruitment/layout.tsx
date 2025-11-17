import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Boost Revenue with AI Clinical Trial Solutions | Kitsa",
  description:
    "AI-powered Kitsa clinical trial solutions cut 80% of screening failures, speed patient enrollment by 30%, and increase revenue by $1M–$4M",
  keywords: [
    "clinical trial solutions",
    "clinical trial software",
    "Clinical trial management software",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/next-gen-patient-recruitment",
    type: "article",
    title: "Boost Revenue with AI Clinical Trial Solutions | Kitsa",
    description:
      "AI-powered Kitsa clinical trial solutions cut 80% of screening failures, speed patient enrollment by 30%, and increase revenue by $1M–$4M",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/next-gen-patient-recruitment",
  },
};

export default function NextGenPatientRecruitmentPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}