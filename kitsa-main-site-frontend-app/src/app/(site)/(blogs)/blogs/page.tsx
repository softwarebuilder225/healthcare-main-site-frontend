"use client";

import React, { useState } from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { sortedBlogPosts } from "./data";

const metadata: Metadata = {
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

const BlogPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  // Get all unique tags from blog posts
  const allTags = Array.from(new Set(sortedBlogPosts.flatMap((post) => post.tags)));

  // Filter posts based on search term and selected tag
  const filteredPosts = sortedBlogPosts.filter((post) => {
    const matchesSearch =
      searchTerm === "" ||
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTag = selectedTag === "" || post.tags.includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 pb-0">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 gap-6">
            <div className="text-center">
              <h1 className="text-3xl lg:text-4xl font-bold text-website-100 dark:text-white mb-3">
                Kitsa Blogs
              </h1>
              <p className="text-base lg:text-lg text-medium text-website-400 dark:text-gray-300 max-w-2xl mx-auto">
                Stay updated with the latest insights on clinical trials, AI in
                healthcare, and how we're making medical research accessible to
                anyone.
              </p>
            </div>

            {/* Search and Filter - Keep as is */}
          </div>
        </div>
      </section>

      {/* Featured Post */}
      {filteredPosts.length > 0 && (
        <section className="relative py-8">
          <div className="container mx-auto px-4">
            <Link href={`/blogs/${filteredPosts[0].slug}`}>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  {/* Left side - Image */}
                  <div className="relative h-64 md:h-auto">
                    <Image
                      src={filteredPosts[0].image}
                      alt={filteredPosts[0].title}
                      fill
                      style={{ objectFit: "cover" }}
                      className="transition-opacity duration-300"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-brand opacity-10"></div>
                    {/* <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-brand rounded-full flex items-center justify-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 md:h-8 md:w-8 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div> */}
                  </div>

                  {/* Right side - Content */}
                  <div className="p-5 md:p-6 flex flex-col justify-center">
                    <div className="flex items-center mb-2">
                      <span className="text-xs font-medium text-website-400">
                        {filteredPosts[0].date}
                      </span>
                      {/* <span className="mx-2 text-gray-400">•</span>
                      <span className="text-xs text-gray-600 dark:text-gray-400">{filteredPosts[0].readTime}</span> */}
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-700 dark:text-white  mb-2">
                      {filteredPosts[0].title}
                    </h2>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
                      {filteredPosts[0].summary}
                    </p>
                    {/* <div className="flex items-center mb-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 mr-2"></div>
                      <div>
                        <p className="text-sm font-medium text-[#030405] dark:text-white">{filteredPosts[0].author}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{filteredPosts[0].authorRole}</p>
                      </div>
                    </div> */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {filteredPosts[0].tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-50 dark:bg-gray-700 text-[#0057c2] dark:text-blue-300 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                      {filteredPosts[0].tags.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{filteredPosts[0].tags.length - 3} more
                        </span>
                      )}
                    </div>
                    {/* Updated hover effect */}
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-[#0057c2] transition-colors duration-200">
                      Read More →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      {/* Blog Posts Grid */}
      <section className="relative py-8 mb-16">
        <div className="container mx-auto px-4">
          {filteredPosts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post, index) => {
                  return (
                    index !== 0 && (
                      <Link
                        href={`/blogs/${post.slug}`}
                        key={post.id}
                        className="block"
                      >
                        <div
                          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-transform duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer h-full flex flex-col"
                          style={{ maxHeight: "400px" }}
                        >
                          {/* Image container with fixed height but showing full image */}
                          <div className="bg-gray-100 dark:bg-gray-700 overflow-hidden">
                            <div className="relative">
                              <Image
                                src={post.image}
                                alt={post.title}
                                width={600}
                                height={400}
                                layout="responsive"
                                className="transition-opacity duration-500"
                                style={{ objectFit: "cover" }}
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                placeholder="blur"
                                blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mM8e/bsfwAIAwNBzmIMUQAAAABJRU5ErkJggg=="
                              />
                            </div>
                          </div>

                          {/* Card content with reduced height */}
                          <div className="p-4 flex-grow flex flex-col">
                            <div className="flex items-center mb-1">
                              <span className="text-xs font-medium text-website-400">
                                {post.date}
                              </span>
                              {/* <span className="mx-2 text-gray-400">•</span>
                            <span className="text-xs text-gray-600 dark:text-gray-400">{post.readTime}</span> */}
                            </div>
                            <h3 className="text-base font-bold text-gray-700 dark:text-white mb-2">
                              {post.title}
                            </h3>
                            <p className="text-sm text-medium text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
                              {post.summary}
                            </p>
                            {/* Read more link - pushed to bottom */}
                            <div className="mt-auto">
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-[#0057c2] transition-colors duration-200">
                                Read more →
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    )
                  );
                })}
              </div>

              {/* Pagination */}
              {/* <div className="flex justify-center mt-12">
                <nav className="flex items-center space-x-2">
                  <button className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-[#0057c2]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button className="px-3 py-2 rounded-md text-sm font-medium bg-brand text-white">1</button>
                  <button className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-[#0057c2]">2</button>
                  <button className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-[#0057c2]">3</button>
                  <button className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-[#0057c2]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </nav>
              </div> */}
            </>
          ) : (
            <div className="text-center py-16">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-xl font-semibold text-website-100 dark:text-white mb-2">
                No results found
              </h3>
              <p className="text-medium text-website-400 dark:text-gray-300 mb-6">
                We couldn't find any blog posts matching your search criteria.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedTag("");
                }}
                className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      {/* <section className="relative bg-gradient-to-r from-blue-600 to-indigo-700 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Stay Updated with Kitsa
            </h2>
            <p className="text-lg text-blue-100 mb-8">
              Subscribe to our newsletter to receive the latest updates on clinical trials,
              AI in healthcare, and exclusive insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <input
                type="email"
                placeholder="Enter your email address"
                className="px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-white flex-grow max-w-md"
              />
              <button className="px-6 py-3 bg-white text-[#0057c2] font-medium rounded-lg hover:bg-gray-100 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </section> */}
    </>
  );
};

export default BlogPage;
