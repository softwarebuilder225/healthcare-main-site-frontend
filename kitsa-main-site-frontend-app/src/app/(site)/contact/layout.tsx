import { generateWebPageJsonLd } from "@/utils/seo";
import ClientMainContent from "../../../components/layout/ClientMainContent";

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
