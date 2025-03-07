import Contact from "@/components/Contact";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Clinical trials recruitment AI - Kitsa",
};

export default function Page() {
  return (
    <>
      <Contact />
    </>
  );
}
