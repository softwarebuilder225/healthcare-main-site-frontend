import React, { useState } from "react";
import { Message } from "@/types/protocol-agent";
import { UserAvatar } from "../../Avatar";
import ReactMarkdown from "react-markdown";
import remarkGfm from 'remark-gfm'
import { DotEllipsis } from "./DotEllipsis";

interface MessageItemProps {
  message: Message;
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
  compact?: boolean;
  onFollowUpClick?: (question: string) => void;
}

export default function MessageItem({
  message,
  isAuthenticated = false,
  user,
  compact = false,
  onFollowUpClick,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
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
    } catch (e) {
      console.error("Copy failed", e);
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

  const metadata: {
    references_list?: string[];
    follow_up_questions?: string[];
    progress_updates?: string[];
  } | undefined = (message as any)?.metadata;

  const hasRefs = Boolean(metadata?.references_list?.length);
  const hasFUs = Boolean(metadata?.follow_up_questions?.length);
  const hasProgress = Boolean(metadata?.progress_updates?.length);

  const timestampText = formatTimestamp(new Date(message.created_at as any));

  // Waiting states (Analyzing..., Initializing..., case/ellipsis tolerant)
  const rawContent = typeof message.content === "string" ? message.content.trim() : "";
  const lc = rawContent.toLowerCase();
  const isWaiting =
    message.role === "agent" &&
    (lc === "analyzing" || lc === "analyzing..." || lc === "initializing" || lc === "initializing...");
  const waitingLabel = lc.startsWith("initializ") ? "Initializing" : "Analyzing";

  if (compact) {
    return (
      <div className={`flex items-start gap-2 mb-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
        {message.role !== "user" && (
          <div className="w-6 h-6 mt-1 rounded flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            <img src="/images/Logo/logo-small.png" alt="Agent" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex-1 max-w-[85%]">
          <div className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`px-3 py-2 rounded-lg text-sm max-w-full ${message.role === "user" ? "bg-blue-500 text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm"} ${message.role !== "user" ? "relative group" : ""}`}
            >
              {/* Copy button for agent messages (top-right) */}
              {message.role !== "user" && !isWaiting && (
                <button
                  type="button"
                  onClick={() => handleCopy(message.content as string)}
                  className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-gray-200 text-gray-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  aria-label={copied ? "Copied" : "Copy message"}
                  title={copied ? "Copied!" : "Copy"}
                >
                  {copied ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  )}
                </button>
              )}
              <div className="whitespace-pre-line leading-relaxed">
                {message.role === "user" ? (
                  message.content
                ) : isWaiting ? (
                  <span className="italic text-gray-500 inline-flex items-center gap-1 align-middle leading-none">
                    <span className="align-middle">{waitingLabel}</span>
                    <DotEllipsis className="relative top-[1px]" />
                  </span>
                ) : (
                  <>
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ node, ...props }) => (
                          <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">
                            {props.children}
                          </a>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                    {hasRefs && (
                      <div className="lg:flex-1 text-xs mt-4">
                        <div className="text-xs font-medium text-gray-700 mb-1">References</div>
                        <ul className="list-disc list-inside space-y-2 text-xs text-gray-700">
                          {metadata!.references_list!.map((ref, idx) => (
                            <li key={idx} className="leading-snug">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  p: ({ children }) => <span className="m-0 inline">{children}</span>,
                                  a: ({ node, ...props }) => (
                                    <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">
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
                          className="inline-flex items-center gap-1 text-[11px] text-gray-600 hover:text-gray-800"
                          aria-label={copied ? "Copied" : "Copy message"}
                          title={copied ? "Copied!" : "Copy"}
                        >
                          {copied ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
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
              className={`px-3 py-2 mt-1 rounded-lg text-sm max-w-full bg-gray-100 text-gray-800 rounded-bl-sm`}
            >
              <div className="mt-2 text-[11px] text-gray-500 space-y-1">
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
              <div className="text-xs font-medium text-gray-700 mb-1">Follow-up questions</div>
              <div className="flex flex-wrap gap-2">
                {metadata!.follow_up_questions!.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onFollowUpClick?.(q)}
                    className={`text-xs text-start px-2 py-1 rounded border ${message.role === "user"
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
          {timestampText && (
            <div className={`text-xs text-gray-500 mt-1 ${message.role === "user" ? "text-right" : "text-left"}`}>{timestampText}</div>
          )}
        </div>
        {message.role === "user" && (
          <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            <UserAvatar isAuthenticated={isAuthenticated} user={user} />
          </div>
        )}
      </div>
    );
  }

  // Full version
  return (
    <div className={`flex items-start gap-3 mb-6 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
      {message.role !== "user" && (
        <div className="w-8 h-8 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-sm font-medium">A</div>
      )}
      <div className="flex-1 max-w-[80%]">
        <div className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
          <div
            className={`px-3 py-2 max-w-full w-fit rounded-2xl shadow-none border-none ${message.role === "user" ? "bg-blue-500 text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm"} ${message.role !== "user" ? "relative group" : ""}`}
          >
            {/* Copy button for agent messages (top-right) */}
            {message.role !== "user" && !isWaiting && (
              <button
                type="button"
                onClick={() => handleCopy(message.content as string)}
                className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-gray-200 text-gray-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                aria-label={copied ? "Copied" : "Copy message"}
                title={copied ? "Copied!" : "Copy"}
              >
                {copied ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </button>
            )}
            <div className="whitespace-pre-line leading-relaxed text-sm">
              <div className={message.role === "user" ? "" : "mb-2"}>
                {message.role === "user" ? (
                  message.content
                ) : isWaiting ? (
                  <span className="italic text-gray-500 inline-flex items-center gap-1 align-middle leading-none">
                    <span className="align-middle">{waitingLabel}</span>
                    <DotEllipsis className="relative top-[1px]" />
                  </span>
                ) : (
                  <>
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ node, ...props }) => (
                          <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">
                            {props.children}
                          </a>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                    {hasRefs && (
                      <div className="lg:flex-1 text-xs mt-4">
                        <div className="font-medium text-gray-700 mb-1">References</div>
                        <ul className="list-disc list-inside space-y-1 text-gray-700">
                          {metadata!.references_list!.map((ref, idx) => (
                            <li key={idx} className="leading-snug">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  a: ({ node, ...props }) => (
                                    <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">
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
                          className="inline-flex items-center gap-1 text-[11px] text-gray-600 hover:text-gray-800"
                          aria-label={copied ? "Copied" : "Copy message"}
                          title={copied ? "Copied!" : "Copy"}
                        >
                          {copied ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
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
                <div className="mt-2 text-xs text-gray-500 space-y-1">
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
                  <div className="font-medium text-gray-700 mb-1">Follow-up questions</div>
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
          </div>
        </div>

        {timestampText && (
          <div className={`text-xs text-gray-500 mt-1 ${message.role === "user" ? "text-right" : "text-left"}`}>{timestampText}</div>
        )}
      </div>

      {message.role === "user" && (
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
          <UserAvatar isAuthenticated={isAuthenticated} user={user} />
        </div>
      )}
    </div>
  );
}
