import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Precision AI Clinical Trial Solutions for Accurate Patient Screening",
  description:
    "Learn how Kitsa’s clinical trial solutions use AI inferencing for precision patient screening, faster recruitment, and higher site revenue.",
  keywords: [
    "Clinical trial solutions",
    "Clinical trial software",
    "Clinical trial management software",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/intelligent-site-selection",
    type: "article",
    title: "Precision AI Clinical Trial Solutions for Accurate Patient Screening",
    description:
      "Learn how Kitsa’s clinical trial solutions use AI inferencing for precision patient screening, faster recruitment, and higher site revenue.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/intelligent-site-selection",
  },
};

export default function PrecisionClinicalTrialSolutionsPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}