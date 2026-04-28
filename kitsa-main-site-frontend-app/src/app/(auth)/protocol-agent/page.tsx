"use client";

import Image from "next/image";
import {
  ChatMessage,
  ConversationStep,
  ResponseItem,
} from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { useState, useRef, useEffect } from "react";
import { TypeAnimation } from "react-type-animation";

export default function ProtocolWritingAgentPage() {
  const { isAuthenticated, user } = useAuth();
  const [query, setQuery] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [conversationStep, setConversationStep] =
    useState<ConversationStep>("initial");
  const [selectedTrialId, setSelectedTrialId] = useState<string>("");
  const [selectedScenario, setSelectedScenario] = useState<string>("");
  const [typingComplete, setTypingComplete] = useState<{
    [key: number]: boolean;
  }>({});
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  // Initialize conversation with agent's first message
  useEffect(() => {
    if (chatHistory.length === 0) {
      const initialMessage: ChatMessage = {
        query: "",
        response: [
          "Hello! I'm your Protocol Writing Agent. I'm here to help you create a Study Protocol for your clinical trial.",
          "If you've already run a Protocol Feasibility analysis on Kitsa, please enter the Trial ID.",
          {
            type: "suggestion",
            suggestions: ["NCT02760030", "Did not run"],
          },
        ],
        isUser: false,
        timestamp: new Date(),
        showTyping: true,
      };
      setChatHistory([initialMessage]);
      setConversationStep("waiting_for_trial_id");
    }
  }, [chatHistory.length]);

  // Handle typing completion timing
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    chatHistory.forEach((message, messageIndex) => {
      if (message.showTyping && !typingComplete[messageIndex]) {
        const textItems = message.response.filter(
          (item) => typeof item === "string"
        ) as string[];
        const fullText = textItems.join("\n\n");
        const textLength = fullText.length;
        const typingDuration = Math.max(3000, textLength * 25);

        const timer = setTimeout(() => {
          setTypingComplete((prev) => ({
            ...prev,
            [messageIndex]: true,
          }));
        }, typingDuration);

        timers.push(timer);
      }
    });

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [chatHistory, typingComplete]);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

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
      timestamp: new Date(),
    };

    // Choose appropriate thinking message based on conversation step
    let thinkingText = "Thinking...";
    if (conversationStep === "waiting_for_trial_id") {
      thinkingText =
        query.toLowerCase() === "no"
          ? "Understanding..."
          : "Retrieving trial information...";
    } else if (conversationStep === "waiting_for_scenario") {
      thinkingText = "Fetching scenario details...";
    } else if (conversationStep === "waiting_for_confirmation") {
      thinkingText = "Generating protocol...";
    }

    // Add thinking message immediately
    const thinkingMessage: ChatMessage = {
      query: "",
      response: [{ type: "loading", message: thinkingText }],
      isUser: false,
      timestamp: new Date(),
    };

    setChatHistory((prev) => [...prev, userMessage, thinkingMessage]);

    // Handle different conversation steps after thinking delay
    setTimeout(() => {
      setChatHistory((prev) => prev.slice(0, -1)); // Remove thinking message
      handleAgentResponse(query);
    }, 1500);

    setQuery("");
  };

  const handleAgentResponse = (userQuery: string) => {
    let agentMessage: ChatMessage;

    switch (conversationStep) {
      case "waiting_for_trial_id":
        if (userQuery.toLowerCase() === "no" || userQuery === "Did not run") {
          agentMessage = {
            query: "",
            response: [
              "I understand you haven't run a Protocol Feasibility analysis yet.",
              "To create a comprehensive Study Protocol, I recommend running a Protocol Feasibility analysis first. This will provide the necessary foundation for generating an accurate protocol.",
              "Please run a Protocol Feasibility analysis and return with the Trial ID when ready.",
            ],
            isUser: false,
            timestamp: new Date(),
            showTyping: true,
          };
          setConversationStep("workflow_stopped");
        } else {
          // Assume it's a trial ID
          setSelectedTrialId(userQuery);
          agentMessage = {
            query: "",
            response: [
              `Thank you. Let me retrieve information for Trial ID ${userQuery}.`,
              "I found the trial. Please select the scenario you'd like to generate the protocol for:",
              {
                type: "scenario_options",
                options: ["1", "2", "3"],
              },
            ],
            isUser: false,
            timestamp: new Date(),
            showTyping: true,
          };
          setConversationStep("waiting_for_scenario");
        }
        setChatHistory((prev) => [...prev, agentMessage]);
        break;

      case "workflow_stopped":
        // Check if user provided a trial ID (assuming trial IDs start with "NCT" or are alphanumeric)
        if (
          userQuery.trim().length > 0 &&
          (userQuery.startsWith("NCT") ||
            /^[A-Za-z0-9]+$/.test(userQuery.trim()))
        ) {
          // Treat as trial ID and proceed with workflow
          setSelectedTrialId(userQuery);
          agentMessage = {
            query: "",
            response: [
              `Thank you. Let me retrieve information for Trial ID ${userQuery}.`,
              "I found the trial. Please select the scenario you'd like to generate the protocol for:",
              {
                type: "scenario_options",
                options: ["1", "2", "3"],
              },
            ],
            isUser: false,
            timestamp: new Date(),
            showTyping: true,
          };
          setConversationStep("waiting_for_scenario");
        } else {
          // Still no valid trial ID provided
          agentMessage = {
            query: "",
            response: [
              "Please complete a Protocol Feasibility analysis first, then return with your Trial ID to generate a Study Protocol.",
            ],
            isUser: false,
            timestamp: new Date(),
            showTyping: true,
          };
        }
        setChatHistory((prev) => [...prev, agentMessage]);
        break;

      case "waiting_for_scenario":
        setSelectedScenario(userQuery);

        // First show fetching message
        const fetchingMessage: ChatMessage = {
          query: "",
          response: [
            `Got it. Fetching details for Scenario ${userQuery}...`,
            "Here is the study information:",
          ],
          isUser: false,
          timestamp: new Date(),
          showTyping: true,
        };

        setChatHistory((prev) => [...prev, fetchingMessage]);

        // Then after a delay, show the trial information
        setTimeout(() => {
          const trialInfoMessage: ChatMessage = {
            query: "",
            response: [
              {
                type: "trial_info",
                trialId: selectedTrialId,
                phase: "Phase II",
                title:
                  "Endocrine Therapy Fulvestrant & Palbociclib or Aromatase Inhibitor Therapy in Treating Older Patients with Hormone Responsive Breast Cancer That Cannot Be Removed by Surgery",
                conditions:
                  "Estrogen Receptor and/or Progesterone Receptor Positive, HER2/Neu Negative, Stage IA Breast Cancer, Stage IB Breast Cancer, Stage IIA Breast Cancer, Stage IIB Breast Cancer, Stage IIIA Breast Cancer, Stage IIIB Breast Cancer, Stage IIIC Breast Cancer",
                primaryObjectives:
                  "I. To determine treatment failure-free survival (TFFS) rate at one year of combination therapy with pure estrogen antagonist, fulvestrant and cyclin-dependent kinase (CDK) inhibitor, palbociclib as primary endocrine therapy in patients 70 years or older with newly diagnosed non-metastatic hormone receptor positive, human epidermal growth factor receptor 2 (HER-2) negative breast cancer.",
                secondaryObjectives:
                  "I. To determine 1- and 2-year progression free survival. II. To determine safety and toxicity of this combination in the population of patients 70 years or older. II. To determine whether longitudinal changes in geriatric assessment measures correlate with tolerability of this regimen.",
                background:
                  "This phase II clinical trial studies how well fulvestrant and palbociclib works in treating older patients with breast cancer that responds to hormone treatment (hormone responsive) that cannot be removed by surgery. Estrogen can cause the growth of estrogen-receptor-positive breast cancer cells. Hormone therapy using fulvestrant may fight estrogen-receptor-positive breast cancer by blocking the use of estrogen by the tumor cells. Palbociclib may stop the growth of tumor cells by blocking some of the enzymes needed for cell growth. Giving fulvestrant together with palbociclib may be an effective treatment for hormone responsive breast cancer.",
                rationale:
                  "Phase II Trial of Primary Endocrine Therapy with Combination of Fulvestrant or an Aromatase Inhibitor and Palbociclib in Elderly Patients with Hormone Responsive Breast Cancer Who Have Inoperable Tumor or Operable Tumor but Cannot Undergo Surgery Due to Frailty or Who Refuse Surgery",
                targetDemographic:
                  "Older Patients with Hormone Responsive Breast Cancer",
                inclusionCriteria: [
                  "Newly diagnosed invasive, estrogen receptor (ER) and/or progesterone receptor (PR)-positive, HER2 negative breast cancer; ER-and/or PR-positive breast cancer is defined by > 10% staining by immunohistochemistry",
                  "Patients must be vulnerable or frail by Balducci Criteria or the patient is refusing breast surgery; vulnerable patients are defined as those with dependence in some instrumental activities of daily living, well controlled co-morbidities, and early symptoms of geriatric syndrome; frail patients are defined as those with three or more co-morbidities, dependence in one or more activities of daily living, or a clinically significant geriatric syndrome; geriatric syndromes include: dementia, delirium, incontinence (fecal and/or urinary), osteoporosis or spontaneous fractures, polypharmacy, visual/hearing impairment, sarcopenia and neglect or abuse",
                  "The patient's refusal to proceed with curative breast surgery has to be documented by the surgeon's and medical oncologist's note",
                  "Absolute neutrophil count (ANC) > 1000/uL",
                  "Platelets > 75,000/L",
                  "Serum creatinine 1.5 X institutional upper limit of normal (ULN)",
                  "Total bilirubin < 1.5 X ULN",
                  "Aspartate aminotransferase (AST)/alanine aminotransferase (ALT) 2.5 ULN",
                  "Ability to understand and the willingness to sign a written informed consent document",
                ],
                exclusionCriteria: [
                  "Prior aromatase inhibitor therapy",
                  "Evidence of distant metastases",
                  "Psychiatric illness, which would prevent the patient from giving informed consent",
                  "Patients receiving strong inducers or inhibitors of cytochrome P450 3A4 (CYP3A4)",
                ],
                relevantTrials: [
                  "NCT01788839",
                  "NCT02264678",
                  "NCT01174121",
                  "NCT04482309",
                  "NCT04379596",
                  "NCT04606446",
                  "NCT04686305",
                  "NCT05048797",
                  "NCT05152147",
                  "NCT05161195",
                ],
              },
              "Would you like to update any of this information before generating the protocol?",
              {
                type: "suggestion",
                suggestions: ["Yes", "No"],
              },
            ],
            isUser: false,
            timestamp: new Date(),
            showTyping: false,
          };

          setChatHistory((prev) => [...prev, trialInfoMessage]);
          setConversationStep("waiting_for_confirmation");
        }, 2000);
        break;

      case "waiting_for_confirmation":
        if (userQuery.toLowerCase() === "no") {
          // Start processing - single message that will be updated
          agentMessage = {
            query: "",
            response: [
              "Thank you for confirming. I'll now generate your comprehensive Study Protocol document.",
              {
                type: "loading",
                message: "Generating your protocol now...",
              },
            ],
            isUser: false,
            timestamp: new Date(),
            showTyping: true,
          };

          setChatHistory((prev) => [...prev, agentMessage]);
          setConversationStep("processing");

          // Simulate processing time and then update the same message
          setTimeout(() => {
            setChatHistory((prev) => {
              const updatedHistory = [...prev];
              const lastMessageIndex = updatedHistory.length - 1;

              // Update the last message to replace loading with document
              updatedHistory[lastMessageIndex] = {
                ...updatedHistory[lastMessageIndex],
                response: [
                  "Thank you for confirming. I'll now generate your comprehensive Study Protocol document.",
                  "Excellent! I've generated your complete Study Protocol document based on your trial information and requirements.",
                  {
                    type: "document",
                    fileName: `${selectedTrialId} - Study Protocol.docx`,
                    fileSize: "3.2 MB",
                  },
                  "If you'd like to revise any section, regenerate a specific part, or understand the rationale behind the content, just let me know.",
                ],
                showTyping: false, // Don't animate this update
              };
              return updatedHistory;
            });
            setConversationStep("protocol_ready");
          }, 6000);
        } else {
          agentMessage = {
            query: "",
            response: [
              "I understand you'd like to make updates to the trial information. Please tell me which sections you'd like to modify and I'll help you update them.",
            ],
            isUser: false,
            timestamp: new Date(),
            showTyping: true,
          };
          setChatHistory((prev) => [...prev, agentMessage]);
          setConversationStep("waiting_for_confirmation");
        }
        break;

      default:
        agentMessage = {
          query: "",
          response: [
            "I'm here to help with your protocol writing needs. How can I assist you further?",
          ],
          isUser: false,
          timestamp: new Date(),
          showTyping: true,
        };
        setChatHistory((prev) => [...prev, agentMessage]);
        break;
    }
  };

  const handleDownloadDocument = () => {
    // Simulate download
    const donwloadFileName = `${selectedTrialId}_Protocol.docx`;
    const element = document.createElement("a");
    element.href = `/data/${donwloadFileName}`; // Adjust path as needed
    element.download = donwloadFileName;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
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
              alt="U"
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

  const renderResponseItem = (
    item: ResponseItem,
    index: number,
    message: ChatMessage,
    messageIndex: number
  ) => {
    // Handle typing animation for text items
    if (typeof item === "string") {
      if (message.showTyping && index === 0) {
        const textItems = message.response.filter(
          (item) => typeof item === "string"
        ) as string[];
        const fullText = textItems.join("\n\n");

        return (
          <div key={index}>
            <TypeAnimation
              sequence={[fullText]}
              wrapper="div"
              speed={70}
              style={{ whiteSpace: "pre-line" }}
              cursor={false}
              repeat={0}
              omitDeletionAnimation={true}
            />
          </div>
        );
      } else if (message.showTyping && index > 0 && typeof item === "string") {
        return null;
      } else {
        return (
          <p key={index} className={`${index > 0 ? "mt-3" : ""}`}>
            {item}
          </p>
        );
      }
    }

    // Handle non-text response items - show them after typing is complete or if typing is disabled
    if (message.showTyping && !typingComplete[messageIndex]) {
      return null;
    }

    switch (item.type) {
      case "scenario_options":
        return (
          <div key={index} className="mt-3 space-y-2">
            <p className="text-sm font-medium text-foreground">Options:</p>
            {item.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleSuggestionClick(option)}
                className="block w-full text-left bg-primary/5 hover:bg-primary/10 text-primary px-3 py-2 rounded-lg text-sm transition-colors border border-primary/20"
              >
                {option}
              </button>
            ))}
          </div>
        );

      case "trial_info":
        return (
          <div
            key={index}
            className="mt-4 bg-background border border-border rounded-lg p-4"
          >
            <div className="space-y-4">
              <div>
                <strong>Trial:</strong> {item.trialId}
                <br />
                <strong>Trial Phase:</strong> {item.phase}
                <br />
                <strong>Trial Title:</strong> {item.title}
                <br />
                <strong>Conditions:</strong> {item.conditions}
              </div>

              <div>
                <strong>Primary Objectives:</strong>
                <br />
                {item.primaryObjectives}
              </div>

              <div>
                <strong>Secondary Objectives:</strong>
                <br />
                {item.secondaryObjectives}
              </div>

              <div>
                <strong>Background Scientific Information:</strong>
                <br />
                {item.background}
              </div>

              <div>
                <strong>Trial Rationale:</strong>
                <br />
                {item.rationale}
              </div>

              <div>
                <strong>Target Demographic:</strong>
                <br />
                {item.targetDemographic}
              </div>

              <div>
                <strong>Inclusion Criteria:</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  {item.inclusionCriteria.map((criteria, i) => (
                    <li key={i} className="text-sm">
                      {criteria}
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <strong>Exclusion Criteria:</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  {item.exclusionCriteria.map((criteria, i) => (
                    <li key={i} className="text-sm">
                      {criteria}
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <strong>Relevant Existing Clinical Trials:</strong>
                <br />
                <div className="mt-2 text-sm">
                  {item.relevantTrials.join(", ")}
                </div>
              </div>
            </div>
          </div>
        );

      case "suggestion":
        return (
          <div key={index} className="mt-3 space-y-2">
            {item.suggestions.map((suggestion, i) => (
              <button
                key={i}
                onClick={() => handleSuggestionClick(suggestion)}
                className="block w-full text-left bg-primary/5 hover:bg-primary/10 text-primary px-3 py-2 rounded-lg text-sm transition-colors border border-primary/20"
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
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
              <div
                className="w-2 h-2 bg-primary rounded-full animate-bounce"
                style={{ animationDelay: "0.1s" }}
              ></div>
              <div
                className="w-2 h-2 bg-primary rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></div>
            </div>
            <span className="text-muted-foreground italic">{item.message}</span>
          </div>
        );

      case "document":
        return (
          <div key={index} className="mt-3">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded">
                    <svg
                      className="w-5 h-5 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium text-green-800">
                      {item.fileName}
                    </div>
                    <div className="text-sm text-green-600">
                      {item.fileSize}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleDownloadDocument}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Download
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="container mx-auto py-2 md:py-4 px-4 md:px-6 flex flex-col"
      style={{ height: "calc(100vh - 64px)" }}
    >
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-card py-2">
        <h1 className="text-xl md:text-2xl leading-[1.4] text-foreground font-semibold">
          Protocol Agent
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
                        <div className="bg-primary text-white p-3 rounded-l-2xl rounded-tr-2xl rounded-br-sm max-w-xs md:max-w-md">
                          {chat.query}
                        </div>
                        <div className="ml-2 mt-1">
                          <div className="h-8 w-8 overflow-hidden rounded-md bg-primary text-white flex items-center justify-center">
                            {renderUserAvatar()}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground text-right mt-1">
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
                              alt="Protocol Writing Agent"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                        <div className="bg-background text-foreground p-3 rounded-r-2xl rounded-tl-2xl rounded-bl-sm shadow-sm max-w-2xl">
                          {chat.response.map((item, index) =>
                            renderResponseItem(item, index, chat, chatIndex)
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground ml-10 mt-1">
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
        <div className="border border-border rounded-3xl shadow-sm bg-card flex-shrink-0">
          <div className="px-4 pt-3">
            <input
              type="text"
              className="w-full border-none outline-none text-sm text-foreground placeholder-muted-foreground"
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
              <button className="text-muted-foreground mr-3 text-xl">+</button>
              <button className="text-muted-foreground">•••</button>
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
  );
}
