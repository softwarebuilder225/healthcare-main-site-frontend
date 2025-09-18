import { Metadata } from "next";

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  canonical?: string;
  ogImage?: string;
  ogImageAlt?: string;
  jsonLd?: object;
}

export function generateMetadata({
  title,
  description,
  keywords = [],
  canonical,
  ogImage = "https://kitsa.com/images/Logo/kitsa-logo-primary.png",
  ogImageAlt = "Kitsa - Clinical Trials Recruitment AI",
}: SEOConfig): Metadata {
  const fullTitle = title.includes("Kitsa") ? title : `${title} | Kitsa`;
  
  return {
    title: fullTitle,
    description,
    keywords,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonical || "https://kitsa.com",
      title: fullTitle,
      description,
      siteName: "Kitsa",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
      creator: "@KitsaAI",
    },
  };
}

export function generateOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kitsa",
    url: "https://kitsa.com",
    logo: "https://kitsa.com/images/Logo/kitsa-logo-primary.png",
    description: "Making clinical trials accessible to anyone, anywhere! AI-powered platform connecting patients with researchers.",
    foundingDate: "2023",
    industry: "Healthcare Technology",
    sameAs: [
      "https://www.linkedin.com/company/kitsa-ai",
      "https://twitter.com/KitsaAI"
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Service",
      url: "https://kitsa.com/contact"
    }
  };
}

export function generateWebPageJsonLd(
  name: string,
  url: string,
  description: string,
  additionalProperties: object = {}
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    url,
    description,
    isPartOf: {
      "@type": "WebSite",
      name: "Kitsa",
      url: "https://kitsa.com"
    },
    ...additionalProperties
  };
}

export function generateArticleJsonLd(
  title: string,
  description: string,
  url: string,
  image: string,
  datePublished: string,
  dateModified?: string,
  author: string = "Kitsa",
  tags: string[] = []
) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url,
    image: {
      "@type": "ImageObject",
      url: image,
      width: 1200,
      height: 630
    },
    datePublished,
    dateModified: dateModified || datePublished,
    author: {
      "@type": "Organization",
      name: author,
      url: "https://kitsa.com"
    },
    publisher: {
      "@type": "Organization",
      name: "Kitsa",
      url: "https://kitsa.com",
      logo: {
        "@type": "ImageObject",
        url: "https://kitsa.com/images/Logo/kitsa-logo-primary.png",
        width: 400,
        height: 100
      }
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url
    },
    keywords: tags.join(", "),
    articleSection: "Healthcare Technology",
    isPartOf: {
      "@type": "WebSite",
      name: "Kitsa",
      url: "https://kitsa.com"
    }
  };
}

export function generateBreadcrumbJsonLd(breadcrumbs: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((breadcrumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: breadcrumb.name,
      item: breadcrumb.url
    }))
  };
}