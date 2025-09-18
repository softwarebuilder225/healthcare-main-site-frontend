import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";
import Home from "@/app/(site)/home";

export const metadata: Metadata = generateMetadata({
  title: "Kitsa | Clinical Trials Recruitment AI - Making Trials Accessible",
  description: "Find the best sites for your Clinical Trials. Making clinical trials accessible to anyone, anywhere! Discover clinical trials near you with Kitsa's AI-powered platform.",
  keywords: [
    "clinical trials",
    "medical research", 
    "patient recruitment",
    "clinical studies",
    "healthcare",
    "AI",
    "trial finder",
    "approach",
    "Kitsa Can Assist You",
    "technology",
    "partners",
    "get in touch",
  ],
  canonical: "https://kitsa.com",
  ogImage: "https://kitsa.com/images/Logo/kitsa-logo-primary.png",
  ogImageAlt: "Kitsa - Clinical Trials Recruitment AI",
});

export default function HomePage() {
  return <Home />;
}