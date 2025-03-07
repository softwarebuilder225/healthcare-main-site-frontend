import PrivacyPolicy from "@/components/PrivacyPolicy";

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Kitsa",
};

export default function Page() {
  return (
    <>
      <PrivacyPolicy />
    </>
  );
}
