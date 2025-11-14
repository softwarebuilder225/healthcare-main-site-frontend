import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Boost Diversity with AI Clinical Trial Solutions | Kitsa",
  description:
    "Kitsa’s clinical trial solutions ensure diverse, compliant patient recruitment while boosting efficiency, accuracy, and trial success.",
  keywords: [
    "clinical trial solutions",
    "clinical trial recruitment",
    "patient recruitment",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/smart-protocol-design",
    type: "article",
    title: "Boost Diversity with AI Clinical Trial Solutions | Kitsa",
    description:
      "Kitsa’s clinical trial solutions ensure diverse, compliant patient recruitment while boosting efficiency, accuracy, and trial success.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/smart-protocol-design",
  },
};

export default function DiversityComplianceSolutionsPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}