import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";
import Home from "@/app/(site)/home";

export const metadata: Metadata = generateMetadata({
  title: "Kitsa | Clinical Research Network",
  description: "World's largest Clinical Research Network. From protocol to patient - accelerate trials with optimal protocols, sites and AI-powered recruitment.",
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
  ogImage: "https://kitsa.com/images/Logo/logo-twitter-linkedIn.png",
  ogImageAlt: "Kitsa - Clinical Trials Recruitment AI",
});

export default function HomePage() {
  return <Home />;
}