import TermsAndConditions from "@/components/TermsConditions";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions - Kitsa",
  icons: {
    icon: "/favicon.png", // This replaces favicon.ico with favicon.png
  },
};

export default function Page() {
  return (
    <>
      <TermsAndConditions />
    </>
  );
}
