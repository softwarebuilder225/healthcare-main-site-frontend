import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "KScribe Protocol Designer - Deliver Near-Final Protocols in Hours | Kitsa",
  description: "Streamline your protocol workflow in four steps with KScribe Protocol Designer. Deliver ready-to-review protocols within hours, with 90% faster protocol development and 60% cost and time savings.",
  openGraph: {
    url: "https://kitsa.com/for-sponsors/kscribe",
    type: "website",
    title: "KScribe Protocol Designer - Deliver Near-Final Protocols in Hours | Kitsa",
    description: "Reimagine protocol development with KScribe. Compile research, generate protocol sections, enable secure collaboration, and finalize protocols faster than ever.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/for-sponsors/kscribe",
  },
};

export default function KScribeLayout({ children }: { children: ReactNode }) {
  return children;
}