"use client";
import RequireAuth from "@/components/Contexts/RequireAuth";
import AuthenticatedLayout from "@/components/Layout/AuthenticatedLayout";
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
  userName?: string;
  assistantInitial?: string;
}

export default function SiteAgentPage() {
  const [query, setQuery] = useState<string>("");
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  // Example chat data - empty for demonstrating the centered input state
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
      userName: "User",
      assistantInitial: "Kitsa",
    },
    {
      query: "Find best sites for breast cancer study phase in United State.",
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
      userName: "User",
      assistantInitial: "Kitsa",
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

  // Function to get user initial from userName
  const getUserInitial = (userName: string | undefined): string => {
    return userName ? userName.charAt(0).toUpperCase() : "U";
  };

  // Function to get assistant initial (always "Kitsa")
  const getAssistantInitial = (
    assistantInitial: string | undefined
  ): string => {
    return "K";
  };

  return (
    <RequireAuth>
      <AuthenticatedLayout>
        <div className="flex flex-col h-full w-full">
          <div className="px-4 md:px-6 pt-2 md:pt-4">
            <h1 className="text-xl md:text-h4 text-secondary-900 font-semibold mb-4 md:mb-6">
              Site Agent
            </h1>
          </div>
          {chatHistory.length === 0 ? (
            // Empty state with centered input

            <div className="flex-1 flex flex-col items-center justify-center px-4">
              <h1 className="text-2xl font-medium mb-8">
                What can I help with?
              </h1>

              {/* Chat input container - centered on page */}
              <div className="w-full max-w-2xl">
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
            </div>
          ) : (
            <div className="flex-1 flex flex-col px-4 md:px-6 pb-4 overflow-hidden">
              {/* Chat messages container - only this section is scrollable */}
              <div
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto bg-white p-4 rounded-lg"
                style={{
                  scrollbarWidth: "thin",
                  WebkitOverflowScrolling: "touch",
                  touchAction: "auto",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <div className="space-y-6">
                  {chatHistory.map((chat, chatIndex) => (
                    <div key={chatIndex} className="mb-6">
                      {/* Query section */}
                      <div className="bg-gray-100 rounded-xl p-4 mb-4 text-sm text-gray-800">
                        <div className="flex items-start">
                          <div className="bg-red-500 rounded-full w-6 h-6 flex items-center justify-center text-white text-xs font-medium mr-2 flex-shrink-0">
                            {getUserInitial(chat.userName)}
                          </div>
                          <div className="pt-0.5">
                            {chat.query.split("\n").map((line, i) => (
                              <span key={i}>
                                {line}
                                {i < chat.query.split("\n").length - 1 && (
                                  <br />
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Response section */}
                      <div className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-start">
                          <div className="bg-blue-500 rounded-full w-6 h-6 flex items-center justify-center text-white text-xs font-medium mr-2 flex-shrink-0">
                            {getAssistantInitial(chat.assistantInitial)}
                          </div>
                          <div>
                            {chat.response.map((item, index) => {
                              if (typeof item === "string") {
                                return (
                                  <p
                                    key={index}
                                    className={
                                      index === chat.response.length - 1
                                        ? "text-sm text-gray-500 mt-5"
                                        : "mb-3"
                                    }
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
                      </div>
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
      </AuthenticatedLayout>
    </RequireAuth>
  );
}
