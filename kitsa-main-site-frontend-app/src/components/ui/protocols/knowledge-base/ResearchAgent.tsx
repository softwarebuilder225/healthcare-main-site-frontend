"use client";

import { useState, useRef, useEffect } from "react";
import {
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  PlusOutlined,
  MoreOutlined,
} from "@ant-design/icons";

// project imports
import MainCard from "@/components/ui/MainCard";

const mockData = [
  {
    id: 1,
    document_name:
      "Role of glucagon-like peptide-1 receptor agonists in Alzheimer’s disease and Parkinson’s disease",
    source: "Journal of Biomedical Science",
    source_type: "Research Paper",
    url: "https://jbiomedsci.biomedcentral.com/articles/10.1186/s12929-024-01090-x",
  },
  {
    id: 2,
    document_name:
      "Evaluating the effects of the novel GLP-1 analogue liraglutide in Alzheimer’s disease: study protocol for a randomised controlled trial (ELAD study)",
    source: "University of Bristol",
    source_type: "Clinical Trial Protocol",
    url: "https://research-information.bris.ac.uk/ws/portalfiles/portal/205792620/document_14_.pdf",
  },
  {
    id: 3,
    document_name:
      "GLP-1 and Underlying Beneficial Actions in Alzheimer’s Disease, Hypertension, and NASH",
    source: "PubMed",
    source_type: "Research Paper",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8450670/",
  },
  {
    id: 4,
    document_name:
      "Identifying Potential Effects of Liraglutide on Degenerative Changes",
    source: "ClinicalTrials.gov",
    source_type: "ClinicalTrials.gov",
    url: "https://clinicaltrials.gov/study/NCT01469351",
  },
  {
    id: 5,
    document_name: `GLP-1's role in neuroprotection: a systematic review`,
    source: "PubMed",
    source_type: "Research Paper",
    url: "https://pubmed.ncbi.nlm.nih.gov/30938196/",
  },
  {
    id: 6,
    document_name: "GLP-1 DRUG LIRAGLUTIDE MAY PROTECT AGAINST DEMENTIA",
    source: `Alzheimer's Association`,
    source_type: "Press Release",
    url: "https://aaic.alz.org/downloads2024/AAIC-2024-GLP-1-Ph2-trial.pdf",
  },
  {
    id: 7,
    document_name: "GLP-1 Receptor Agonists",
    source: "Alzheimer Drug Discovery Foundation",
    source_type: "Research Paper",
    url: "https://www.alzdiscovery.org/uploads/cognitive_vitality_media/GLP-1-Receptor-Agonists-Cognitive-Vitality-For-Researchers.pdf",
  },
  {
    id: 8,
    document_name:
      "Glucagon-like peptide-1 receptor agonists for major neurocognitive disorders",
    source: "BMJ Journals",
    source_type: "Research Paper",
    url: "https://jnnp.bmj.com/content/early/2025/04/10/jnnp-2024-335593",
  },
  {
    id: 9,
    document_name: "GLP-1 programs the neurovascular landscape",
    source: "Cell.com",
    source_type: "Research Paper",
    url: "https://www.cell.com/cell-metabolism/abstract/S1550-4131(24)00367-X",
  },
  {
    id: 10,
    document_name:
      "All GLP-1 Agonists Should, Theoretically, Cure Alzheimer’s Dementia but Dulaglutide Might Be More Effective Than the Others ",
    source: "MDPI",
    source_type: "Research Paper",
    url: "https://www.mdpi.com/2077-0383/13/13/3729",
  },
];

const createTimestamp = (minutesAgo: number) => {
  const now = new Date();
  return new Date(now.getTime() - minutesAgo * 60 * 1000);
};

const ResearchAgentTab = () => {
  const [query, setQuery] = useState("");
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
    <div className="min-w-[800px]">
      <div className="grid grid-cols-12 gap-4">
        {/* Chat Container - Left Column */}
        <div className="col-span-5">
          <MainCard className="shadow-none border border-gray-200 rounded-2xl overflow-hidden p-4">
            <div className="overflow-hidden">
              {/* Chat Container */}
              <div className="flex flex-col h-[calc(100vh-220px)] min-h-[600px] overflow-hidden bg-white">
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

        {/* Research Results Table - Right Column */}
        <div className="col-span-7">
          <MainCard border={true} className="p-6">
            <div className="overflow-hidden">
              <h5 className="text-md font-semibold text-gray-900 mb-4">
                Relevant Research Results
              </h5>
              <div className="max-h-[500px] overflow-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        Document Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        Source
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                        Source Type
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
                          {row.source}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                          {row.source_type}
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
                          <div className="flex gap-1">
                            <button className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded">
                              <EditOutlined className="w-4 h-4" />
                            </button>
                            <button className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded">
                              <DeleteOutlined className="w-4 h-4" />
                            </button>
                          </div>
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
