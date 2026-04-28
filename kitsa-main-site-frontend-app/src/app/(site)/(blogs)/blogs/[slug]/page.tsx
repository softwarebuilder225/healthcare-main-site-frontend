import Image from "next/image";
import Link from "next/link";
import { BlogPost, sortedBlogPosts } from "../data";

// Utility kept (can stay server-side)
const createSlug = (title: string): string =>
  title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

// Bold & link parsing helpers can remain (pure functions)
const parseTextWithBoldAndLinks = (text: string): JSX.Element => {
  // First, handle markdown links [text](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: (string | { type: 'link', text: string, url: string })[] = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    // Add text before the link
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    // Add the link
    parts.push({
      type: 'link',
      text: match[1],
      url: match[2]
    });

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  // If no links found, just parse bold
  if (parts.length === 0) {
    return parseTextWithBold(text);
  }

  // Now process each part for bold text and render
  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === 'string') {
          // Parse bold in this text segment
          return <span key={index}>{parseTextWithBold(part)}</span>;
        } else if (part.type === 'link') {
          // Check if it's an internal or external link
          const isExternal = part.url.startsWith('http');

          if (isExternal) {
            return (
              <a
                key={index}
                href={part.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0057c2] hover:underline font-medium"
              >
                {parseTextWithBold(part.text)}
              </a>
            );
          } else {
            return (
              <Link
                key={index}
                href={part.url}
                className="text-[#0057c2] hover:underline font-medium"
              >
                {parseTextWithBold(part.text)}
              </Link>
            );
          }
        }
        return null;
      })}
    </>
  );
};

