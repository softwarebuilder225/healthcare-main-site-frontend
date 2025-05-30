"use client";
import Image from "next/image";
import RequireAuth from "@/components/Contexts/RequireAuth";
import { useAuth } from "@/components/Contexts/AuthContext";
import { useState, useRef, useEffect } from "react";

// Define the data structure types
interface ListItem {
  name: string;
  description: string;
}

interface SiteItem {
  name: string;
  address: string;
  activeTrials: number;
  pastTrials: number;
  profileId: string;
}

interface FileUploadResponse {
  type: "file_upload";
}

interface SiteListResponse {
  type: "site_list";
  sites: SiteItem[];
}

interface ListResponse {
  type: "list";
  items: ListItem[];
}

interface LoadingResponse {
  type: "loading";
  message: string;
}

interface DocumentResponse {
  type: "document";
  fileName: string;
  fileSize: string;
}

interface SuggestionResponse {
  type: "suggestion";
  suggestions: string[];
}

type ResponseItem = string | ListResponse | FileUploadResponse | SiteListResponse | LoadingResponse | DocumentResponse | SuggestionResponse;

interface ChatMessage {
  query: string;
  response: ResponseItem[];
  isUser: boolean;
  timestamp: Date;
  typingComplete?: boolean; // Track if typing animation is complete
}

type ConversationStep =
  | "initial"
  | "waiting_for_file"
  | "waiting_for_demographic"
  | "processing"
  | "document_ready"
  | "waiting_for_download"
  | "waiting_for_sites_confirmation"
  | "showing_sites"
  | "completed";

