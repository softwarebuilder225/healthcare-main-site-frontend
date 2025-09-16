import { Metadata } from "next";
import { generateMetadata, generateWebPageJsonLd } from "@/utils/seo";
import ClientMainContent from "./ClientMainContent";

export const metadata: Metadata = generateMetadata({
  title: "Contact Us | Kitsa - Get in Touch for Clinical Trial Solutions",
  description: "Contact Kitsa for AI-powered clinical trial solutions. Get in touch with our team to learn how we can help with patient recruitment and site selection.",
  keywords: ["contact kitsa", "clinical trial support", "patient recruitment help", "site selection assistance", "get in touch"],
  canonical: "https://kitsa.com/contact",
});

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = generateWebPageJsonLd(
    "Contact Kitsa",
    "https://kitsa.com/contact",
    "Contact Kitsa for AI-powered clinical trial solutions and support.",
    {
      "@type": "ContactPage",
      mainEntity: {
        "@type": "Organization",
        name: "Kitsa",
        url: "https://kitsa.com",
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "Customer Service",
          url: "https://kitsa.com/contact"
        }
      }
    }
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ClientMainContent>{children}</ClientMainContent>
    </>
  );
}
