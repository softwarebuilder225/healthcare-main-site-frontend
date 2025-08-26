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
  openGraph: {
    url: "https://kitsa.com",
    type: "website",
    title: "Kitsa",
    description: "Find the best sites for your Clinical Trials",
    images: [
      {
        url: "/images/Logo/logo-fb.png",
        width: 120,
        height: 64,
        alt: "dminhvu",
      },
    ],
  },
  // twitter: {
  //   card: "summary_large_image",
  //   title: "Kitsa",
  //   description:
  //     "Making clinical trials accessible to anyone, anywhere!",
  //   creator: "@dminhvu02",
  //   site: "@dminhvu02",
  //   images: [
  //     {
  //       url: "/images/Landing/banner-image.png",
  //       width: 1200,
  //       height: 630,
  //       alt: "dminhvu"
  //     }
  //   ]
  // },
  alternates: {
    canonical: "https://kitsa.com",
  },
};

export default function HomePage() {
  return <Home />;
}
