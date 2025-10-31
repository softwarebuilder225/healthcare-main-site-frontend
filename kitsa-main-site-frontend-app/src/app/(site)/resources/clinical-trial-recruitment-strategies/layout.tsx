import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Modernize Clinical Trial Recruitment Strategies Today",
  description: "Streamline clinical trial recruitment strategies using digital tools. Reduce manual work, improve accuracy, and attract sponsors to enroll qualified patients faster.",
  openGraph: {
    url: "https://kitsa.com/resources/digital-strategies-to-epr",
    type: "article",
    title: "Modernize Clinical Trial Recruitment Strategies Today",
    description: "Streamline clinical trial recruitment strategies using digital tools. Reduce manual work, improve accuracy, and attract sponsors to enroll qualified patients faster.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/resources/digital-strategies-to-epr",
  },
};

export default function DigitalStrategiestoEPRLayout({ children }: { children: ReactNode }) {
  return children;
}