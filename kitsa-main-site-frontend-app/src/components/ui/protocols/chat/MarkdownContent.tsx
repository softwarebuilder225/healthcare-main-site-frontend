import React, { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

interface Props {
  content: string;
  className?: string;
}

/**
 * Shared markdown renderer used by all chat bubbles.
 * Extracted from MessageItem to avoid duplication.
 */
function MarkdownContent({ content, className = "" }: Props) {
  return (
    <div className={`markdown-content break-words overflow-wrap-anywhere ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          h1: ({ node, ...props }) => (
            <h1 {...props} className="text-xl font-bold mt-6 mb-3 first:mt-0 text-foreground" />
          ),
          h2: ({ node, ...props }) => (
            <h2 {...props} className="text-lg font-bold mt-5 mb-2 first:mt-0 text-foreground" />
          ),
          h3: ({ node, ...props }) => (
            <h3 {...props} className="text-base font-semibold mt-4 mb-2 first:mt-0 text-foreground" />
          ),
          h4: ({ node, ...props }) => (
            <h4 {...props} className="text-sm font-semibold mt-3 mb-1 first:mt-0 text-foreground" />
          ),
          p: ({ node, ...props }) => (
            <p {...props} className="mb-3 leading-relaxed text-foreground last:mb-0" />
          ),
          ul: ({ node, ...props }) => (
            <ul {...props} className="my-3 ml-5 list-disc space-y-1 text-foreground" />
          ),
          ol: ({ node, ...props }) => (
            <ol {...props} className="my-3 ml-5 list-decimal space-y-1 text-foreground" />
          ),
          li: ({ node, ...props }) => <li {...props} className="leading-relaxed pl-1" />,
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
          table: ({ node, ...props }) => (
            <div className="my-4 overflow-x-auto max-w-full">
              <table
                {...props}
                className="min-w-full border-collapse border border-border"
                style={{ tableLayout: "auto" }}
              />
            </div>
          ),
          thead: ({ node, ...props }) => <thead {...props} className="bg-background" />,
          tbody: ({ node, ...props }) => <tbody {...props} />,
          tr: ({ node, ...props }) => (
            <tr {...props} className="border-b border-border" />
          ),
          th: ({ node, ...props }) => (
            <th
              {...props}
              className="border border-border px-4 py-2 text-left font-semibold text-foreground bg-background"
            />
          ),
          td: ({ node, ...props }) => (
            <td {...props} className="border border-border px-4 py-2 text-foreground" />
          ),
          blockquote: ({ node, ...props }) => (
            <blockquote
              {...props}
              className="border-l-4 border-border pl-4 my-4 italic text-foreground"
            />
          ),
          code: ({ node, className, children, ...props }: any) => {
            const isBlock = /language-(\w+)/.test(className || "");
            if (!isBlock) {
              return (
                <code
                  {...props}
                  className="bg-[#1F2937] text-[#F9FAFB] px-1.5 py-0.5 rounded text-sm font-mono"
                >
                  {children}
                </code>
              );
            }
            return (
              <code
                {...props}
                className={`${className || ""} block bg-[#1F2937] text-[#F9FAFB] p-3 rounded my-3 overflow-x-auto text-sm font-mono`}
              >
                {children}
              </code>
            );
          },
          pre: ({ node, children, ...props }: any) => (
            <pre {...props} className="bg-[#1F2937] text-[#F9FAFB] rounded my-3 overflow-x-auto p-0">
              {children}
            </pre>
          ),
          hr: ({ node, ...props }) => (
            <hr {...props} className="my-6 border-t border-border" />
          ),
          strong: ({ node, ...props }) => (
            <strong {...props} className="font-semibold text-foreground" />
          ),
          em: ({ node, ...props }) => <em {...props} className="italic" />,
          input: ({ node, ...props }) => {
            if ((props as any).type === "checkbox") {
              return <input {...props} className="mr-2 accent-blue-600" disabled readOnly />;
            }
            return <input {...props} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default memo(MarkdownContent);