// Helper function to parse text and convert **text** to bold
const parseTextWithBold = (text: string): JSX.Element => {
  const parts = text.split(/(\*\*.*?\*\*)/);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          // Remove the ** markers and make bold
          const boldText = part.slice(2, -2);
          return (
            <strong key={index} className="font-bold">
              {boldText}
            </strong>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
};

// Helper component to render different paragraph types
const ParagraphContent = ({ content }: { content: any }) => {
  if (typeof content === "string") {
    return (
      <p className="mb-4 text-foreground">
        {parseTextWithBoldAndLinks(content)}
      </p>
    );
  }

  // IMPORTANT: Handle single image object BEFORE checking for array
  if (content && typeof content === "object" && !Array.isArray(content)) {
    // Handle single image object
    if (content.type === "image") {
      const isAuto = content.size === "auto";
      return isAuto ? (
        <div className="my-6 w-full rounded-lg overflow-hidden">
          <Image
            src={content.path || content.src}
            alt={content.alt || "Blog image"}
            width={0}
            height={0}
            sizes="100vw"
            style={{ width: "100%", height: "auto" }}
            className="transition-opacity duration-300"
          />
        </div>
      ) : (
        <div className="my-6 relative h-64 md:h-96 rounded-lg overflow-hidden">
          <Image
            src={content.path || content.src}
            alt={content.alt || "Blog image"}
            fill
            style={{ objectFit: "cover" }}
            className="transition-opacity duration-300"
            sizes="(max-width: 768px) 100vw, 800px"
          />
        </div>
      );
    }

    // Handle single text object
    if (content.type === "text") {
      return (
        <p className="mb-6 text-foreground">
          {content.key && (
            <strong className="font-bold text-foreground">
              {parseTextWithBoldAndLinks(content.key)}:{" "}
            </strong>
          )}
          {parseTextWithBoldAndLinks(content.value)}
        </p>
      );
    }

    // Handle subParagraph
    if (content.type === "subParagraph") {
      return <SubParagraphContent subParagraph={content} />;
    }
  }

  if (Array.isArray(content)) {
    // If content has text type items grouped together
    if (
      content.every((item) => typeof item === "object" && item.type === "text")
    ) {
      return (
        <div className="mb-6">
          {content.map((item, index) => (
            <p key={index} className="mb-4 text-foreground">
              {item.key && (
                <strong className="font-bold text-foreground">
                  {parseTextWithBoldAndLinks(item.key)}:{" "}
                </strong>
              )}
              {parseTextWithBoldAndLinks(item.value)}
            </p>
          ))}
        </div>
      );
    }

    // If content has list items
    if (content.some((item) => item.type === "item")) {
      return (
        <ul className="list-disc pl-6 mb-4">
          {content.map((item, index) => {
            if (item.type === "item") {
              return (
                <li key={index} className="mb-2 text-foreground">
                  {item.key ? (
                    <span>
                      <span className="font-semibold text-foreground">
                        {parseTextWithBoldAndLinks(item.key)}:{" "}
                      </span>
                      {parseTextWithBoldAndLinks(item.value)}
                    </span>
                  ) : (
                    <span>{parseTextWithBoldAndLinks(item.value)}</span>
                  )}
                </li>
              );
            }
            return null;
          })}
        </ul>
      );
    }

    // Handle other array content including images
    return (
      <>
        {content.map((item, index) => {
          if (typeof item === "string") {
            return (
              <p key={index} className="mb-4 text-foreground">
                {parseTextWithBoldAndLinks(item)}
              </p>
            );
          }

          if (item.type === "text") {
            return (
              <p key={index} className="mb-6 text-foreground">
                {item.key && (
                  <strong className="font-bold text-foreground">
                    {parseTextWithBoldAndLinks(item.key)}:{" "}
                  </strong>
                )}
                {parseTextWithBoldAndLinks(item.value)}
              </p>
            );
          }

          // IMAGE HANDLING in arrays
          if (item.type === "image") {
            const isAuto = item.size === "auto";
            return isAuto ? (
              <div key={index} className="my-6 w-full rounded-lg overflow-hidden">
                <Image
                  src={item.path || item.src}
                  alt={item.alt || "Blog image"}
                  width={0}
                  height={0}
                  sizes="100vw"
                  style={{ width: "100%", height: "auto" }}
                  className="transition-opacity duration-300"
                />
              </div>
            ) : (
              <div
                key={index}
                className="my-6 relative h-64 md:h-96 rounded-lg overflow-hidden"
              >
                <Image
                  src={item.path || item.src}
                  alt={item.alt || "Blog image"}
                  fill
                  style={{ objectFit: "cover" }}
                  className="transition-opacity duration-300"
                  sizes="(max-width: 768px) 100vw, 800px"
                />
              </div>
            );
          }

          return null;
        })}
      </>
    );
  }

  return null;
};

// Helper component to render subparagraphs
const SubParagraphContent = ({ subParagraph }: { subParagraph: any }) => {
  return (
    <div className="mb-6">
      {subParagraph.title && (
        <h3 className="text-xl font-bold text-foreground dark:text-white mb-3">
          {parseTextWithBold(subParagraph.title)}
        </h3>
      )}
      {subParagraph.subParagraphs &&
        subParagraph.subParagraphs.map((content: any, index: number) => (
          <ParagraphContent key={index} content={content} />
        ))}
    </div>
  );
};

// Helper function to parse markdown table to HTML table
const parseMarkdownTable = (tableData: string[]): { headers: string[], rows: string[][] } => {
  const headers = tableData[0]
    .split('|')
    .map(header => header.trim())
    .filter(header => header.length > 0);

  const rows = tableData.slice(1).map(row =>
    row.split('|')
      .map(cell => cell.trim())
      .filter(cell => cell.length > 0)
  );

  return { headers, rows };
};

// TableContent component
const TableContent = ({ tableSection }: { tableSection: any }) => {
  const { headers, rows } = parseMarkdownTable(tableSection.paragraphs);

  return (
    <div className="mb-8">
      {tableSection.title && (
        <h3 className="text-xl font-bold text-foreground dark:text-white mb-4">
          {parseTextWithBold(tableSection.title)}
        </h3>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-card dark:bg-gray-800 border border-border dark:border-gray-700 rounded-lg overflow-hidden shadow-sm">
          <thead className="bg-muted dark:bg-gray-900">
            <tr>
              {headers.map((header, index) => (
                <th
                  key={index}
                  className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-border uppercase tracking-wider border-b border-border dark:border-gray-700"
                >
                  {parseTextWithBold(header)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border dark:divide-gray-700">
            {rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className={`bg-card dark:bg-gray-800 hover:bg-muted dark:hover:bg-gray-700 transition-colors duration-200`}
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-6 py-4 text-sm text-muted-foreground dark:text-border"
                  >
                    {parseTextWithBold(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Helper function to parse markdown links
const parseMarkdownLink = (text: string): JSX.Element => {
  // Match markdown link format [text](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    // Add text before the link
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    // Add the link
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#0057c2] hover:text-primary hover:underline transition-colors duration-200"
      >
        {match[1]}
      </a>
    );

    lastIndex = linkRegex.lastIndex;
  }

  // Add remaining text after the last link
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
};

// ReferencesContent component
const ReferencesContent = ({ referencesSection }: { referencesSection: any }) => {
  // Function to detect and convert URLs to links
  const renderTextWithLinks = (text: string): JSX.Element => {
    // First try markdown links
    const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const hasMarkdownLinks = markdownLinkRegex.test(text);

    if (hasMarkdownLinks) {
      return parseMarkdownLink(text);
    }

    // Otherwise, detect plain URLs
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);

    return (
      <>
        {parts.map((part, index) => {
          if (part.match(urlRegex)) {
            return (
              <a
                key={index}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0057c2] hover:text-primary hover:underline transition-colors duration-200 break-all"
              >
                {part}
              </a>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </>
    );
  };

  return (
    <div className="mb-8">
      {referencesSection.title && (
        <h3 className="text-xl font-bold text-foreground dark:text-white mb-4">
          {parseTextWithBold(referencesSection.title)}
        </h3>
      )}

      {referencesSection.paragraphs.map((paragraph: any, pIndex: number) => {
        if (Array.isArray(paragraph)) {
          return (
            <ol key={pIndex} className="list-decimal pl-6 mb-4 space-y-2">
              {paragraph.map((item: any, itemIndex: number) => {
                if (item.type === "item") {
                  return (
                    <li key={itemIndex} className="text-foreground dark:text-border">
                      {renderTextWithLinks(item.value)}
                    </li>
                  );
                }
                return null;
              })}
            </ol>
          );
        }
        return null;
      })}
    </div>
  );
};

// NEW: Synchronous post resolution
interface PageProps {
  params: { slug: string };
}

// Pre-generate static params for all posts
export function generateStaticParams() {
  return sortedBlogPosts.map(p => ({ slug: p.slug || createSlug(p.title) }));
}

// (Optional) generateMetadata for better SEO & image preload
export function generateMetadata({ params }: PageProps) {
  const post =
    sortedBlogPosts.find(p => p.slug === params.slug) ||
    sortedBlogPosts.find(p => createSlug(p.title) === params.slug);
  if (!post) return {};
  return {
    title: post.title + " | Kitsa",
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      images: [{ url: post.image }],
    },
  };
}

export default function BlogDetailPage({ params }: PageProps) {
  const slug = params.slug;
  const post =
    sortedBlogPosts.find(p => p.slug === slug) ||
    sortedBlogPosts.find(p => createSlug(p.title) === slug);

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Post not found</h1>
          <p className="mb-6">The blog post you're looking for could not be found.</p>
          <Link href="/blogs" className="text-[#0057c2] hover:underline">
            Return to Blog
          </Link>
        </div>
      </div>
    );
  }

  // Find related posts server-side (fast + static)
  const relatedPosts: BlogPost[] = sortedBlogPosts
    .filter(p => p.id !== post.id && p.tags.some(t => post.tags.includes(t)))
    .slice(0, 3);

  return (
    <>
      <section className="relative bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center mb-4">
              <Link href="/blogs" className="text-muted-foreground hover:underline flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Blogs
              </Link>
            </div>
            <div className="flex items-center mb-4">
              <span className="text-sm font-medium text-muted-foreground">{post.date}</span>
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-kitsa-navy dark:text-white mb-6">
              {post.title}
            </h1>
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag, i) => (
                <span key={i} className="px-3 py-1 bg-primary/5 dark:bg-gray-700 text-muted-foreground dark:text-blue-300 text-sm rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative -mt-8 p-0">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative h-64 md:h-96 rounded-xl overflow-hidden shadow-lg">
              <Image
                src={post.image}
                alt={post.title}
                fill
                style={{ objectFit: "cover" }}
                className="transition-opacity duration-300"
                sizes="(max-width: 768px) 100vw, 800px"
                priority
                quality={90}
              />
              <div className="absolute inset-0 bg-brand opacity-10"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="relative py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="prose prose-lg max-w-none dark:prose-invert">
              {/* Render content based on the actual data structure */}
              {post.contents &&
                post.contents.map((contentSection, index) => {
                  if (contentSection.type === "paragraph") {
                    return (
                      <div key={index} className="mb-10">
                        {contentSection.title && (
                          <h2 className="text-2xl font-bold text-foreground dark:text-white mb-4">
                            {parseTextWithBold(contentSection.title)}
                          </h2>
                        )}

                        {contentSection.paragraphs.map(
                          (paragraph: any, pIndex: number) => {
                            if (typeof paragraph === "string") {
                              return (
                                <p
                                  key={pIndex}
                                  className="mb-4 text-foreground dark:text-border"
                                >
                                  {parseTextWithBoldAndLinks(paragraph)}
                                </p>
                              );
                            }

                            if (paragraph.type === "subParagraph") {
                              return (
                                <SubParagraphContent
                                  key={pIndex}
                                  subParagraph={paragraph}
                                />
                              );
                            }

                            return (
                              <ParagraphContent
                                key={pIndex}
                                content={paragraph}
                              />
                            );
                          }
                        )}
                      </div>
                    );
                  }

                  // Add this condition for table type
                  if (contentSection.type === "table") {
                    return (
                      <TableContent
                        key={index}
                        tableSection={contentSection}
                      />
                    );
                  }

                  // Add this condition for references type
                  if (contentSection.type === "references") {
                    return (
                      <ReferencesContent
                        key={index}
                        referencesSection={contentSection}
                      />
                    );
                  }

                  // Add this: support top-level subParagraph sections
                  if (contentSection.type === "subParagraph") {
                    return (
                      <div key={index} className="mb-10">
                        <SubParagraphContent subParagraph={contentSection} />
                      </div>
                    );
                  }

                  // Optional: support highlightedParagraph sections used in the last blog
                  if (contentSection.type === "highlightedParagraph") {
                    return (
                      <div
                        key={index}
                        className="mb-10 rounded-md border-l-4 border-primary bg-primary/5 dark:bg-gray-900 p-4"
                      >
                        {contentSection.title && (
                          <h2 className="text-2xl font-bold text-foreground dark:text-white mb-4">
                            {parseTextWithBold(contentSection.title)}
                          </h2>
                        )}
                        {contentSection.paragraphs?.map((paragraph: any, pIndex: number) => {
                          if (typeof paragraph === "string") {
                            return (
                              <p
                                key={pIndex}
                                className="mb-4 text-foreground dark:text-border"
                              >
                                {parseTextWithBoldAndLinks(paragraph)}
                              </p>
                            );
                          }
                          return <ParagraphContent key={pIndex} content={paragraph} />;
                        })}
                      </div>
                    );
                  }

                  return null;
                })}
            </div>

            {/* <div className="border-t border-border dark:border-gray-700 my-12 pt-8">
              <h3 className="text-xl font-bold text-foreground dark:text-white mb-4">Share this article</h3>
              <div className="flex space-x-4">
                <button className="p-2 bg-primary/10 dark:bg-gray-700 rounded-full text-primary dark:text-blue-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                </button>
                <button className="p-2 bg-primary/10 dark:bg-gray-700 rounded-full text-primary dark:text-blue-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </button>
                <button className="p-2 bg-primary/10 dark:bg-gray-700 rounded-full text-primary dark:text-blue-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </button>
              </div>
            </div> */}
          </div>
        </div>
      </section>

      {/* Author Bio */}
      {/* <section className="relative py-8 bg-background dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 p-6 bg-card dark:bg-gray-700 rounded-xl shadow-sm">
              <div className="w-24 h-24 rounded-full bg-muted mr-4"></div>
              <div>
                <h3 className="text-xl font-bold text-foreground dark:text-white mb-2">{post.author}</h3>
                <p className="text-sm text-muted-foreground dark:text-border mb-4">{post.authorRole || 'Contributor'}</p>
                <p className="text-medium dark:text-border mb-4">
                  A healthcare professional passionate about leveraging technology to improve clinical research
                  and patient outcomes. With extensive experience in both clinical practice and research,
                  they bring a unique perspective to the evolving landscape of AI-powered healthcare solutions.
                </p>
                <div className="flex space-x-4">
                  <a href="#" className="text-[#0057c2] hover:underline">LinkedIn</a>
                  <a href="#" className="text-[#0057c2] hover:underline">Twitter</a>
                  <a href="#" className="text-[#0057c2] hover:underline">Website</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section> */}

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="relative py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl font-bold text-kitsa-navy dark:text-white mb-8 text-center">
                Related Articles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.map(rp => (
                  <Link key={rp.id} href={`/blogs/${rp.slug || createSlug(rp.title)}`}>
                    <div className="bg-card dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-transform duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer">
                      <div className="bg-muted dark:bg-gray-700 overflow-hidden">
                        <div className="relative h-48">
                          <Image
                            src={rp.image}
                            alt={rp.title}
                            fill
                            style={{ objectFit: "cover" }}
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            loading="lazy"
                            quality={75}
                          />
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="text-lg font-bold text-foreground dark:text-white mb-2 line-clamp-2">
                          {rp.title}
                        </h3>
                        <p className="text-medium text-foreground dark:text-border mb-4 text-sm line-clamp-2">
                          {rp.summary}
                        </p>
                        <span className="text-foreground font-medium text-sm hover:text-[#0057c2] transition-colors duration-200">
                          Read More →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}