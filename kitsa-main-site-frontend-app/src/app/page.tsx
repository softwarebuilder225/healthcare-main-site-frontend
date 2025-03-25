import { Metadata } from "next";
import ConditionalHome from "../components/Layout/ConditionalHome";

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Making clinical trials accessible to anyone, anywhere!",
  keywords: [
    "clinical trials",
    "approach",
    "Kitsa Can Assist You",
    "technology",
    "partners",
    "get in touch",
  ],
  openGraph: {
    url: "https://kitsa.site",
    type: "website",
    title: "Kitsa",
    description: "Making clinical trials accessible to anyone, anywhere!",
    images: [
      {
        url: "/images/Landing/banner-image.png",
        width: 1200,
        height: 630,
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
    canonical: "https://kitsa.site",
  },
};

export default function HomePage() {
  return <ConditionalHome />;
}