export default function SiteAgentPage() {
  const { isAuthenticated, user } = useAuth();
  const [query, setQuery] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [conversationStep, setConversationStep] = useState<ConversationStep>("initial");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [typingMessageIndex, setTypingMessageIndex] = useState<number | null>(null);
  const [typingItemIndex, setTypingItemIndex] = useState<number>(0);
  const [typingText, setTypingText] = useState<string>("");
  const [isTyping, setIsTyping] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize conversation with agent's first message
  useEffect(() => {
    if (chatHistory.length === 0) {
      const initialMessage: ChatMessage = {
        query: "",
        response: [
          "Hello! I'm Kitsa, your Site Selection Agent. I'm here to help you create an effective site selection strategy for your clinical trial.",
          "Please share the protocol to create Site Selection Strategy:",
          { type: "file_upload" }
        ],
        isUser: false,
        timestamp: new Date(),
        typingComplete: false
      };
      setChatHistory([initialMessage]);
      setConversationStep("waiting_for_file");

      // Start typing animation for the initial message with a small delay for the dots to show
      setTimeout(() => startTypingAnimation(0), 800);
    }
  }, [chatHistory.length]);

  // Typing animation function
  const startTypingAnimation = (messageIndex: number) => {
    setTypingMessageIndex(messageIndex);
    setTypingItemIndex(0);
    setTypingText("");
    setIsTyping(true);
  };

  // Handle typing animation
  useEffect(() => {
    if (!isTyping || typingMessageIndex === null) return;

    const currentMessage = chatHistory[typingMessageIndex];
    if (!currentMessage || currentMessage.isUser) return;

    const currentItem = currentMessage.response[typingItemIndex];
    if (!currentItem || typeof currentItem !== "string") {
      // Move to next item or finish typing
      if (typingItemIndex < currentMessage.response.length - 1) {
        setTimeout(() => {
          setTypingItemIndex(prev => prev + 1);
          setTypingText("");
        }, 300); // Brief pause between items
      } else {
        // Mark typing as complete for this message
        setChatHistory(prev => {
          const newHistory = [...prev];
          newHistory[typingMessageIndex].typingComplete = true;
          return newHistory;
        });
        setIsTyping(false);
        setTypingMessageIndex(null);
        setTypingItemIndex(0);
        setTypingText("");
      }
      return;
    }

    const fullText = currentItem;
    const currentLength = typingText.length;

    if (currentLength < fullText.length) {
      const timer = setTimeout(() => {
        setTypingText(fullText.substring(0, currentLength + 1));
      }, 30); // Typing speed

      return () => clearTimeout(timer);
    } else {
      // Current text is complete, move to next item after a brief pause
      const timer = setTimeout(() => {
        if (typingItemIndex < currentMessage.response.length - 1) {
          setTypingItemIndex(prev => prev + 1);
          setTypingText("");
        } else {
          // Mark typing as complete for this message
          setChatHistory(prev => {
            const newHistory = [...prev];
            newHistory[typingMessageIndex].typingComplete = true;
            return newHistory;
          });
          setIsTyping(false);
          setTypingMessageIndex(null);
          setTypingItemIndex(0);
          setTypingText("");
        }
      }, 800); // Longer pause after completing an item

      return () => clearTimeout(timer);
    }
  }, [isTyping, typingMessageIndex, typingItemIndex, typingText, chatHistory]);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);

      // Add user message
      const userMessage: ChatMessage = {
        query: `Uploaded: ${file.name}`,
        response: [],
        isUser: true,
        timestamp: new Date()
      };

      // Add thinking message immediately
      const thinkingMessage: ChatMessage = {
        query: "",
        response: [{ type: "loading", message: "Analyzing your protocol..." }],
        isUser: false,
        timestamp: new Date(),
        typingComplete: true
      };

      setChatHistory(prev => [...prev, userMessage, thinkingMessage]);

      // After thinking delay, replace with actual response
      setTimeout(() => {
        // Add agent response with demographic question
        const agentMessage: ChatMessage = {
          query: "",
          response: [
            "Great! I've received your protocol document. Now I can help you create a targeted site selection strategy.",
            "Would you like to target any particular demographic?",
            {
              type: "suggestion",
              suggestions: ["I would like to include more african americans in my trial."]
            }
          ],
          isUser: false,
          timestamp: new Date(),
          typingComplete: false
        };

        setChatHistory(prev => {
          // Replace thinking message with actual response
          const newHistory = [...prev.slice(0, -1), agentMessage];
          // Start typing animation for the agent message
          setTimeout(() => startTypingAnimation(newHistory.length - 1), 100);
          return newHistory;
        });
        setConversationStep("waiting_for_demographic");
      }, 1500); // 1.5 second thinking time
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMessage: ChatMessage = {
      query: query,
      response: [],
      isUser: true,
      timestamp: new Date()
    };

    // Choose appropriate thinking message based on conversation step
    let thinkingText = "Thinking...";
    if (conversationStep === "waiting_for_demographic") {
      thinkingText = "Analyzing demographic requirements...";
    } else if (conversationStep === "waiting_for_sites_confirmation") {
      thinkingText = "Gathering site information...";
    }

    // Add thinking message immediately
    const thinkingMessage: ChatMessage = {
      query: "",
      response: [{ type: "loading", message: thinkingText }],
      isUser: false,
      timestamp: new Date(),
      typingComplete: true
    };

    setChatHistory(prev => [...prev, userMessage, thinkingMessage]);

    // Handle different conversation steps after thinking delay
    setTimeout(() => {
      // Remove thinking message and add actual response
      setChatHistory(prev => prev.slice(0, -1)); // Remove last message (thinking)
      handleAgentResponse(query);
    }, 1500); // 1.5 second thinking time

    setQuery("");
  };

  const handleAgentResponse = (userQuery: string) => {
    let agentMessage: ChatMessage;

    switch (conversationStep) {
      case "waiting_for_demographic":
        // Start processing - single message that will be updated
        agentMessage = {
          query: "",
          response: [
            "Perfect! I understand you'd like to focus on increasing African American participation in your trial. This is crucial for ensuring diverse and representative clinical research.",
            {
              type: "loading",
              message: "Creating Site Strategy Document..."
            }
          ],
          isUser: false,
          timestamp: new Date(),
          typingComplete: false
        };

        setChatHistory(prev => {
          const newHistory = [...prev, agentMessage];
          // Start typing animation for the new message
          setTimeout(() => startTypingAnimation(newHistory.length - 1), 100);
          return newHistory;
        });
        setConversationStep("processing");

        // Simulate processing time and then update the same message
        setTimeout(() => {
          setChatHistory(prev => {
            const updatedHistory = [...prev];
            const lastMessageIndex = updatedHistory.length - 1;

            // Update the last message to replace loading with document
            updatedHistory[lastMessageIndex] = {
              ...updatedHistory[lastMessageIndex],
              response: [
                "Perfect! I understand you'd like to focus on increasing African American participation in your trial. This is crucial for ensuring diverse and representative clinical research.",
                "Excellent! I've created a comprehensive Site Selection Strategy document tailored to your protocol and demographic requirements.",
                "The strategy includes site recommendations, diversity metrics, and recruitment strategies specifically designed to enhance African American participation.",
                {
                  type: "document",
                  fileName: "ITI-1284 - Site Selection Strategy Document.docx",
                  fileSize: "2.4 MB"
                }
              ],
              typingComplete: true // Mark as complete since we're replacing the content
            };
            return updatedHistory;
          });
          setConversationStep("waiting_for_download");
        }, 6000);
        break;

      case "waiting_for_sites_confirmation":
        if (userQuery.toLowerCase().includes("yes")) {
          agentMessage = {
            query: "",
            response: [
              "Excellent! Based on your protocol and demographic targeting requirements, here are the recommended sites with strong track records in diverse patient enrollment:",
              {
                type: "site_list",
                sites: [
                  {
                    name: "Care Access - Fayetteville",
                    address: "Fayetteville, North Carolina, 28314",
                    activeTrials: 2,
                    pastTrials: 5,
                    profileId: "care-access-f-fayettevil-north-carolina-234eb1"
                  },
                  {
                    name: "Axsome Study Site",
                    address: "Richmond, Virginia, 23235",
                    activeTrials: 0,
                    pastTrials: 1,
                    profileId: "axsome-study-si-richmond-virginia-d94ea7"
                  },
                  {
                    name: "Center for Cognitive Medicine, Vanderbilt University Medical Center",
                    address: "Nashville, Tennessee, 37212",
                    activeTrials: 0,
                    pastTrials: 1,
                    profileId: "center-for-cogn-nashville-tennessee-b79fd9"
                  },
                  {
                    name: "Allegheny Health Network",
                    address: "Pittsburgh, Pennsylvania, 15212",
                    activeTrials: 19,
                    pastTrials: 48,
                    profileId: "allegheny-healt-pittsburgh-pennsylvania-82088c"
                  },
                  {
                    name: "Accel Research Sites - Neurostudies",
                    address: "Decatur, Georgia, 30030",
                    activeTrials: 0,
                    pastTrials: 4,
                    profileId: "accel-research-decatur-georgia-fb39da"
                  },
                  {
                    name: "ANI Neurology, PLLC, dba Alzheimer's Memory Center",
                    address: "Charlotte, North Carolina, 28270",
                    activeTrials: 0,
                    pastTrials: 1,
                    profileId: "ani-neurology-charlotte-north-carolina-dbc010"
                  },
                  {
                    name: "Wasatch Clinical Research, LLC",
                    address: "Salt Lake City, Utah, 84107",
                    activeTrials: 1,
                    pastTrials: 20,
                    profileId: "wasatch-clinica-salt-lake--utah-537eef"
                  },
                  {
                    name: "Via Christi Research",
                    address: "Wichita, Kansas, 67214",
                    activeTrials: 0,
                    pastTrials: 5,
                    profileId: "via-christi-res-wichita-kansas-ebe815"
                  }
                ]
              },
              "These sites have been selected based on their location in areas with significant African American populations, their experience with diversity-focused recruitment, and their proven track record in clinical trial execution."
            ],
            isUser: false,
            timestamp: new Date(),
            typingComplete: false
          };
          setChatHistory(prev => {
            const newHistory = [...prev, agentMessage];
            // Start typing animation for the new message
            setTimeout(() => startTypingAnimation(newHistory.length - 1), 100);
            return newHistory;
          });
          setConversationStep("showing_sites");
        }
        break;

      default:
        agentMessage = {
          query: "",
          response: ["I'm here to help with your site selection needs. How can I assist you further?"],
          isUser: false,
          timestamp: new Date(),
          typingComplete: false
        };
        setChatHistory(prev => {
          const newHistory = [...prev, agentMessage];
          // Start typing animation for the new message
          setTimeout(() => startTypingAnimation(newHistory.length - 1), 100);
          return newHistory;
        });
        break;
    }
  };

  const handleDownloadDocument = () => {
    // Download the actual docx file from public/data/ITI-1284 - Site Selection Strategy Document.docx
    const element = document.createElement("a");
    element.href = "/data/ITI-1284 - Site Selection Strategy Document.docx";
    element.download = "ITI-1284 - Site Selection Strategy Document.docx";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    // After download is clicked, show thinking message then the next question
    if (conversationStep === "waiting_for_download") {
      // Add thinking message
      const thinkingMessage: ChatMessage = {
        query: "",
        response: [{ type: "loading", message: "Processing..." }],
        isUser: false,
        timestamp: new Date(),
        typingComplete: true
      };

      setChatHistory(prev => [...prev, thinkingMessage]);

      setTimeout(() => {
        const sitesQuestion: ChatMessage = {
          query: "",
          response: [
            "If you are satisfied with the Site Selection Strategy, would you like to show the list of Sites?",
            {
              type: "suggestion",
              suggestions: ["Yes"]
            }
          ],
          isUser: false,
          timestamp: new Date(),
          typingComplete: false
        };

        setChatHistory(prev => {
          // Replace thinking message with actual response
          const newHistory = [...prev.slice(0, -1), sitesQuestion];
          // Start typing animation for the new message
          setTimeout(() => startTypingAnimation(newHistory.length - 1), 100);
          return newHistory;
        });
        setConversationStep("waiting_for_sites_confirmation");
      }, 1500); // 1.5 second thinking time
    }
  };

  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const month = months[date.getMonth()];
    const day = date.getDate();

    return `${hour12}:${minutes} ${ampm} | ${month} ${day}`;
  };

  const renderUserAvatar = () => {
    if (isAuthenticated && user) {
      if (user.image) {
        return (
          <div className="h-full w-full overflow-hidden">
            <Image
              src={user.image}
              alt="User avatar"
              width={32}
              height={32}
              className="h-full w-full object-cover"
              priority
              unoptimized={true}
            />
          </div>
        );
      } else {
        return <>{user?.name ? user.name.charAt(0).toUpperCase() : "U"}</>;
      }
    } else {
      return "U";
    }
  };

  const renderResponseItem = (item: ResponseItem, index: number, messageIndex: number, isCurrentlyTyping: boolean, message: ChatMessage) => {
    const isThisMessageTyping = isCurrentlyTyping && typingMessageIndex === messageIndex;

    // Handle typing animation for text items
    if (typeof item === "string") {
      // If typing is complete for this message, show the full text
      if (message.typingComplete) {
        return (
          <p key={index} className={`${index > 0 ? "mt-3" : ""}`}>
            {item}
          </p>
        );
      }

      // If this message is typing and we haven't reached this item yet, don't show it
      if (isThisMessageTyping && typingItemIndex < index) {
        return null;
      }

      // If this message is typing and this is the current item being typed
      if (isThisMessageTyping && typingItemIndex === index) {
        return (
          <p key={index} className={`${index > 0 ? "mt-3" : ""}`}>
            {typingText}
            <span className="animate-pulse text-gray-400">|</span>
          </p>
        );
      }

      // If we've already typed this item, show complete text
      if (isThisMessageTyping && typingItemIndex > index) {
        return (
          <p key={index} className={`${index > 0 ? "mt-3" : ""}`}>
            {item}
          </p>
        );
      }

      // Default: show complete text
      return (
        <p key={index} className={`${index > 0 ? "mt-3" : ""}`}>
          {item}
        </p>
      );
    }

    // For non-text items, handle visibility based on typing state
    if (message.typingComplete) {
      // If typing is complete, show all items
    } else if (isThisMessageTyping && typingItemIndex < index) {
      // Don't show items that haven't been reached yet
      return null;
    }

    switch (item.type) {
      case "file_upload":
        return (
          <div key={index} className="mt-3">
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.txt"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload Protocol File
            </button>
          </div>
        );

      case "suggestion":
        return (
          <div key={index} className="mt-3 space-y-2">
            {item.suggestions.map((suggestion, i) => (
              <button
                key={i}
                onClick={() => handleSuggestionClick(suggestion)}
                className="block w-full text-left bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm transition-colors border border-blue-200"
              >
                {suggestion}
              </button>
            ))}
          </div>
        );

      case "loading":
        return (
          <div key={index} className="mt-3 flex items-center gap-3">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-gray-600 italic">{item.message}</span>
          </div>
        );

      case "document":
        return (
          <div key={index} className="mt-3">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium text-green-800">{item.fileName}</div>
                    <div className="text-sm text-green-600">{item.fileSize}</div>
                  </div>
                </div>
                <button
                  onClick={handleDownloadDocument}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download
                </button>
              </div>
            </div>
          </div>
        );

      case "site_list":
        return (
          <div key={index} className="mt-4 space-y-3">
            {item.sites.map((site, i) => (
              <a
                key={i}
                href={`/sites/${site.profileId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block transition-shadow hover:shadow-md"
                style={{ textDecoration: "none" }}
              >
                <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        {/* <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg> */}
                        <img
                          src="/images/mock-default.png"
                          alt="Site"
                          className="w-6 h-6 object-contain"
                          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }}
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{site.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{site.address}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">{site.activeTrials}</div>
                          <div className="text-xs text-gray-500">Active Trials</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-600">{site.pastTrials}</div>
                          <div className="text-xs text-gray-500">Past Trials</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        );

      case "list":
        return (
          <ol key={index} className="list-decimal pl-6 my-3 space-y-3">
            {item.items.map((listItem, i) => (
              <li key={i} className="leading-relaxed">
                <a href="#" className="text-blue-600 font-medium">
                  {listItem.name}
                </a>
                {" – " + listItem.description}
              </li>
            ))}
          </ol>
        );

      default:
        return null;
    }
  };

  return (
    <RequireAuth>
      <div
        className="container mx-auto py-2 md:py-4 px-4 md:px-6 flex flex-col"
        style={{ height: "calc(100vh - 64px)" }}
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-white py-2">
          <h1 className="text-xl md:text-h4 text-secondary-900 font-semibold">
            Site Agent
          </h1>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Chat messages container */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-4 rounded-lg"
            style={{
              scrollbarWidth: "thin",
              WebkitOverflowScrolling: "touch",
              touchAction: "auto",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div className="space-y-4 pb-2">
              {chatHistory.map((chat, chatIndex) => (
                <div key={chatIndex} className="mb-4">
                  {chat.isUser ? (
                    /* User message */
                    <div className="flex justify-end mb-1">
                      <div className="max-w-full">
                        <div className="flex items-start justify-end">
                          <div className="bg-blue-500 text-white p-3 rounded-l-2xl rounded-tr-2xl rounded-br-sm max-w-xs md:max-w-md">
                            {chat.query}
                          </div>
                          <div className="ml-2 mt-1">
                            <div className="h-8 w-8 overflow-hidden rounded-md bg-primary text-white flex items-center justify-center">
                              {renderUserAvatar()}
                            </div>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 text-right mt-1">
                          {formatTimestamp(chat.timestamp)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Assistant message */
                    <div className="flex justify-start mb-1">
                      <div className="max-w-full">
                        <div className="flex items-start">
                          <div className="mr-2 mt-1">
                            <div className="w-8 h-8 flex rounded-sm items-center justify-center overflow-hidden">
                              <img
                                src="/images/Logo/logo-small.png"
                                alt="Kitsa Agent"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                          <div className="bg-gray-50 text-gray-800 p-3 rounded-r-2xl rounded-tl-2xl rounded-bl-sm shadow-sm max-w-2xl">
                            {chat.response.map((item, index) => {
                              const isCurrentlyTyping = isTyping && typingMessageIndex === chatIndex && !chat.isUser;
                              return renderResponseItem(item, index, chatIndex, isCurrentlyTyping, chat);
                            })}
                            {/* Show typing dots only when starting to type the first text item */}
                            {isTyping && typingMessageIndex === chatIndex && !chat.isUser &&
                              typingItemIndex === 0 && typingText === "" &&
                              chat.response.length > 0 && typeof chat.response[0] === "string" && (
                                <div className="flex items-center space-x-1">
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                              )}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 ml-10 mt-1">
                          {formatTimestamp(chat.timestamp)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Chat input container - fixed at bottom */}
          <div className="border border-gray-200 rounded-3xl shadow-sm bg-white flex-shrink-0">
            <div className="px-4 pt-3">
              <input
                type="text"
                className="w-full border-none outline-none text-sm text-gray-700 placeholder-gray-400"
                placeholder="Type your message..."
                value={query}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setQuery(e.target.value)
                }
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === "Enter") {
                    handleSubmit(e);
                  }
                }}
              />
            </div>

            <div className="flex items-center justify-between px-4 py-2">
              <div className="flex items-center overflow-x-auto">
                <button className="text-gray-500 mr-3 text-xl">+</button>
                <button className="text-gray-500">•••</button>
              </div>

              <div className="flex items-center flex-shrink-0 ml-2">
                <button
                  className="bg-black text-white w-7 h-7 rounded-full flex items-center justify-center disabled:opacity-50"
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) =>
                    handleSubmit(e)
                  }
                  disabled={!query.trim()}
                >
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  >
                    <path d="M22 2L11 13" />
                    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}