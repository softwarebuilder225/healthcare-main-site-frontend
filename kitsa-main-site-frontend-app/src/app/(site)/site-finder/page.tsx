import SiteFinder from "@/components/SiteFinder";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Clinical trials recruitment AI - Kitsa",
};

export default function Page() {
  return (
    <>
      <SiteFinder />
    </>
  );
}
