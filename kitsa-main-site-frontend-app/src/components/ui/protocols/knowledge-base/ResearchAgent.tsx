"use client";

import { useState, useRef, useEffect } from "react";
import {
  SendOutlined,
  CheckOutlined,
  PlusOutlined,
  MenuOutlined,
  FullscreenOutlined,
  TableOutlined,
} from "@ant-design/icons";

// project imports
import { ConversationHistoryItem } from "@/types/protocol-agent";
import MainCard from "@/components/ui/MainCard";
import ConversationSidebar from "../chat/ChatLeftSidebar";

interface ResearchResult {
  id: number;
  document_name: string;
  url: string;
  in_kb: boolean;
  is_active: boolean;
}

const mockData: ResearchResult[] = [
  {
    id: 1,
    document_name:
      "Role of glucagon-like peptide-1 receptor agonists in Alzheimer's disease and Parkinson's disease",
    in_kb: false,
    is_active: true,
    url: "https://jbiomedsci.biomedcentral.com/articles/10.1186/s12929-024-01090-x",
  },
  {
    id: 2,
    document_name:
      "Evaluating the effects of the novel GLP-1 analogue liraglutide in Alzheimer's disease: study protocol for a randomised controlled trial (ELAD study)",
    in_kb: true,
    is_active: true,
    url: "https://research-information.bris.ac.uk/ws/portalfiles/portal/205792620/document_14_.pdf",
  },
  {
    id: 3,
    document_name:
      "GLP-1 and Underlying Beneficial Actions in Alzheimer's Disease, Hypertension, and NASH",
    in_kb: false,
    is_active: true,
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8450670/",
  },
  {
    id: 4,
    document_name:
      "Identifying Potential Effects of Liraglutide on Degenerative Changes",
    in_kb: false,
    is_active: true,
    url: "https://clinicaltrials.gov/study/NCT01469351",
  },
  {
    id: 5,
    document_name: `GLP-1's role in neuroprotection: a systematic review`,
    in_kb: false,
    is_active: true,
    url: "https://pubmed.ncbi.nlm.nih.gov/30938196/",
  },
  {
    id: 6,
    document_name: "GLP-1 DRUG LIRAGLUTIDE MAY PROTECT AGAINST DEMENTIA",
    in_kb: false,
    is_active: true,
    url: "https://aaic.alz.org/downloads2024/AAIC-2024-GLP-1-Ph2-trial.pdf",
  },
  {
    id: 7,
    document_name: "GLP-1 Receptor Agonists",
    in_kb: false,
    is_active: true,
    url: "https://www.alzdiscovery.org/uploads/cognitive_vitality_media/GLP-1-Receptor-Agonists-Cognitive-Vitality-For-Researchers.pdf",
  },
  {
    id: 8,
    document_name:
      "Glucagon-like peptide-1 receptor agonists for major neurocognitive disorders",
    in_kb: false,
    is_active: true,
    url: "https://jnnp.bmj.com/content/early/2025/04/10/jnnp-2024-335593",
  },
  {
    id: 9,
    document_name: "GLP-1 programs the neurovascular landscape",
    in_kb: false,
    is_active: true,
    url: "https://www.cell.com/cell-metabolism/abstract/S1550-4131(24)00367-X",
  },
  {
    id: 10,
    document_name:
      "All GLP-1 Agonists Should, Theoretically, Cure Alzheimer's Dementia but Dulaglutide Might Be More Effective Than the Others ",
    in_kb: false,
    is_active: true,
    url: "https://www.mdpi.com/2077-0383/13/13/3729",
  },
];

