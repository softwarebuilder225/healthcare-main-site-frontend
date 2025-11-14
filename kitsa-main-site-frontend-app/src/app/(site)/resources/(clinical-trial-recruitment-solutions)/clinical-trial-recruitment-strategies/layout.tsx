import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Modernize Clinical Trial Recruitment Strategies Today",
  description:
    "Streamline clinical trial recruitment strategies using digital tools. Reduce manual work, improve accuracy, and attract sponsors to enroll qualified patients faster.",
  keywords: [
    "clinical trial recruitment strategies",
    "patient recruitment strategies in clinical trials",
    "how to improve patient recruitment in clinical trials",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/clinical-trial-recruitment-strategies",
    type: "article",
    title: "Modernize Clinical Trial Recruitment Strategies Today",
    description:
      "Streamline clinical trial recruitment strategies using digital tools. Reduce manual work, improve accuracy, and attract sponsors to enroll qualified patients faster.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/clinical-trial-recruitment-strategies",
  },
};

export default function ClinicalTrialRecruitmentStrategiesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}