import TermsAndConditions from "@/components/TermsConditions";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions - Kitsa",
};

export default function Page() {
  return (
    <>
      <TermsAndConditions />
    </>
  );
}
