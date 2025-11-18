import { Metadata } from "next";
import { sortedBlogPosts } from "./data";
import BlogClient from "./BlogClient";

export const metadata: Metadata = {
  title: "Kitsa Blog",
  description:
    "Stay updated with the latest insights on clinical trials and AI in healthcare",
  keywords: [
    "Clinical Trials",
    "Healthcare",
    "AI",
    "Machine Learning",
    "Patient Recruitment",
    "Medical Research",
    "Healthcare Innovation",
    "Artificial Intelligence",
    "LLM",
    "Clinical Research",
  ],
  openGraph: {
    url: "https://kitsa.com/blogs",
    type: "website",
    title: "Kitsa Blog",
    description:
      "Stay updated with the latest insights on clinical trials and AI in healthcare",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/blogs",
  },
};

// Server component (no hooks)
export default function BlogPage() {
  // Coerce optional slug to a guaranteed string to satisfy BlogClient's BlogPost type
  const posts = sortedBlogPosts.map(p => ({ ...p, slug: p.slug ?? "" }));
  return <BlogClient posts={posts} />;
}