// Mock conversation history data
const mockConversations: ConversationHistoryItem[] = [
  {
    conversation_id: 1,
    title: "GLP-1 Agonists Research",
    message_count: 6,
    last_updated: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    conversation_id: 2,
    title: "Liraglutide Safety Profile",
    message_count: 4,
    last_updated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    conversation_id: 3,
    title: "505(b)(2) Precedents",
    message_count: 8,
    last_updated: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const createTimestamp = (minutesAgo: number) => {
  const now = new Date();
  return new Date(now.getTime() - minutesAgo * 60 * 1000);
};

const ResearchAgentTab = () => {
  const [query, setQuery] = useState("");
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<number>(1);
  const [conversations] =
    useState<ConversationHistoryItem[]>(mockConversations);

  const [chatHistory, setChatHistory] = useState([
    {
      query: "",
      response: [
        "Hello! I'm your Research Assistant, designed to build a comprehensive knowledge base for your liraglutide Alzheimer's trial. I can search and analyze medical literature, clinical trial protocols, study results, and clinical study reports to create a contextual database that will inform every section of your protocol.",
        "I'll organize findings by relevance to your specific indication, mechanism of action, and regulatory pathway.",
        "What aspects of liraglutide in Alzheimer's should I prioritize in my research?",
        {
          type: "suggestion",
          suggestions: [],
        },
      ],
      isUser: false,
      timestamp: createTimestamp(45),
    },
    {
      query:
        "I need to understand the landscape of GLP-1 receptor agonists in neurodegenerative diseases, especially any existing data on liraglutide in cognitive impairment or Alzheimer's. Also find similar 505(b)(2) successful applications.",
      response: [],
      isUser: true,
      timestamp: createTimestamp(44),
    },
    {
      query: "",
      response: [
        "I'll conduct a systematic search across multiple sources. Let me build your knowledge base:",
        "",
        "**DIRECT LIRAGLUTIDE ALZHEIMER'S DATA:**",
        "",
        "Clinical Trials Identified:",
        "• ELAD Trial (NCT01843075) - Phase 2b, n=206, 12 months, Novo Nordisk",
        "  Primary: Change in cerebral glucose metabolic rate (18F-FDG-PET)",
        "  Results: Prevented decline in brain glucose metabolism (p<0.0001)",
        "  Publication: Femminella et al., Brain 2019;142(5):1312-1329",
        "",
        "• Liraglutide in AD Trial (NCT01469351) - Phase 2, n=38, 6 months",
        "  Showed improved cerebral glucose metabolism",
        "  Publication: Gejl et al., Frontiers in Aging Neuroscience 2016",
        "",
        "**RELATED GLP-1 TRIALS IN NEURODEGENERATION:**",
        "• Exenatide in Parkinson's (NCT01971242) - Positive Phase 2 results",
        "  Athauda et al., Lancet 2017 - showed motor improvement",
        "  Key insight: Blood-brain barrier penetration confirmed",
        "",
        "• Semaglutide AD Trials (EVOKE/EVOKE Plus) - Ongoing Phase 3",
        "  NCT04777396, NCT04777409 - Using CDR-SB at 52 weeks",
        "  Target n=3,700 patients - largest GLP-1 AD program",
        "",
        "**505(b)(2) PRECEDENTS ANALYZED:**",
        "• Namenda XR (memantine) - Successful 505(b)(2) for Alzheimer's",
        "  Leveraged original Namenda safety data, Required only one pivotal trial",
        "",
        "• Rytary (carbidopa/levodopa) - 505(b)(2) for Parkinson's",
        "  Referenced Sinemet safety database",
        {
          type: "suggestion",
          suggestions: [],
        },
      ],
      isUser: false,
      timestamp: createTimestamp(43),
    },
    {
      query:
        "Excellent. What dose-related information should inform our protocol design? Are there any safety signals specific to elderly or cognitively impaired populations?",
      response: [],
      isUser: true,
      timestamp: createTimestamp(25),
    },
    {
      query: "",
      response: [
        "I've analyzed dosing and safety data across populations. Here's the synthesized findings:",
        "",
        "**DOSE OPTIMIZATION INSIGHTS:**",
        "",
        "Liraglutide Dosing in Special Populations:",
        "• Standard doses: 1.8mg (diabetes), 3.0mg (obesity)",
        "• ELAD trial: Used 1.8mg with slower titration (6 weeks vs 4 weeks)",
        "• Elderly-specific PK data (SCALE-Obesity subset):",
        "  Ages 65-74: No dose adjustment needed",
        "  Ages ≥75: Limited data, consider slower titration",
        "  Publication: Pi-Sunyer et al., NEJM 2015;373:11-22",
        "",
        "**SAFETY PROFILE IN RELEVANT POPULATIONS:**",
        "",
        "Elderly/Cognitive Impairment Specific Findings:",
        "• Gastrointestinal tolerability:",
        "  26% nausea in ELAD vs 40% in younger populations",
        "  Slower titration (weekly 0.3mg increases) improved tolerance",
        "  Consider prophylactic antiemetics in protocol",
        "",
        "• Hypoglycemia risk:",
        "  <2% in non-diabetic elderly (ELAD data)",
        "  No severe hypoglycemia reported",
        "  Monitor if concurrent AD medications affect glucose",
        "",
        "• Weight loss considerations:",
        "  Mean 3.1kg loss in ELAD trial",
        "  Include nutritional monitoring given AD-related weight loss",
        "  Exclude patients with BMI <20",
        "",
        "**DRUG INTERACTIONS DATABASE:**",
        "",
        "Common AD Medications Analyzed:",
        "• Cholinesterase inhibitors: No PK interactions identified",
        "• Memantine: No interaction (different clearance pathways)",
        "• Antipsychotics: Monitor for additive GI effects",
        "• SSRIs: Theoretical serotonin syndrome risk (very rare)",
        "",
        "**KNOWLEDGE BASE SUMMARY:**",
        "",
        "I've compiled 47 relevant publications, 12 clinical trial protocols, and 6 regulatory precedents into your searchable database. Key categories include:",
        "",
        "• Mechanism/Rationale (15 papers on GLP-1 neuroprotection)",
        "• Clinical Evidence (8 trials with cognitive/functional endpoints)",
        "• Safety Database (>10,000 patient-years in elderly)",
        "• Regulatory Precedents (6 successful 505(b)(2) CNS applications)",
        "• Competitive Intelligence (4 ongoing GLP-1 AD programs)",
        "",
        "This knowledge base is now available to all protocol section agents.",
        {
          type: "suggestion",
          suggestions: [],
        },
      ],
      isUser: false,
      timestamp: createTimestamp(24),
    },
    {
      query: "No thanks, that would be all.",
      response: [],
      isUser: true,
      timestamp: createTimestamp(5),
    },
    {
      query: "",
      response: [
        "Perfect! Your comprehensive liraglutide Alzheimer's knowledge base is complete and ready for protocol development.",
        "The research database includes all critical data points for mechanism justification, dose selection, safety monitoring, and regulatory strategy.",
        "This foundation will inform every section of your protocol from background through statistical analysis.",
        {
          type: "suggestion",
          suggestions: [],
        },
      ],
      isUser: false,
      timestamp: createTimestamp(4),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMessage = {
      query: query,
      response: [],
      isUser: true,
      timestamp: new Date(),
    };

    setChatHistory((prev) => [...prev, userMessage]);
    setQuery("");
  };

  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return "Today";
    } else if (diffDays === 2) {
      return "Yesterday";
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const handleSelectConversation = (conversation: ConversationHistoryItem) => {
    setCurrentConversationId(conversation.conversation_id);
    setMobileMenuOpen(false);
    // In a real implementation, you would load the conversation messages here
  };

  const handleNewChat = () => {
    // In a real implementation, you would create a new conversation here
    console.log("Creating new chat");
  };

  const formatText = (text: string) => {
    if (!text || typeof text !== "string") return text;

    if (
      text === "TABLE_START" ||
      text === "TABLE_END" ||
      text === "SCHEMA_BLOCK_START" ||
      text === "SCHEMA_BLOCK_END"
    ) {
      return null;
    }

    // Handle markdown bold formatting (**text**)
    if (text.includes("**")) {
      const parts = text.split("**");
      if (parts.length >= 3) {
        return (
          <div className="mb-1">
            {parts.map((part, index) => {
              if (index % 2 === 1) {
                // Odd indices are the bold text (between **)
                return (
                  <span key={index} className="font-bold text-gray-800">
                    {part}
                  </span>
                );
              } else {
                // Even indices are regular text
                return part;
              }
            })}
          </div>
        );
      }
    }

    if (text.includes("|") && text.includes("-")) {
      const lines = text.split("\n").filter((line) => line.trim());
      if (lines.length > 0 && lines[0].includes("|")) {
        return (
          <div className="my-2 overflow-auto">
            <table className="border-collapse w-full text-sm">
              {lines.map((line, index) => {
                if (line.includes("---")) return null;
                const cells = line.split("|").map((cell) => cell.trim());
                return (
                  <tr key={index}>
                    {cells.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className={`border border-gray-200 p-2 ${
                          index === 0 ? "bg-gray-50 font-semibold" : "bg-white"
                        } ${
                          cell.toLowerCase() === "x"
                            ? "text-center"
                            : "text-left"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </table>
          </div>
        );
      }
    }

    if (text.trim().startsWith("○")) {
      return (
        <div className="flex items-start mb-0.5 ml-4">
          <div className="flex-1 text-sm leading-relaxed">
            {text.substring(1).trim()}
          </div>
        </div>
      );
    }

    if (text.trim().startsWith("  ○")) {
      return (
        <div className="flex items-start mb-0.5 ml-6">
          <div className="flex-1 text-sm leading-relaxed">
            {text.substring(3).trim()}
          </div>
        </div>
      );
    }

    if (text.startsWith("•")) {
      return (
        <div className="flex items-start mb-0.5 ml-2">
          <span className="mr-1 text-gray-800 text-sm">•</span>
          <div className="flex-1 text-sm leading-relaxed">
            {text.substring(1).trim()}
          </div>
        </div>
      );
    }

    const numberedMatch = text.match(/^(\d+)\.\s*(.+)/);
    if (numberedMatch) {
      return (
        <div className="flex items-start mb-0.5 ml-2">
          <span className="mr-1 font-semibold text-gray-800 text-sm min-w-[20px]">
            {numberedMatch[1]}.
          </span>
          <div className="flex-1 text-sm leading-relaxed">
            {numberedMatch[2]}
          </div>
        </div>
      );
    }

    if (text === text.toUpperCase() && text.length > 5) {
      return (
        <div
          className={`font-bold text-gray-800 text-sm mb-1 ${
            text.includes("SECONDARY") ||
            text.includes("EXPLORATORY") ||
            text.includes("ADAPTIVE") ||
            text.includes("TRIAL")
              ? "mt-2"
              : "mt-1"
          }`}
        >
          {text}
        </div>
      );
    }

    return (
      <div className="text-sm leading-relaxed mb-1 text-gray-700">{text}</div>
    );
  };

  const renderMessage = (chat: any, index: number) => {
    if (chat.isUser) {
      return chat.query;
    }

    const processedResponse = [];
    let i = 0;
    while (i < chat.response.length) {
      const item = chat.response[i];

      if (item === "TABLE_START") {
        const tableRows = [];
        i++;
        while (i < chat.response.length && chat.response[i] !== "TABLE_END") {
          if (chat.response[i].includes("|")) {
            tableRows.push(chat.response[i]);
          }
          i++;
        }
        i++;

        if (tableRows.length > 0) {
          processedResponse.push({
            type: "table",
            rows: tableRows,
          });
        }
      } else if (item === "SCHEMA_BLOCK_START") {
        const schemaLines = [];
        i++;
        while (
          i < chat.response.length &&
          chat.response[i] !== "SCHEMA_BLOCK_END"
        ) {
          schemaLines.push(chat.response[i]);
          i++;
        }
        i++;

        if (schemaLines.length > 0) {
          processedResponse.push({
            type: "schema",
            lines: schemaLines,
          });
        }
      } else {
        processedResponse.push(item);
        i++;
      }
    }

    return (
      <>
        {processedResponse.map((item, i) => {
          if (typeof item === "string") {
            if (item.trim() === "") {
              return <div key={i} className="h-2" />;
            }
            return <div key={i}>{formatText(item)}</div>;
          }
          if (typeof item === "object" && item.type === "suggestion") {
            return (
              <div key={i} className="mt-2">
                {item.suggestions.map((suggestion: string, j: number) => (
                  <div
                    key={j}
                    className="block w-full text-left bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-sm border border-blue-200 mt-2 cursor-default"
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            );
          }
          if (typeof item === "object" && item.type === "table") {
            return (
              <div key={i} className="my-2 overflow-auto">
                <table className="border-collapse w-full text-sm border-2 border-blue-500">
                  {item.rows.map((row: string, rowIndex: number) => {
                    const cells = row
                      .split("|")
                      .map((cell: string) => cell.trim());
                    return (
                      <tr key={rowIndex}>
                        {cells.map((cell: string, cellIndex: number) => (
                          <td
                            key={cellIndex}
                            className={`border border-blue-500 p-1 ${
                              rowIndex === 0
                                ? "bg-blue-50 text-blue-800 font-semibold"
                                : "bg-white text-gray-700"
                            } ${
                              cell.toLowerCase() === "x"
                                ? "text-center"
                                : "text-left"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </table>
              </div>
            );
          }
          if (typeof item === "object" && item.type === "schema") {
            return (
              <div
                key={i}
                className="my-2 bg-gray-800 text-gray-100 p-4 rounded-lg font-mono text-xs leading-relaxed border border-gray-600 whitespace-pre overflow-x-auto"
              >
                {item.lines.map((line: string, lineIndex: number) => (
                  <div key={lineIndex}>{line}</div>
                ))}
              </div>
            );
          }
          return null;
        })}
      </>
    );
  };

  return (
    <div className="flex relative border-t">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar - Chat History */}
      {!leftSidebarCollapsed && (
        <ConversationSidebar
          conversations={mockConversations}
          leftSidebarCollapsed={leftSidebarCollapsed}
          mobileMenuOpen={mobileMenuOpen}
          onSelectConversation={(item: ConversationHistoryItem) => {}}
          setLeftSidebarCollapsed={setLeftSidebarCollapsed}
          setMobileMenuOpen={setMobileMenuOpen}
          currentConversationId={currentConversationId}
          setShowStartModal={(value: boolean) => {}}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex">
        {/* Mobile Header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between p-3 bg-white border-b">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <MenuOutlined className="text-xl" />
          </button>
          <div className="w-10" />
        </div>

        {/* Chat Container - Left Side */}
        <div
          className={`flex-1 ${
            !leftSidebarCollapsed && "border-l"
          } border-r border-gray-200`}
        >
          <div
            className={`${
              leftSidebarCollapsed ? "p-2" : "p-3 pt-4"
            } border-b bg-white`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <button
                  onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                  title={
                    leftSidebarCollapsed
                      ? "Show Conversations"
                      : "Hide Conversations"
                  }
                >
                  {leftSidebarCollapsed ? (
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="32" height="32" rx="6.4" fill="#F0F7FF" />
                      <path
                        d="M15.9993 11.0003V7.66699H12.666M18.4993 15.167V16.8337M7.66602 16.0003H9.33268M22.666 16.0003H24.3327M13.4993 15.167V16.8337M22.666 19.3337C22.666 19.7757 22.4904 20.1996 22.1779 20.5122C21.8653 20.8247 21.4414 21.0003 20.9993 21.0003H13.356C12.914 21.0004 12.4902 21.1761 12.1777 21.4887L10.3427 23.3237C10.2599 23.4064 10.1545 23.4627 10.0398 23.4856C9.92499 23.5084 9.80604 23.4967 9.69794 23.4519C9.58983 23.4071 9.49743 23.3313 9.43242 23.234C9.36741 23.1367 9.3327 23.0223 9.33268 22.9053V12.667C9.33268 12.225 9.50828 11.801 9.82084 11.4885C10.1334 11.1759 10.5573 11.0003 10.9993 11.0003H20.9993C21.4414 11.0003 21.8653 11.1759 22.1779 11.4885C22.4904 11.801 22.666 12.225 22.666 12.667V19.3337Z"
                        stroke="#0057C2"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <FullscreenOutlined />
                  )}
                </button>
                <span>Conversation with Agent</span>
              </div>
            </div>
          </div>
          <MainCard className="shadow-none border-0 rounded-none overflow-hidden p-4">
            <div className="overflow-hidden">
              {/* Chat Container */}
              <div className="flex flex-col h-[calc(100vh-380px)] min-h-[400px] overflow-hidden bg-white">
                {/* Messages Container */}
                <div className="flex-grow overflow-auto p-4">
                  {chatHistory.map((chat, index) => (
                    <div
                      key={index}
                      className="flex flex-row justify-start mb-4"
                    >
                      {!chat.isUser && (
                        <div className="mr-2 mt-1">
                          <div className="w-8 h-8 flex rounded items-center justify-center overflow-hidden">
                            <img
                              src="/images/Logo/logo-small.png"
                              alt="Agent"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}
                      <div className="flex-1">
                        <div
                          className={`flex ${
                            chat.isUser ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`px-3 py-2 max-w-[80%] w-fit rounded-2xl ${
                              chat.isUser
                                ? "bg-blue-500 text-white rounded-br-sm"
                                : "bg-gray-100 text-gray-800 rounded-bl-sm"
                            } shadow-none border-none`}
                          >
                            <div className="whitespace-pre-line leading-relaxed text-sm">
                              {renderMessage(chat, index)}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`block mt-1 text-gray-500 text-xs ${
                            chat.isUser ? "text-right" : "ml-0"
                          }`}
                        >
                          {formatTimestamp(chat.timestamp)}
                        </div>
                      </div>
                      {chat.isUser && (
                        <div className="ml-2 mt-1">
                          <div className="h-8 w-8 overflow-hidden rounded-md bg-blue-500 text-white flex items-center justify-center">
                            <span className="text-sm font-medium">U</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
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
                        <SendOutlined className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </MainCard>
        </div>

        {/* Research Results Table - Right Side */}
        <div className="flex-1">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-3 pt-4">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <TableOutlined />
              </button>
              <span>Relevant Research Results</span>
            </div>
          </div>
          <MainCard border={true} className="p-6">
            <div className="overflow-hidden h-full">
              <div className="h-[calc(100vh-420px)] min-h-[400px] overflow-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        Document Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        In KB?
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        Active
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        URL
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                          {row.document_name}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                          {row.in_kb && <CheckOutlined />}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                          {row.is_active && <CheckOutlined />}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                          <a
                            href={row.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 hover:underline no-underline"
                          >
                            Link
                          </a>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                          {!row.in_kb && (
                            <div className="flex gap-1">
                              <button className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-100 rounded-full">
                                <PlusOutlined
                                  className="w-4 h-4"
                                  title="add to knowledge base"
                                />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </MainCard>
        </div>
      </div>
    </div>
  );
};

export default ResearchAgentTab;
