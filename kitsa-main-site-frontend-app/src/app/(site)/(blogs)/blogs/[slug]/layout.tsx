import { Metadata } from "next";
import { ReactNode } from "react";
import { blogPosts } from "../data";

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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = params;
  
  // Find the blog post by slug
  const post = blogPosts.find(post => createSlug(post.title) === slug);
  
  if (!post) {
    return {
      title: "Blog Post Not Found - Kitsa",
      description: "The requested blog post could not be found.",
      alternates: {
        canonical: `https://kitsa.com/blogs/${slug}`,
      },
    };
  }

  return {
    title: `${post.title} - Kitsa Blog`,
    description: post.summary,
    openGraph: {
      url: `https://kitsa.com/blogs/${slug}`,
      type: "article",
      title: post.title,
      description: post.summary,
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

export default function BlogPostLayout({ children }: { children: ReactNode }) {
  return children;
}