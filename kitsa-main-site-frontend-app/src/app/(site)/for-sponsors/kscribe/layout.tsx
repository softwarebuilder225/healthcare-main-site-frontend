import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "KScribe | Clinical Trial Data Management Software | Kitsa Health",
  description: "Advanced clinical trial data management and automation software. Streamline trial operations with our intelligent clinical trial management system.",
  openGraph: {
    url: "https://kitsa.com/for-sponsors/kscribe",
    type: "website",
    title: "KScribe | Clinical Trial Data Management Software | Kitsa Health",
    description: "Advanced clinical trial data management and automation software.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/for-sponsors/kscribe",
  },
};

export default function KScribeLayout({ children }: { children: ReactNode }) {
  return children;
}