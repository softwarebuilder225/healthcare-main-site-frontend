import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Overcome Clinical Trial Recruitment Challenges with Kitsa",
  description:
    "Solve clinical trial recruitment challenges with AI-powered screening and referral pipelines. Cut failures, expand patient pools, and accelerate enrollment with Kitsa.",
  keywords: [
    "clinical trial recruitment challenges",
    "clinical trial recruitment strategies",
    "patient recruitment for clinical trials",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/clinical-trial-recruitment-challenges",
    type: "article",
    title: "Overcome Clinical Trial Recruitment Challenges with Kitsa",
    description:
      "Solve clinical trial recruitment challenges with AI-powered screening and referral pipelines. Cut failures, expand patient pools, and accelerate enrollment with Kitsa.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/clinical-trial-recruitment-challenges",
  },
};

export default function ClinicalTrialRecruitmentChallengesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}