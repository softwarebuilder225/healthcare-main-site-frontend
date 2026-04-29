"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";

type BlogPost = {
  id: string | number;
  slug: string;
  image: string;
  title: string;
  date: string;
  tags: string[];
  summary: string;
  // Add other fields if needed
};

export default function BlogClient({ posts }: { posts: BlogPost[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  const allTags = Array.from(new Set(posts.flatMap((post) => post.tags)));

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      searchTerm === "" ||
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTag = selectedTag === "" || post.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  return (
    <>
      <section className="relative bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 pb-0">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 gap-6">
            <div className="text-center">
              <h1 className="text-3xl lg:text-4xl font-bold text-kitsa-navy dark:text-white mb-3">
                Kitsa Blogs
              </h1>
              <p className="text-base lg:text-lg text-medium text-muted-foreground dark:text-border max-w-2xl mx-auto">
                Stay updated with the latest insights on clinical trials, AI in
                healthcare, and how we're making medical research accessible to
                anyone.
              </p>
            </div>

            {/* Search & Tag Filters */}
            <div className="flex flex-col md:flex-row gap-4 justify-center mt-4">
              <input
                type="text"
                placeholder="Search posts..."
                className="w-full md:w-80 px-3 py-2 border border-border dark:border-foreground/40 rounded-lg text-sm bg-card dark:bg-gray-800 text-foreground dark:text-gray-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                className="w-full md:w-56 px-3 py-2 border border-border dark:border-foreground/40 rounded-lg text-sm bg-card dark:bg-gray-800 text-foreground dark:text-gray-200"
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
              >
                <option value="">All tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
              {(searchTerm || selectedTag) && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedTag("");
                  }}
                  className="px-4 py-2 bg-brand text-white rounded-lg text-sm hover:bg-primary"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {filteredPosts.length > 0 && (
        <section className="relative py-8">
          <div className="container mx-auto px-4">
            <Link href={`/blogs/${filteredPosts[0].slug}`}>
              <div className="bg-card dark:bg-gray-800 rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="relative h-64 md:h-auto">
                    <Image
                      src={filteredPosts[0].image}
                      alt={filteredPosts[0].title}
                      fill
                      className="transition-opacity duration-300"
                      style={{ objectFit: "cover" }}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority
                      quality={85}
                    />
                    <div className="absolute inset-0 bg-brand opacity-10" />
                  </div>
                  <div className="p-5 md:p-6 flex flex-col justify-center">
                    <div className="flex items-center mb-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        {filteredPosts[0].date}
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-foreground dark:text-white mb-2">
                      {filteredPosts[0].title}
                    </h2>
                    <p className="text-sm text-foreground dark:text-border mb-3 line-clamp-2">
                      {filteredPosts[0].summary}
                    </p>
                    <div className="flex flex-wrap gap-1 mb-3 items-center">
                      {filteredPosts[0].tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-primary/5 dark:bg-gray-700 text-[#0057c2] dark:text-blue-300 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                      {filteredPosts[0].tags.length > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{filteredPosts[0].tags.length - 3} more
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-foreground dark:text-border hover:text-[#0057c2] transition-colors duration-200">
                      Read More →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      <section className="relative py-8 mb-16">
        <div className="container mx-auto px-4">
          {filteredPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {filteredPosts.map((post, index) => {
                if (index === 0) return null;
                return (
                  <Link
                    href={`/blogs/${post.slug}`}
                    key={post.id}
                    className="block"
                  >
                    <div
                      className="bg-card dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-transform duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer h-full flex flex-col"
                      style={{ maxHeight: "400px" }}
                    >
                      <div className="bg-muted dark:bg-gray-700 overflow-hidden h-32">
                        <div className="relative h-full">
                          <Image
                            src={post.image}
                            alt={post.title}
                            fill
                            className="transition-opacity duration-500"
                            style={{ objectFit: "cover" }}
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            loading={index < 4 ? "eager" : "lazy"}
                            quality={75}
                            placeholder="blur"
                            blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mM8e/bsfwAIAwNBzmIMUQAAAABJRU5ErkJggg=="
                          />
                        </div>
                      </div>
                      <div className="p-4 flex-grow flex flex-col">
                        <div className="flex items-center mb-1">
                          <span className="text-xs font-medium text-muted-foreground">
                            {post.date}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-foreground dark:text-white mb-2">
                          {post.title}
                        </h3>
                        <p className="text-sm text-foreground dark:text-border mb-3 line-clamp-2">
                          {post.summary}
                        </p>
                        <div className="mt-auto">
                          <span className="text-sm font-medium text-foreground dark:text-border hover:text-[#0057c2] transition-colors duration-200">
                            Read more →
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 mx-auto text-border dark:text-muted-foreground mb-4"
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
              <h3 className="text-xl font-semibold text-kitsa-navy dark:text-white mb-2">
                No results found
              </h3>
              <p className="text-muted-foreground dark:text-border mb-6">
                We couldn't find any blog posts matching your search criteria.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedTag("");
                }}
                className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-primary transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}