import React from "react";
import HomeSection from "@/components/Home/Landing";
import Features from "@/components/Home/Features";
import GetInTouch from "@/components/Home/GetInTouch";
import Gallery from "@/components/Home/Gallery";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Clinical trials recruitment AI - Kitsa",
  icons: {
    icon: "/favicon.png", // This replaces favicon.ico with favicon.png
  }
};

export default function Home() {
  return (
    <main>
      <HomeSection />
      <Features />
      <Gallery />
      <GetInTouch />
    </main>
  );
}
