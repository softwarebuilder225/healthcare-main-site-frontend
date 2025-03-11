import HomeSection from "@/pages/Home/Landing";
import OurApproach from "@/pages/Home/OurApproach";
import GetInTouch from "@/pages/Home/GetInTouch";
import Discover from "@/pages/Home/Discover";
import OurTechnology from "./OurTechnology";
import NewBenchmark from "./NewBenchmark";
import OurPatners from "@/pages/Home/OurPartners";

export default function Home() {
  return (
    <>
      <HomeSection />
      <OurApproach />
      <Discover />
      <OurTechnology />
      <NewBenchmark />
      <OurPatners />
      <GetInTouch />
    </>
  );
}
