import { Metadata } from "next";
import Home from "@/app/(site)/home";

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Find the best sites for your Clinical Trials",
  keywords: [
    "clinical trials",
    "approach",
    "Kitsa Can Assist You",
    "technology",
    "partners",
    "get in touch",
  ],
  // OpenGraph is used by Facebook, LinkedIn (when no Twitter card), and Instagram
  openGraph: {
    url: "https://www.kitsa.com",
    type: "website",
    title: "Kitsa",
    description: "Find the best sites for your Clinical Trials",
    images: [
      {
        url: "https://www.kitsa.com/images/Logo/logo-fb.png", // Facebook-optimized logo
        width: 1200,
        height: 630,
        alt: "Kitsa - Find the best sites for your Clinical Trials",
      },
      {
        url: "https://www.kitsa.com/images/Logo/logo-insta.png", // Instagram-optimized logo
        width: 1080,
        height: 1080, // Square format for Instagram
        alt: "Kitsa - Find the best sites for your Clinical Trials",
      },
    ],
  },
  // Twitter/X specific metadata
  twitter: {
    card: "summary_large_image",
    title: "Kitsa",
    description: "Find the best sites for your Clinical Trials",
    images: [
      {
        url: "https://www.kitsa.com/images/Logo/logo-twitter-linkedin.png", // Twitter/LinkedIn-optimized logo
        width: 1200,
        height: 630,
        alt: "Kitsa - Find the best sites for your Clinical Trials"
      }
    ]
  },
  alternates: {
    canonical: "https://www.kitsa.com",
  },
};

export default function HomePage() {
  return <Home />;
}