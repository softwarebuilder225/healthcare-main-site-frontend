import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";
import Home from "@/app/(site)/home";

export const metadata: Metadata = generateMetadata({
  title: "Clinical Trial Management Software for Sponsors | Kitsa Health",
  description: "Streamline your clinical trials with our comprehensive clinical trial management system. Site selection, patient recruitment, and data management solutions for sponsors.",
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
  canonical: "https://kitsa.com",
  ogImage: "https://kitsa.com/images/Logo/logo-twitter-linkedIn.png",
  ogImageAlt: "Kitsa - Clinical Trials Recruitment AI",
});

export default function HomePage() {
  return <Home />;
}