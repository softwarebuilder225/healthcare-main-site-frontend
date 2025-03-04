import PreScreening from "@/components/Solutions/PreScreening";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Clinical trials recruitment AI - Kitsa",
  icons: {
    icon: "/favicon.png", // This replaces favicon.ico with favicon.png
  },
};

export default function Page() {
  return (
    <>
      <PreScreening />
    </>
  );
}
