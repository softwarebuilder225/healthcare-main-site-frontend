import React, { useState, memo } from "react";
import { Message } from "@/types/protocol-agent";
import { UserAvatar } from "../../Avatar";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { DotEllipsis } from "./DotEllipsis";
import { remark } from "remark";
import remarkHtml from "remark-html";

interface MessageItemProps {
  message: Message;
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
  compact?: boolean;
  onFollowUpClick?: (question: string) => void;
}

function MessageItem({
  message,
  isAuthenticated = false,
  user,
  compact = false,
  onFollowUpClick,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false);

  const convertMarkdownToHtml = async (markdown: string): Promise<string> => {
    try {
      const result = await remark()
        .use(remarkGfm)
        .use(remarkHtml, { sanitize: false })
        .process(markdown);
      return String(result);
    } catch (e) {
      console.error("Markdown to HTML conversion failed", e);
      // If conversion fails, return the markdown wrapped in a pre tag
      // so TiptapEditor can still paste it as plain text
      return `<pre>${markdown}</pre>`;
    }
  };

  const handleCopy = async (text: string) => {
    try {
      const markdownText = String(text ?? "");

      // Convert markdown to HTML
      const htmlContent = await convertMarkdownToHtml(markdownText);

      if (
        navigator.clipboard &&
        window.isSecureContext &&
        navigator.clipboard.write
      ) {
        try {
          // Use Clipboard API to write both HTML and plain text
          // Create HTML content with proper formatting for clipboard
          const htmlBlob = new Blob([htmlContent], { type: "text/html" });
          const textBlob = new Blob([markdownText], { type: "text/plain" });

          const clipboardItem = new ClipboardItem({
            "text/html": htmlBlob,
            "text/plain": textBlob,
          });
          await navigator.clipboard.write([clipboardItem]);
        } catch (clipboardError) {
          // If ClipboardItem fails, try the fallback method
          throw clipboardError;
        }
      } else {
        // Fallback: create a temporary element with HTML content and copy it
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = htmlContent;
        tempDiv.style.position = "fixed";
        tempDiv.style.left = "-9999px";
        document.body.appendChild(tempDiv);

        const range = document.createRange();
        range.selectNodeContents(tempDiv);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
          document.execCommand("copy");
          selection.removeAllRanges();
        }

        document.body.removeChild(tempDiv);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      console.error("Copy failed", e);
      // Fallback to plain text copy
      try {
        const toCopy = String(text ?? "");
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(toCopy);
        } else {
          const textarea = document.createElement("textarea");
          textarea.value = toCopy;
          textarea.style.position = "fixed";
          textarea.style.left = "-9999px";
          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();
          document.execCommand("copy");
          document.body.removeChild(textarea);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch (fallbackError) {
        console.error("Fallback copy failed", fallbackError);
      }
    }
  };

  const formatTimestamp = (date: Date) => {
    if (!(date instanceof Date) || isNaN(date.getTime())) return "";
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    const monthShort = date.toLocaleString("en-US", { month: "short" });
    const day = date.getDate();
    return `${hour12}:${minutes} ${ampm} | ${monthShort} ${day}`;
  };

  const metadata:
    | {
      references_list?: string[];
      follow_up_questions?: string[];
      progress_updates?: string[];
    }
    | undefined = (message as any)?.metadata;

  const hasRefs = Boolean(metadata?.references_list?.length);
  const hasFUs = Boolean(metadata?.follow_up_questions?.length);
  const hasProgress = Boolean(metadata?.progress_updates?.length);

  const timestampText = formatTimestamp(new Date(message.created_at as any));

  // Waiting states (Analyzing..., Initializing..., case/ellipsis tolerant)
  const rawContent =
    typeof message.content === "string" ? message.content.trim() : "";
  const lc = rawContent.toLowerCase();
  const isWaiting =
    message.role === "agent" &&
    (lc === "analyzing" ||
      lc === "analyzing..." ||
      lc === "initializing" ||
      lc === "initializing...");
  const waitingLabel = lc.startsWith("initializ")
    ? "Initializing"
    : "Analyzing";

  if (compact) {
    return (
      <div
        className={`flex items-start gap-2 mb-3 ${message.role === "user" ? "justify-end" : "justify-start"
          }`}
      >
        {message.role !== "user" && (
          <div className="w-6 h-6 mt-1 rounded flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            <img
              src="/images/Logo/logo-small.png"
              alt="Agent"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="flex-1 max-w-[85%] min-w-0">
          <div
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"
              }`}
          >
            <div
              className={`px-3 py-2 rounded-lg text-sm max-w-full min-w-0 overflow-hidden ${message.role === "user"
                ? "bg-primary text-white rounded-br-sm"
                : "bg-muted text-foreground rounded-bl-sm"
                } ${message.role !== "user" ? "relative group" : ""}`}
            >
              {/* Copy button for agent messages (top-right) */}
              {message.role !== "user" && !isWaiting && (
                <button
                  type="button"
                  onClick={() => handleCopy(message.content as string)}
                  className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-muted text-muted-foreground opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  aria-label={copied ? "Copied" : "Copy message"}
                  title={copied ? "Copied!" : "Copy"}
                >
                  {copied ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  )}
                </button>
              )}
              <div className="leading-relaxed break-words overflow-wrap-anywhere">
                {message.role === "user" ? (
                  <span className="break-words overflow-wrap-anywhere">{message.content}</span>
                ) : isWaiting ? (
                  <span className="italic text-muted-foreground inline-flex items-center gap-1 align-middle leading-none">
                    <span className="align-middle">{waitingLabel}</span>
                    <DotEllipsis className="relative top-[1px]" />
                  </span>
                ) : (
                  <>
                    <div className="markdown-content break-words overflow-wrap-anywhere">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                        components={{
                          // Headings
                          h1: ({ node, ...props }) => (
                            <h1
                              {...props}
                              className="text-xl font-bold mt-6 mb-3 first:mt-0 text-foreground"
                            />
                          ),
                          h2: ({ node, ...props }) => (
                            <h2
                              {...props}
                              className="text-lg font-bold mt-6 mb-3 first:mt-0 text-foreground"
                            />
                          ),
                          h3: ({ node, ...props }) => {
                            const text =
                              typeof props.children === "string"
                                ? props.children
                                : Array.isArray(props.children)
                                  ? props.children.join("")
                                  : "";
                            // Some h3 headings have background highlight (like "Transparency Requirements")
                            const hasHighlight =
                              text.includes("Requirements") ||
                              text.includes("Expectations") ||
                              text.includes("Principles");
                            return (
                              <h3
                                {...props}
                                className={`text-base font-semibold mt-5 mb-2 first:mt-0 text-foreground ${hasHighlight
                                  ? "bg-muted px-2 py-1 rounded inline-block"
                                  : ""
                                  }`}
                              />
                            );
                          },
                          h4: ({ node, ...props }) => (
                            <h4
                              {...props}
                              className="text-sm font-semibold mt-4 mb-2 first:mt-0 text-foreground"
                            />
                          ),
                          h5: ({ node, ...props }) => (
                            <h5
                              {...props}
                              className="text-sm font-semibold mt-3 mb-2 first:mt-0 text-foreground"
                            />
                          ),
                          h6: ({ node, ...props }) => (
                            <h6
                              {...props}
                              className="text-xs font-semibold mt-3 mb-2 first:mt-0 text-foreground"
                            />
                          ),
                          // Paragraphs
                          p: ({ node, ...props }) => (
                            <p
                              {...props}
                              className="mb-3 leading-relaxed text-foreground last:mb-0"
                            />
                          ),
                          // Lists
                          ul: ({ node, ...props }) => (
                            <ul
                              {...props}
                              className="my-3 ml-6 list-disc space-y-1.5 text-foreground"
                            />
                          ),
                          ol: ({ node, ...props }) => (
                            <ol
                              {...props}
                              className="my-3 ml-6 list-decimal space-y-1.5 text-foreground"
                            />
                          ),
                          li: ({ node, ...props }) => (
                            <li {...props} className="leading-relaxed pl-1" />
                          ),
                          // Task lists (checkboxes)
                          input: ({ node, ...props }) => {
                            if (props.type === "checkbox") {
                              return (
                                <input
                                  {...props}
                                  className="mr-2 accent-blue-600"
                                  disabled
                                  readOnly
                                />
                              );
                            }
                            return <input {...props} />;
                          },
                          // Links
                          a: ({ node, ...props }) => (
                            <a
                              {...props}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline hover:text-kitsa-navy"
                            >
                              {props.children}
                            </a>
                          ),
                          // Tables
                          table: ({ node, ...props }) => (
                            <div className="my-4 overflow-x-auto max-w-full">
                              <table
                                {...props}
                                className="min-w-full border-collapse border border-border"
                                style={{ tableLayout: "auto" }}
                              />
                            </div>
                          ),
                          thead: ({ node, ...props }) => (
                            <thead {...props} className="bg-background" />
                          ),
                          tbody: ({ node, ...props }) => <tbody {...props} />,
                          tr: ({ node, ...props }) => (
                            <tr
                              {...props}
                              className="border-b border-border"
                            />
                          ),
                          th: ({ node, ...props }) => (
                            <th
                              {...props}
                              className="border border-border px-4 py-2 text-left font-semibold text-foreground bg-background"
                            />
                          ),
                          td: ({ node, ...props }) => (
                            <td
                              {...props}
                              className="border border-border px-4 py-2 text-foreground"
                            />
                          ),
                          // Blockquotes
                          blockquote: ({ node, ...props }) => (
                            <blockquote
                              {...props}
                              className="border-l-4 border-border pl-4 my-4 italic text-foreground"
                            />
                          ),
                          // Code
                          code: ({
                            node,
                            className,
                            children,
                            ...props
                          }: any) => {
                            const match = /language-(\w+)/.exec(
                              className || ""
                            );
                            const isInline = !match;

                            if (isInline) {
                              return (
                                <code
                                  {...props}
                                  className="bg-[#1F2937] text-[#F9FAFB] px-1.5 py-0.5 rounded text-sm font-mono"
                                >
                                  {children}
                                </code>
                              );
                            }

                            // rehype-highlight adds 'hljs' class and language class
                            return (
                              <code
                                {...props}
                                className={`${className || ""
                                  } block bg-[#1F2937] text-[#F9FAFB] p-3 rounded my-3 overflow-x-auto text-sm font-mono max-w-full break-words`}
                                style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                              >
                                {children}
                              </code>
                            );
                          },
                          pre: ({ node, children, ...props }: any) => {
                            // rehype-highlight wraps code in pre, so we need to handle it properly
                            const hasHighlightedCode =
                              node?.children?.[0]?.properties?.className?.some(
                                (cls: string) =>
                                  typeof cls === "string" &&
                                  (cls.includes("hljs") ||
                                    cls.includes("language-"))
                              );

                            if (hasHighlightedCode) {
                              return (
                                <pre
                                  {...props}
                                  className="bg-[#1F2937] text-[#F9FAFB] rounded my-3 overflow-x-auto p-0"
                                >
                                  {children}
                                </pre>
                              );
                            }
                            return (
                              <pre
                                {...props}
                                className="bg-[#1F2937] text-[#F9FAFB] p-3 rounded my-3 overflow-x-auto"
                              >
                                {children}
                              </pre>
                            );
                          },
                          // Horizontal rule
                          hr: ({ node, ...props }) => (
                            <hr
                              {...props}
                              className="my-6 border-t border-border"
                            />
                          ),
                          // Strong/Bold
                          strong: ({ node, ...props }) => (
                            <strong
                              {...props}
                              className="font-semibold text-foreground"
                            />
                          ),
                          // Emphasis/Italic
                          em: ({ node, ...props }) => (
                            <em {...props} className="italic" />
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                    {hasRefs && (
                      <div className="lg:flex-1 text-xs mt-4">
                        <div className="text-xs font-medium text-foreground mb-1">
                          References
                        </div>
                        <ul className="list-disc list-inside space-y-2 text-xs text-foreground">
                          {metadata!.references_list!.map((ref, idx) => (
                            <li key={idx} className="leading-snug">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  p: ({ children }) => (
                                    <span className="m-0 inline">
                                      {children}
                                    </span>
                                  ),
                                  a: ({ node, ...props }) => (
                                    <a
                                      {...props}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-primary underline hover:text-kitsa-navy"
                                    >
                                      {props.children}
                                    </a>
                                  ),
                                }}
                              >
                                {ref}
                              </ReactMarkdown>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* Bottom copy button (end of response) */}
                    {!isWaiting && message.role !== "user" && (
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopy(message.content as string)}
                          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                          aria-label={copied ? "Copied" : "Copy message"}
                          title={copied ? "Copied!" : "Copy"}
                        >
                          {copied ? (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          ) : (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <rect x="9" y="9" width="13" height="13" rx="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                          )}
                          <span>{copied ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {message.role !== "user" && isWaiting && hasProgress && (
            <div
              className={`px-3 py-2 mt-1 rounded-lg text-sm max-w-full bg-muted text-foreground rounded-bl-sm`}
            >
              <div className="mt-2 text-[11px] text-muted-foreground space-y-1">
                {metadata!.progress_updates!.map((p, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="mt-1 inline-block w-1.5 h-1.5 rounded-full bg-gray-400" />
                    <span className="whitespace-pre-wrap">{p}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {hasFUs && (
            <div className="lg:flex-1 text-xs mt-4">
              <div className="text-xs font-medium text-foreground mb-1">
                Follow-up questions
              </div>
              <div className="flex flex-wrap gap-2">
                {metadata!.follow_up_questions!.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onFollowUpClick?.(q)}
                    className={`text-xs text-start px-2 py-1 rounded border ${message.role === "user"
                      ? "border-white/60 bg-blue-400/30 hover:bg-blue-400/40 text-white"
                      : "border-border bg-primary/5 hover:bg-primary/10 text-primary"
                      } transition-colors`}
                    title={q}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {timestampText && (
            <div
              className={`text-xs text-muted-foreground mt-1 ${message.role === "user" ? "text-right" : "text-left"
                }`}
            >
              {timestampText}
            </div>
          )}
        </div>
        {message.role === "user" && (
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            <UserAvatar isAuthenticated={isAuthenticated} user={user} />
          </div>
        )}
      </div>
    );
  }

  // Full version
  return (
    <div
      className={`flex items-start gap-3 mb-6 ${message.role === "user" ? "justify-end" : "justify-start"
        }`}
    >
      {message.role !== "user" && (
        <div className="w-8 h-8 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-sm font-medium">
          A
        </div>
      )}
      <div className="flex-1 max-w-[80%] min-w-0">
        <div
          className={`flex ${message.role === "user" ? "justify-end" : "justify-start"
            }`}
        >
          <div
            className={`px-3 py-2 max-w-full min-w-0 w-fit rounded-2xl shadow-none border-none overflow-hidden ${message.role === "user"
              ? "bg-primary text-white rounded-br-sm"
              : "bg-muted text-foreground rounded-bl-sm"
              } ${message.role !== "user" ? "relative group" : ""}`}
          >
            {/* Copy button for agent messages (top-right) */}
            {message.role !== "user" && !isWaiting && (
              <button
                type="button"
                onClick={() => handleCopy(message.content as string)}
                className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-muted text-muted-foreground opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                aria-label={copied ? "Copied" : "Copy message"}
                title={copied ? "Copied!" : "Copy"}
              >
                {copied ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                ) : (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </button>
            )}
            <div className="leading-relaxed text-sm break-words overflow-wrap-anywhere">
              <div className={message.role === "user" ? "" : "mb-2"}>
                {message.role === "user" ? (
                  <span className="break-words overflow-wrap-anywhere">{message.content}</span>
                ) : isWaiting ? (
                  <span className="italic text-muted-foreground inline-flex items-center gap-1 align-middle leading-none">
                    <span className="align-middle">{waitingLabel}</span>
                    <DotEllipsis className="relative top-[1px]" />
                  </span>
                ) : (
                  <>
                    <div className="markdown-content break-words overflow-wrap-anywhere">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                        components={{
                          // Headings
                          h1: ({ node, ...props }) => (
                            <h1
                              {...props}
                              className="text-xl font-bold mt-6 mb-3 first:mt-0 text-foreground"
                            />
                          ),
                          h2: ({ node, ...props }) => (
                            <h2
                              {...props}
                              className="text-lg font-bold mt-6 mb-3 first:mt-0 text-foreground"
                            />
                          ),
                          h3: ({ node, ...props }) => {
                            const text =
                              typeof props.children === "string"
                                ? props.children
                                : Array.isArray(props.children)
                                  ? props.children.join("")
                                  : "";
                            // Some h3 headings have background highlight (like "Transparency Requirements")
                            const hasHighlight =
                              text.includes("Requirements") ||
                              text.includes("Expectations") ||
                              text.includes("Principles");
                            return (
                              <h3
                                {...props}
                                className={`text-base font-semibold mt-5 mb-2 first:mt-0 text-foreground ${hasHighlight
                                  ? "bg-muted px-2 py-1 rounded inline-block"
                                  : ""
                                  }`}
                              />
                            );
                          },
                          h4: ({ node, ...props }) => (
                            <h4
                              {...props}
                              className="text-sm font-semibold mt-4 mb-2 first:mt-0 text-foreground"
                            />
                          ),
                          h5: ({ node, ...props }) => (
                            <h5
                              {...props}
                              className="text-sm font-semibold mt-3 mb-2 first:mt-0 text-foreground"
                            />
                          ),
                          h6: ({ node, ...props }) => (
                            <h6
                              {...props}
                              className="text-xs font-semibold mt-3 mb-2 first:mt-0 text-foreground"
                            />
                          ),
                          // Paragraphs
                          p: ({ node, ...props }) => (
                            <p
                              {...props}
                              className="mb-3 leading-relaxed text-foreground last:mb-0"
                            />
                          ),
                          // Lists
                          ul: ({ node, ...props }) => (
                            <ul
                              {...props}
                              className="my-3 ml-6 list-disc space-y-1.5 text-foreground"
                            />
                          ),
                          ol: ({ node, ...props }) => (
                            <ol
                              {...props}
                              className="my-3 ml-6 list-decimal space-y-1.5 text-foreground"
                            />
                          ),
                          li: ({ node, ...props }) => (
                            <li {...props} className="leading-relaxed pl-1" />
                          ),
                          // Task lists (checkboxes)
                          input: ({ node, ...props }) => {
                            if (props.type === "checkbox") {
                              return (
                                <input
                                  {...props}
                                  className="mr-2 accent-blue-600"
                                  disabled
                                  readOnly
                                />
                              );
                            }
                            return <input {...props} />;
                          },
                          // Links
                          a: ({ node, ...props }) => (
                            <a
                              {...props}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline hover:text-kitsa-navy"
                            >
                              {props.children}
                            </a>
                          ),
                          // Tables
                          table: ({ node, ...props }) => (
                            <div className="my-4 overflow-x-auto max-w-full">
                              <table
                                {...props}
                                className="min-w-full border-collapse border border-border"
                                style={{ tableLayout: "auto" }}
                              />
                            </div>
                          ),
                          thead: ({ node, ...props }) => (
                            <thead {...props} className="bg-background" />
                          ),
                          tbody: ({ node, ...props }) => <tbody {...props} />,
                          tr: ({ node, ...props }) => (
                            <tr
                              {...props}
                              className="border-b border-border"
                            />
                          ),
                          th: ({ node, ...props }) => (
                            <th
                              {...props}
                              className="border border-border px-4 py-2 text-left font-semibold text-foreground bg-background"
                            />
                          ),
                          td: ({ node, ...props }) => (
                            <td
                              {...props}
                              className="border border-border px-4 py-2 text-foreground"
                            />
                          ),
                          // Blockquotes
                          blockquote: ({ node, ...props }) => (
                            <blockquote
                              {...props}
                              className="border-l-4 border-border pl-4 my-4 italic text-foreground"
                            />
                          ),
                          // Code
                          code: ({
                            node,
                            className,
                            children,
                            ...props
                          }: any) => {
                            const match = /language-(\w+)/.exec(
                              className || ""
                            );
                            const isInline = !match;

                            if (isInline) {
                              return (
                                <code
                                  {...props}
                                  className="bg-[#1F2937] text-[#F9FAFB] px-1.5 py-0.5 rounded text-sm font-mono"
                                >
                                  {children}
                                </code>
                              );
                            }

                            // rehype-highlight adds 'hljs' class and language class
                            return (
                              <code
                                {...props}
                                className={`${className || ""
                                  } block bg-[#1F2937] text-[#F9FAFB] p-3 rounded my-3 overflow-x-auto text-sm font-mono max-w-full break-words border border-border`}
                                style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                              >
                                {children}
                              </code>
                            );
                          },
                          pre: ({ node, children, ...props }: any) => {
                            // rehype-highlight wraps code in pre, so we need to handle it properly
                            const hasHighlightedCode =
                              node?.children?.[0]?.properties?.className?.some(
                                (cls: string) =>
                                  typeof cls === "string" &&
                                  (cls.includes("hljs") ||
                                    cls.includes("language-"))
                              );

                            if (hasHighlightedCode) {
                              return (
                                <pre
                                  {...props}
                                  className="bg-[#1F2937] text-[#F9FAFB] rounded my-3 overflow-x-auto border border-border"
                                >
                                  {children}
                                </pre>
                              );
                            }
                            return (
                              <pre
                                {...props}
                                className="bg-[#1F2937] text-[#F9FAFB] p-3 rounded my-3 overflow-x-auto"
                              >
                                {children}
                              </pre>
                            );
                          },
                          // Horizontal rule
                          hr: ({ node, ...props }) => (
                            <hr
                              {...props}
                              className="my-6 border-t border-border"
                            />
                          ),
                          // Strong/Bold
                          strong: ({ node, ...props }) => (
                            <strong
                              {...props}
                              className="font-semibold text-foreground"
                            />
                          ),
                          // Emphasis/Italic
                          em: ({ node, ...props }) => (
                            <em {...props} className="italic" />
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                    {hasRefs && (
                      <div className="lg:flex-1 text-xs mt-4">
                        <div className="font-medium text-foreground mb-1">
                          References
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-foreground">
                          {metadata!.references_list!.map((ref, idx) => (
                            <li key={idx} className="leading-snug">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  a: ({ node, ...props }) => (
                                    <a
                                      {...props}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-primary underline hover:text-kitsa-navy"
                                    >
                                      {props.children}
                                    </a>
                                  ),
                                }}
                              >
                                {ref}
                              </ReactMarkdown>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* Bottom copy button (end of response) */}
                    {!isWaiting && message.role !== "user" && (
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopy(message.content as string)}
                          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                          aria-label={copied ? "Copied" : "Copy message"}
                          title={copied ? "Copied!" : "Copy"}
                        >
                          {copied ? (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          ) : (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <rect x="9" y="9" width="13" height="13" rx="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                          )}
                          <span>{copied ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {isWaiting && hasProgress && (
                <div className="mt-2 text-xs text-muted-foreground space-y-1">
                  {metadata!.progress_updates!.map((p, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="mt-1 inline-block w-1.5 h-1.5 rounded-full bg-gray-400" />
                      <span className="whitespace-pre-wrap">{p}</span>
                    </div>
                  ))}
                </div>
              )}

              {hasFUs && (
                <div className="lg:flex-1 text-xs mt-4">
                  <div className="font-medium text-foreground mb-1">
                    Follow-up questions
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {metadata!.follow_up_questions!.map((q, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onFollowUpClick?.(q)}
                        className="text-xs px-2 py-1 rounded border border-border bg-card hover:bg-background text-foreground transition-colors"
                        title={q}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {timestampText && (
          <div
            className={`text-xs text-muted-foreground mt-1 ${message.role === "user" ? "text-right" : "text-left"
              }`}
          >
            {timestampText}
          </div>
        )}
      </div>

      {message.role === "user" && (
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-medium">
          <UserAvatar isAuthenticated={isAuthenticated} user={user} />
        </div>
      )}
    </div>
  );
}

export default memo(MessageItem);
