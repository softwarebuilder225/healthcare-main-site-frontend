import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Accelerate Clinical Trial Recruitment with Secure Referrals",
  description:
    "Kitsa accelerates clinical trial recruitment through secure, compliant patient referrals between sites, improving speed, diversity, and revenue.",
  keywords: [
    "clinical trial recruitment",
    "clinical trial solutions",
    "patient recruitment",
  ],
  openGraph: {
    url: "https://kitsa.com/resources/revenue-and-visibility-for-cros",
    type: "article",
    title: "Accelerate Clinical Trial Recruitment with Secure Referrals",
    description:
      "Kitsa accelerates clinical trial recruitment through secure, compliant patient referrals between sites, improving speed, diversity, and revenue.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/revenue-and-visibility-for-cros",
  },
};

export default function CroReferralNetworkPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}