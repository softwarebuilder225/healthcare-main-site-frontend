import React, { ReactNode } from "react";
import { Message } from "@/types/protocol-agent";
import { UserAvatar } from "../../Avatar";
import ReactMarkdown from "react-markdown";

interface MessageItemProps {
  message: Message;
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
  compact?: boolean;
  // New: notify parent when a follow-up question is clicked
  onFollowUpClick?: (question: string) => void;
}

export default function MessageItem({
  message,
  isAuthenticated = false,
  user,
  compact = false,
  onFollowUpClick,
}: MessageItemProps) {
  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    const monthShort = date.toLocaleString("en-US", { month: "short" });
    const day = date.getDate();
    return `${hour12}:${minutes} ${ampm} | ${monthShort} ${day}`;
  };

  // Safely read metadata fields
  const metadata: {
    references_list?: string[];
    follow_up_questions?: string[];
  } | undefined = (message as any)?.metadata;

  const hasRefs = Boolean(metadata?.references_list?.length);
  const hasFUs = Boolean(metadata?.follow_up_questions?.length);

  // Detect the analyzing placeholder
  const isAnalyzing =
    message.role === "agent" &&
    typeof message.content === "string" &&
    message.content.trim().toLowerCase() === "analyzing...";

  if (compact) {
    // Compact version for left sidebar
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
        <div className="flex-1 max-w-[85%]">
          <div
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"
              }`}
          >
            <div
              className={`px-3 py-2 rounded-lg text-sm max-w-full ${message.role === "user"
                ? "bg-blue-500 text-white rounded-br-sm"
                : "bg-gray-100 text-gray-800 rounded-bl-sm"
                }`}
            >
              <div className="whitespace-pre-line leading-relaxed">
                {message.role === "user" ? (
                  message.content
                ) : isAnalyzing ? (
                  <span className="italic text-gray-500">Analyzing...</span>
                ) : (
                  <ReactMarkdown
                    components={{
                      a: ({ node, ...props }) => (
                        <a
                          {...props}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          {props.children}
                        </a>
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>

              {/* Responsive metadata: stacked on small, two columns on lg */}
              {(hasRefs || hasFUs) && (
                <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:gap-6">
                  {/* References (first on small, right on large) */}
                  {hasRefs && (
                    <div className="order-1 lg:order-2 lg:flex-1">
                      <div className="text-xs font-medium text-gray-700 mb-1">
                        References
                      </div>
                      <ul className="list-disc list-inside space-y-2 text-xs text-gray-700">
                        {metadata!.references_list!.map((ref, idx) => (
                          <li key={idx} className="leading-snug">
                            <ReactMarkdown
                              components={{
                                // Make markdown paragraphs inline so bullet and text stay on same line
                                p: ({ children }) => (
                                  <span className="m-0 inline">{children}</span>
                                ),
                                a: ({ node, ...props }) => (
                                  <a
                                    {...props}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 underline hover:text-blue-800"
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

                  {/* Follow-up questions (second on small, left on large) */}
                  {hasFUs && (
                    <div className="order-2 lg:order-1 lg:flex-1">
                      <div className="text-xs font-medium text-gray-700 mb-1">
                        Follow-up questions
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {metadata!.follow_up_questions!.map((q, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => onFollowUpClick?.(q)}
                            className={`text-xs px-2 py-1 rounded border ${message.role === "user"
                              ? "border-white/60 bg-blue-400/30 hover:bg-blue-400/40 text-white"
                              : "border-gray-200 bg-blue-50 hover:bg-blue-100 text-blue-700"
                              } transition-colors`}
                            title={q}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div
            className={`text-xs text-gray-500 mt-1 ${message.role === "user" ? "text-right" : "text-left"
              }`}
          >
            {formatTimestamp(new Date(message.created_at))}
          </div>
        </div>
        {message.role === "user" && (
          <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            <UserAvatar isAuthenticated={isAuthenticated} user={user} />
          </div>
        )}
      </div>
    );
  }

  // Full version for main chat area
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
      <div className="flex-1 max-w-[80%]">
        <div
          className={`flex ${message.role === "user" ? "justify-end" : "justify-start"
            }`}
        >
          <div
            className={`px-3 py-2 max-w-full w-fit rounded-2xl shadow-none border-none ${message.role === "user"
              ? "bg-blue-500 text-white rounded-br-sm"
              : "bg-gray-100 text-gray-800 rounded-bl-sm"
              }`}
          >
            <div className="whitespace-pre-line leading-relaxed text-sm">
              <div className={message.role === "user" ? "" : "mb-2"}>
                {message.role === "user" ? (
                  message.content
                ) : isAnalyzing ? (
                  <span className="italic text-gray-500">Analyzing...</span>
                ) : (
                  <ReactMarkdown
                    components={{
                      a: ({ node, ...props }) => (
                        <a
                          {...props}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          {props.children}
                        </a>
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>
              {/* Responsive metadata: stacked on small, two columns on lg */}
              {(hasRefs || hasFUs) && (
                <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:gap-6 text-xs">
                  {/* References (first on small, right on large) */}
                  {hasRefs && (
                    <div className="order-1 lg:order-2 lg:flex-1">
                      <div className="font-medium text-gray-700 mb-1">
                        References
                      </div>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {metadata!.references_list!.map((ref, idx) => (
                          <li key={idx} className="leading-snug">
                            <ReactMarkdown
                              components={{
                                a: ({ node, ...props }) => (
                                  <a
                                    {...props}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 underline hover:text-blue-800"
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

                  {/* Follow-up questions (second on small, left on large) */}
                  {hasFUs && (
                    <div className="order-2 lg:order-1 lg:flex-1">
                      <div className="font-medium text-gray-700 mb-1">
                        Follow-up questions
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {metadata!.follow_up_questions!.map((q, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => onFollowUpClick?.(q)}
                            className="text-xs px-2 py-1 rounded border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 transition-colors"
                            title={q}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div
          className={`text-xs text-gray-500 mt-1 ${message.role === "user" ? "text-right" : "text-left"
            }`}
        >
          {formatTimestamp(new Date(message.created_at))}
        </div>
      </div>
      {message.role === "user" && (
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
          <UserAvatar isAuthenticated={isAuthenticated} user={user} />
        </div>
      )}
    </div>
  );
}
