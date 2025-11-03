import { Metadata } from "next";
import { ReactNode } from "react";
import { sortedBlogPosts } from "../data";
import { generateArticleJsonLd } from "@/utils/seo";

// Create a slug generator function
const createSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-"); // Remove consecutive hyphens
};

interface Props {
  params: { slug: string };
  children: ReactNode;
}

// Add generateStaticParams here
export async function generateStaticParams() {
  return sortedBlogPosts.map((post) => ({
    slug: post.slug || createSlug(post.title),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = params;

  // Find the blog post by slug
  const post = sortedBlogPosts.find(post => post.slug === slug || createSlug(post.title) === slug);

  if (!post) {
    return {
      title: "Blog Post Not Found - Kitsa",
      description: "The requested blog post could not be found.",
      alternates: {
        canonical: `https://kitsa.com/blogs/${slug}`,
      },
    };
  }

  // Use custom meta title and description if available, otherwise use defaults
  const metaTitle = post.metaTitle || `${post.title} - Kitsa Blog`;
  const metaDescription = post.metaDescription || post.summary;

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      url: `https://kitsa.com/blogs/${slug}`,
      type: "article",
      title: metaTitle,
      description: metaDescription,
      images: post.image ? [
        {
          url: `https://kitsa.com${post.image}`,
          width: 1200,
          height: 630,
          alt: post.title,
        }
      ] : [],
      publishedTime: post.date,
    },
    alternates: {
      canonical: `https://kitsa.com/blogs/${slug}`,
    },
  };
}

export default function BlogPostLayout({ children, params }: { children: ReactNode; params: { slug: string } }) {
  const { slug } = params;
  const post = sortedBlogPosts.find(post => post.slug === slug || createSlug(post.title) === slug);

  if (!post) {
    return children;
  }

  const articleJsonLd = generateArticleJsonLd(
    post.title,
    post.summary,
    `https://kitsa.com/blogs/${slug}`,
    post.image ? `https://kitsa.com${post.image}` : "https://kitsa.com/images/Logo/logo-twitter-linkedIn.png",
    post.date,
    post.date, // Using same date for both published and modified
    "Kitsa",
    post.tags || []
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {children}
    </>
  );
}