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

interface ListResponse {
  type: "list";
  items: ListItem[];
}

type ResponseItem = string | ListResponse;

interface ChatMessage {
  query: string;
  response: ResponseItem[];
  isUser: boolean; // Added to determine message sender
}

export default function SiteAgentPage() {
  const { isAuthenticated, user } = useAuth();

  const [query, setQuery] = useState<string>("");
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  // Example chat data - converted to the new style with isUser flag
  const chatHistory: ChatMessage[] = [
    {
      query: "Find best sites for breast cancer study.",
      response: [
        "Sure! Here are some of the best websites for breast cancer studies, in simple terms:",
        {
          type: "list",
          items: [
            {
              name: "ClinicalTrials.gov",
              description:
                "A government site with a big list of breast cancer studies happening around the world.",
            },
            {
              name: "Cancer.gov",
              description:
                "The National Cancer Institute's site. It has trusted info and clinical trials for breast cancer.",
            },
            {
              name: "BreastCancerTrials.org",
              description:
                "Helps you find studies that match your health history and needs.",
            },
            {
              name: "Komen.org",
              description:
                "From the Susan G. Komen Foundation. It gives help on joining breast cancer trials.",
            },
            {
              name: "TheWisdomStudy.org",
              description:
                "A study looking at better ways to do breast cancer screening based on each person's risk.",
            },
          ],
        },
        "These sites are safe and trusted. You can talk to your doctor before joining any study.",
      ],
      isUser: true,
    },
    {
      query: "",
      response: [
        "Sure! Here are some of the best websites for breast cancer studies, in simple terms:",
        {
          type: "list",
          items: [
            {
              name: "ClinicalTrials.gov",
              description:
                "A government site with a big list of breast cancer studies happening around the world.",
            },
            {
              name: "Cancer.gov",
              description:
                "The National Cancer Institute's site. It has trusted info and clinical trials for breast cancer.",
            },
            {
              name: "BreastCancerTrials.org",
              description:
                "Helps you find studies that match your health history and needs.",
            },
            {
              name: "Komen.org",
              description:
                "From the Susan G. Komen Foundation. It gives help on joining breast cancer trials.",
            },
            {
              name: "TheWisdomStudy.org",
              description:
                "A study looking at better ways to do breast cancer screening based on each person's risk.",
            },
          ],
        },
        "These sites are safe and trusted. You can talk to your doctor before joining any study.",
      ],
      isUser: false,
    },
    {
      query: "Find best sites for breast cancer study phase in United State.",
      response: [],
      isUser: true,
    },
    {
      query: "",
      response: [
        "If you're seeking breast cancer clinical trials in the United States, several reputable platforms can help you find studies that match your medical profile, location, and treatment goals. Here are some top resources:",
        {
          type: "list",
          items: [
            {
              name: "National Cancer Institute (NCI) Clinical Trials",
              description:
                "The NCI offers a comprehensive directory of federally supported breast cancer clinical trials, including studies on prevention, treatment, and recurrence. You can search by cancer stage, trial phase, location, and more. Additionally, the NCI provides information on what to expect during a trial and how to participate.",
            },
            {
              name: "BreastCancerTrials.org",
              description:
                "This nonprofit platform helps patients find clinical trials tailored to their diagnosis and treatment history. It covers trials for all cancer stages, including metastatic and lobular breast cancer, and offers tools to match you with appropriate studies.",
            },
            {
              name: "ClinicalTrials.gov",
              description:
                "Managed by the U.S. National Library of Medicine, ClinicalTrials.gov is the most extensive public registry of clinical trials. You can filter studies by location, phase, and eligibility criteria to find trials across the U.S.",
            },
            {
              name: "Leading Cancer Centers",
              description:
                "Many top cancer centers conduct their own breast cancer clinical trials: MD Anderson Cancer Center offers trials focused on prevention, diagnosis, and treatment. Memorial Sloan Kettering Center provides a wide range of trials, including those for advanced breast cancer. Penn Medicine's Abramson Cancer Center features specialized programs for BRCA-related cancers and recurrent breast cancer. Mayo Clinic conducts trials across its campuses, focusing on innovative treatments.",
            },
            {
              name: "Additional Resources",
              description:
                "Susan G. Komen provides a trial finder tool and guidance on participating in clinical trials. American Cancer Society offers educational materials and tools to help you decide if a clinical trial is right for you.",
            },
          ],
        },
        "If you're interested in finding trials near Santa Clara, California, or have specific criteria in mind (e.g., trial phase, treatment type), feel free to provide more details, and I can assist you further.",
      ],
      isUser: false,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitted query:", query);
    // Handle query submission logic here
    setQuery("");
  };

  // Scroll to the bottom of the chat on initial load
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, []);

  // Format timestamp (12:00 PM | Aug 13)
  const formatTimestamp = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = months[now.getMonth()];
    const day = now.getDate();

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
              unoptimized={true} // Add this to prevent Next.js from trying to optimize external images
            />
          </div>
        );
      } else {
        return <>{user?.name ? user.name.charAt(0).toUpperCase() : "U"}</>;
      }
    } else {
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

        {chatHistory.length === 0 ? (
          // Empty state with centered input
          <div className="flex-1 flex flex-col items-center justify-center px-4">
            <h1 className="text-2xl font-medium mb-8">What can I help with?</h1>

            {/* Chat input container - centered on page */}
            <div className="w-full max-w-2xl">
              <div className="border border-gray-200 rounded-3xl shadow-sm bg-white flex-shrink-0">
                <div className="px-4 pt-3">
                  <input
                    type="text"
                    className="w-full border-none outline-none text-sm text-gray-700 placeholder-gray-400"
                    placeholder="Type message"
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
                    <button className="text-gray-500 mr-3">
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M15.172 7H8.828a3 3 0 0 0-2.12.879L4 10.657V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.343l-2.707-2.778A3 3 0 0 0 15.172 7z" />
                        <path d="M12 12v6" />
                        <path d="M8 12h8" />
                      </svg>
                    </button>

                    <button className="text-gray-500 mr-3">
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                        <circle cx="12" cy="13" r="3" />
                      </svg>
                    </button>

                    <button className="text-gray-500">
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M15 10l5 5-5 5" />
                        <path d="M4 4v7a4 4 0 0 0 4 4h12" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-center flex-shrink-0 ml-2">
                    <button
                      className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center"
                      onClick={(e: React.MouseEvent<HTMLButtonElement>) =>
                        handleSubmit(e)
                      }
                    >
                      <svg
                        className="w-4 h-4"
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
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Chat messages container - scrollable content area */}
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
                            <div className="bg-blue-500 text-white p-3 rounded-l-2xl rounded-tr-2xl rounded-br-sm">
                              {chat.query}
                            </div>
                            <div className="ml-2 mt-1">
                              <div className="h-8 w-8 overflow-hidden rounded-md bg-primary text-white flex items-center justify-center">
                                {renderUserAvatar()}
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500 text-right mt-1">
                            {formatTimestamp()}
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
                                  alt="Assistant"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                            <div className="bg-gray-50 text-gray-800 p-3 rounded-r-2xl rounded-tl-2xl rounded-bl-sm shadow-sm">
                              {chat.response.map((item, index) => {
                                if (typeof item === "string") {
                                  return (
                                    <p
                                      key={index}
                                      className={`${index > 0 ? "mt-3" : ""}`}
                                    >
                                      {item}
                                    </p>
                                  );
                                } else if (item.type === "list") {
                                  return (
                                    <ol
                                      key={index}
                                      className="list-decimal pl-6 my-3 space-y-3"
                                    >
                                      {item.items.map((listItem, i) => (
                                        <li key={i} className="leading-relaxed">
                                          <a
                                            href="#"
                                            className="text-blue-600 font-medium"
                                          >
                                            {listItem.name}
                                          </a>
                                          {" – " + listItem.description}
                                        </li>
                                      ))}
                                    </ol>
                                  );
                                }
                                return null;
                              })}
                            </div>
                          </div>
                          <div className="text-xs text-gray-500 ml-10 mt-1">
                            {formatTimestamp()}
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
                  placeholder="Ask anything"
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

                  <button className="flex items-center text-gray-500 text-sm mr-2 whitespace-nowrap">
                    <svg
                      className="w-4 h-4 mr-1 opacity-80 flex-shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    Search
                  </button>

                  <button className="flex items-center text-gray-500 text-sm mr-2 whitespace-nowrap">
                    <svg
                      className="w-4 h-4 mr-1 opacity-80 flex-shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"></path>
                    </svg>
                    Reason
                  </button>

                  <button className="text-gray-500">•••</button>
                </div>

                <div className="flex items-center flex-shrink-0 ml-2">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-3"></div>

                  <button className="text-gray-500 mr-2">
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                      <line x1="12" y1="19" x2="12" y2="23"></line>
                      <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                  </button>

                  <button
                    className="bg-black text-white w-7 h-7 rounded-full flex items-center justify-center"
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) =>
                      handleSubmit(e)
                    }
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="M16 12l-6-4v8l6-4z"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </RequireAuth>
  );
}
