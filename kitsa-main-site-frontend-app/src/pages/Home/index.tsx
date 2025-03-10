import HomeSection from "@/pages/Home/Landing";
import Features from "@/pages/Home/Features";
import GetInTouch from "@/pages/Home/GetInTouch";
import Gallery from "@/pages/Home/Gallery";
import OurPatners from "@/pages/Home/OurPartners";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Clinical trials recruitment AI - Kitsa",
};

export default function Home() {
  return (
    <>
      <HomeSection />
      <Features />
      <Gallery />
      <OurPatners />
      <GetInTouch />
    </>
  );
}
