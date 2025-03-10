import HomeSection from "@/pages/Home/Landing";
import OurApproach from "@/pages/Home/OurApproach";
import GetInTouch from "@/pages/Home/GetInTouch";
import Discover from "@/pages/Home/Discover";
import OurPatners from "@/pages/Home/OurPartners";
import { Metadata } from "next";

export default function Home() {
  return (
    <>
      <HomeSection />
      <OurApproach />
      <Discover />
      <OurPatners />
      <GetInTouch />
    </>
  );
}
