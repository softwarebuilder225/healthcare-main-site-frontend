import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";
import Home from "@/app/(site)/home";

export const metadata: Metadata = generateMetadata({
  title: "Kitsa",
  description: "Kitsa is a clinical research network and marketplace of agentic AI solutions for sponsors and sites—prescreening, protocol, csr, and site selection.",
  keywords: [
    "clinical trial solutions",
    "clinical trial recruitment",
    "clinical trial software",
    "clinical research network",
    "patient recruitment",
    "clinical studies",
    "medical research", 
    "healthcare",
    "AI",
    "trial finder",
    "approach",
    "Kitsa Can Assist You",
    "technology",
    "partners",
    "get in touch",
  ],
  canonical: "https://kitsa.com/",
  ogImage: "https://kitsa.com/images/Logo/logo-twitter-linkedIn.png",
  ogImageAlt: "Kitsa - Clinical Research Network",
});

export default function HomePage() {
  return <Home />;
}