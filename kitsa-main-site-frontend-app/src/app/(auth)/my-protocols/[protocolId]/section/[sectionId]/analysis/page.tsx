"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircleOutlined,
  MoreOutlined,
  PlusOutlined,
  SendOutlined,
  MenuOutlined,
  CloseOutlined,
  MessageOutlined,
} from "@ant-design/icons";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolSectionConverstion,
  myProtocolsDetail,
  retrieveProtocolSection,
  sendMessage,
  startNewChat,
} from "@/app/api/my-protocols";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import {
  Conversation,
  ConversationDetailWrapper,
  Message,
  ConversationHistoryItem,
} from "@/types/protocol-agent";
import { showErrorToast } from "@/components/ui/Toast";

export default function ProtocolFeasibilityAnalysisPage() {
  const router = useRouter();

  const params = useParams();

  const protocolId = params?.protocolId as string;
  const sectionId = params?.sectionId as string;

  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);

  const [protocol, setProtocol] = useState<any | null>(null);
  const [section, setSection] = useState<any | null>(null);

  const sectionName =
    localStorage.getItem("protocol-feasibility-section-name") || "";

  // Mock data for Schedule of Activities table
  const tableData = [
    {
      section: "Visit Window",
      procedures: [
        {
          name: "Visit Window",
          values: [
            "-42 to -14d",
            "-14 to 0d",
            "Day 0",
            "±3d",
            "±3d",
            "±7d",
            "±7d",
            "±7d",
            "±7d",
            "±7d",
            "±7d",
            "-",
            "±14d",
          ],
        },
      ],
    },
    {
      section: "INFORMED CONSENT",
      procedures: [
        {
          name: "Informed Consent",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Eligibility Review",
          values: ["X", "X", "X", "", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
    {
      section: "DEMOGRAPHICS/MEDICAL HISTORY",
      procedures: [
        {
          name: "Demographics",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Medical History",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "AD History",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Concomitant Meds",
          values: [
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
      ],
    },
    {
      section: "EFFICACY ASSESSMENTS",
      procedures: [
        {
          name: "CDR-SB²",
          values: ["X", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "ADAS-Cog14²",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "ADCS-ADL",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "NPI",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "MMSE",
          values: ["X", "", "X", "", "", "", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "MoCA",
          values: ["", "", "X", "", "", "", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "Zarit Burden Interview",
          values: ["", "", "X", "", "", "", "", "X", "", "", "X", "X", "X"],
        },
      ],
    },
    {
      section: "SAFETY ASSESSMENTS",
      procedures: [
        {
          name: "Physical Exam",
          values: ["X", "", "X", "", "", "", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "Neurological Exam",
          values: ["X", "", "X", "", "", "", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "Vital Signs²",
          values: [
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Weight/BMI",
          values: [
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Injection Site",
          values: [
            "",
            "",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Adverse Events",
          values: [
            "",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
      ],
    },
    {
      section: "LABORATORY TESTS",
      procedures: [
        {
          name: "Hematology²",
          values: ["X", "", "", "", "", "X", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "Chemistry²",
          values: ["X", "", "", "X", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "Lipid Panel",
          values: ["X", "", "", "", "", "", "", "X", "", "", "X", "", ""],
        },
        {
          name: "HbA1c",
          values: ["X", "", "", "", "", "X", "", "X", "", "", "X", "", "X"],
        },
        {
          name: "Thyroid Function²",
          values: ["X", "", "", "", "", "", "", "X", "", "", "X", "", ""],
        },
        {
          name: "Calcitonin",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "Urinalysis",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "Pregnancy Test²",
          values: ["X", "", "X", "", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
    {
      section: "BIOMARKERS",
      procedures: [
        {
          name: "Plasma NfL",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "APOE Genotype²",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
    {
      section: "IMAGING",
      procedures: [
        {
          name: "Brain MRI²",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "FDG-PET²",
          values: ["", "", "X", "", "", "", "", "X", "", "", "X", "", ""],
        },
      ],
    },
    {
      section: "OTHER ASSESSMENTS",
      procedures: [
        {
          name: "ECG",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "Columbia Suicide Scale",
          values: ["X", "", "X", "", "", "X", "", "X", "", "", "X", "X", ""],
        },
      ],
    },
    {
      section: "STUDY DRUG",
      procedures: [
        {
          name: "Randomization",
          values: ["", "", "X", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Drug Dispensing",
          values: ["", "", "X", "X", "X", "X", "X", "X", "X", "X", "", "", "X"],
        },
        {
          name: "Drug Accountability",
          values: ["", "", "", "X", "X", "X", "X", "X", "X", "X", "X", "X", ""],
        },
        {
          name: "Compliance Assessment",
          values: [
            "X",
            "",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Injection Training",
          values: ["", "", "X", "X", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
  ];
  const headers = [
    "Procedure",
    "Screen",
    "Run in",
    "Baseline",
    "Mont h 1",
    "Mont h 2",
    "Mont h 3",
    "Mont h 4",
    "Mont h 6",
    "Mont h 8",
    "Mont h 10",
    "Mont h 12",
    "ET",
    "Extension",
  ];

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      (messagesEndRef.current as HTMLElement).scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  };

  useEffect(() => {
    if (!currentConversation) return;

    scrollToBottom();
  }, [currentConversation]);

  const fetchConveration = async (conversationId: number) => {
    setLoaded(false);
    return getProtocolSectionConverstion(parseInt(protocolId), conversationId)
      .then((conversation) => {
        setCurrentConversation(conversation);
      })
      .finally(() => {
        setLoaded(true);
      });
  };

  useEffect(() => {
    const initializeData = async () => {
      setLoaded(false);

      const { conversation } = await enterProtocolSectionChat({
        protocol_id: protocolId,
        section_id: sectionId,
      });
      setCurrentConversation(conversation);
      setLoaded(true);
    };
    filterProtocolSectionChatHistory({
      protocol_id: protocolId,
      section_id: sectionId,
    }).then((response) => {
      setHistory(response);
    });
    myProtocolsDetail({ protocol_id: protocolId }).then((response) => {
      setProtocol(response);
    });
    retrieveProtocolSection(parseInt(protocolId), parseInt(sectionId)).then(
      (response) => {
        setSection(response);
      }
    );
    initializeData();
  }, [protocolId, sectionId]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim() || !currentConversation) return;

    sendMessage({
      protocol_id: protocolId,
      conversation_id: currentConversation.conversation_id,
      user_id: 0,
      message: query,
    })
      .then((response) => {
        console.log(response);
        setQuery("");
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to send message");
      })
      .finally(() => {});
  };

  const handleHistoryClick = (conversation: ConversationHistoryItem) => {
    fetchConveration(conversation.conversation_id).then(() => {
      setSidebarOpen(false);
    });
  };

  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatHistoryDate = (date: string | Date) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return "Today";
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return messageDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const getPreviewText = (conversation: ConversationHistoryItem) => {
    // const messages = conversation.conversation?.messages || [];
    // const lastMessage = messages[messages.length - 1];
    // if (lastMessage) {
    //   return lastMessage.content.length > 50
    //     ? lastMessage.content.substring(0, 50) + "..."
    //     : lastMessage.content;
    // }
    return "No messages";
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title:
        protocol && protocol?.id
          ? `Generate Protocol (${protocol.trial_id})`
          : `Generate Protocol (${protocolId})`,
      to: `/my-protocols/${protocolId}`,
    },
    { title: section && section?.title ? section.title : "" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto"
        border={true}
      >
        <Breadcrumbs
          heading={
            protocol && protocol.trial_id && section && section.title
              ? `${protocol.trial_id}: ${section.title}`
              : ""
          }
          links={breadcrumbLinks}
        />

        {!loaded ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="flex relative">
            {/* Sidebar Overlay (Mobile) */}
            {sidebarOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}

            {/* Sidebar */}
            <div
              className={`fixed lg:relative inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:transform-none lg:block ${
                sidebarOpen
                  ? "translate-x-0"
                  : "-translate-x-full lg:translate-x-0"
              }`}
            >
              <div className="flex flex-col h-full">
                {/* Sidebar Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Chat History
                  </h3>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden p-1 text-gray-500 hover:text-gray-700"
                  >
                    <CloseOutlined className="text-xl" />
                  </button>
                </div>

                {/* History List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {history.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      <MessageOutlined className="text-3xl mb-2" />
                      <p className="text-sm">No chat history yet</p>
                    </div>
                  ) : (
                    history.map((conversation, index) => {
                      const isActive =
                        currentConversation?.conversation_id ===
                        conversation.conversation_id;

                      return (
                        <div
                          key={conversation.conversation_id || index}
                          onClick={() => handleHistoryClick(conversation)}
                          className={`p-3 rounded-lg cursor-pointer border transition-colors duration-200 ${
                            isActive
                              ? "bg-blue-50 border-blue-200"
                              : "bg-white border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-gray-900 truncate">
                                Chat #{index + 1}
                              </h4>
                            </div>
                            {isActive && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1 flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-gray-600 line-clamp-2">
                            {getPreviewText(conversation)}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-400">
                              {conversation.message_count} messages
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* New Chat Button */}
                <div className="p-4 border-t border-gray-200">
                  <Button
                    variant="primary"
                    title="New Chat"
                    className="w-full bg-blue-600 text-white rounded-lg py-2 px-4 text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                    onClick={() => {
                      // Handle new chat creation
                      console.log("Create new chat");
                    }}
                  >
                    <PlusOutlined />
                    New Chat
                  </Button>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 lg:ml-0">
              {/* Mobile Header with Sidebar Toggle */}
              <div className="lg:hidden flex items-center justify-between p-4 border-b border-gray-200 bg-white">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <MenuOutlined className="text-xl" />
                </button>
                <h2 className="text-lg font-semibold text-gray-900">
                  {section && section.title ? section.title : ""}
                </h2>
                <div className="w-10" /> {/* Spacer for balance */}
              </div>

              <div className="grid grid-cols-12 gap-4 p-4 lg:p-0">
                {/* Chat Interface */}
                <div className="col-span-12 lg:col-span-8">
                  <MainCard
                    className="shadow-none border border-gray-200 rounded-2xl overflow-hidden p-5"
                    border={false}
                  >
                    {/* Desktop Sidebar Toggle */}
                    <div className="hidden lg:flex items-center justify-between mb-4">
                      <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                      >
                        <MenuOutlined className="text-xl" />
                      </button>
                      <h2 className="text-lg font-semibold text-gray-900">
                        {section && section.title ? section.title : ""}
                      </h2>
                      <div className="w-10" /> {/* Spacer for balance */}
                    </div>

                    <div className="overflow-hidden">
                      <div className="flex flex-col h-[calc(100vh-300px)] min-h-[600px] overflow-hidden bg-white">
                        {/* Messages Container */}
                        {currentConversation && (
                          <div className="flex-grow overflow-auto p-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded">
                            {currentConversation?.messages.map(
                              (msg: Message, index) => (
                                <div
                                  key={index}
                                  className={`flex items-start gap-3 mb-6 ${
                                    msg.role === "user"
                                      ? "justify-end"
                                      : "justify-start"
                                  }`}
                                >
                                  {msg.role !== "user" && (
                                    <div className="w-8 h-8 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-sm font-medium">
                                      A
                                    </div>
                                  )}
                                  <div className="flex-1 max-w-[80%]">
                                    <div
                                      className={`flex ${
                                        msg.role === "user"
                                          ? "justify-end"
                                          : "justify-start"
                                      }`}
                                    >
                                      <div
                                        className={`px-3 py-2 max-w-full w-fit rounded-2xl shadow-none border-none ${
                                          msg.role === "user"
                                            ? "bg-blue-500 text-white rounded-br-sm"
                                            : "bg-gray-100 text-gray-800 rounded-bl-sm"
                                        }`}
                                      >
                                        <div className="whitespace-pre-line leading-relaxed text-sm">
                                          <div
                                            className={
                                              msg.role === "user" ? "" : "mb-2"
                                            }
                                          >
                                            {msg.content}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div
                                      className={`text-xs text-gray-500 mt-1 ${
                                        msg.role === "user"
                                          ? "text-right"
                                          : "text-left"
                                      }`}
                                    >
                                      {formatTimestamp(new Date(msg.timestamp))}
                                    </div>
                                  </div>
                                  {msg.role === "user" && (
                                    <div className="w-8 h-8 rounded rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                                      U
                                    </div>
                                  )}
                                </div>
                              )
                            )}
                            <div ref={messagesEndRef} />
                          </div>
                        )}

                        {/* Input Container */}
                        <div className="border border-gray-200 rounded-2xl bg-white px-4 py-2 pt-2">
                          <form onSubmit={handleSubmit}>
                            <div className="flex items-end gap-2">
                              <div className="flex-1">
                                <textarea
                                  value={query}
                                  onChange={(e) => setQuery(e.target.value)}
                                  placeholder="Type your message..."
                                  className="w-full text-sm px-3.5 py-2 rounded-3xl bg-white border-none outline-none focus:ring-0 focus:border-none resize-none"
                                  rows={1}
                                />

                                <div className="flex items-center gap-1">
                                  <button
                                    className="p-1 text-gray-500 hover:bg-gray-100 rounded-full transition-colors duration-200"
                                    type="button"
                                    role="button"
                                  >
                                    <PlusOutlined className="text-xl" />
                                  </button>
                                  <button
                                    className="p-1 text-gray-500 hover:bg-gray-100 rounded-full transition-colors duration-200"
                                    type="button"
                                    role="button"
                                  >
                                    <MoreOutlined className="text-xl" />
                                  </button>
                                </div>
                              </div>
                              <button
                                type="submit"
                                disabled={!query.trim()}
                                className="bg-black text-white w-7 h-7 rounded flex items-center justify-center hover:bg-gray-800 transition-colors duration-200 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                              >
                                <SendOutlined className="text-sm" />
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    </div>
                  </MainCard>
                </div>

                {/* Approval Workspace - Right Column */}
                <div className="col-span-12 lg:col-span-4">
                  <MainCard
                    className="shadow-none border border-gray-200 rounded-2xl overflow-hidden p-5"
                    border={false}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-blue-600 font-semibold text-lg cursor-pointer">
                        Approval Workspace
                      </h3>
                      <Button
                        variant="secondary"
                        title="Add New Version"
                        className="bg-transparent text-gray-500 border border-gray-200 rounded-2xl font-medium text-sm hover:bg-gray-50"
                      />
                    </div>

                    {/* Latest Approved Content */}
                    <div className="bg-transparent border border-gray-200 rounded-2xl p-6 mb-6">
                      <div className="space-y-2 mb-2">
                        <h4 className="font-semibold text-gray-900 text-sm">
                          Latest Approved Content
                        </h4>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-gray-200 text-gray-500 rounded-2xl px-2 py-0.5 text-xs font-medium">
                            Version 2.1
                          </span>
                          <span className="bg-green-200 text-green-800 rounded-2xl px-2 py-0.5 text-xs font-medium">
                            Approved
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-500 text-xs mb-4">
                        June 18, 2025
                      </p>

                      {sectionId === "1" ? (
                        <div className="space-y-4 text-sm leading-relaxed">
                          <div>
                            <strong className="text-gray-900 text-xs">
                              PRIMARY ENDPOINT:
                            </strong>
                          </div>
                          <ol className="list-decimal space-y-1 text-gray-900 pl-5">
                            <li>
                              Change from baseline in Clinical Dementia
                              Rating-Sum of Boxes (CDR-SB) at Week 52
                            </li>
                          </ol>
                          <div>
                            <strong className="text-gray-900 text-xs">
                              KEY SECONDARY ENDPOINTS:
                            </strong>
                          </div>
                          <ol className="list-decimal space-y-1 text-gray-900 pl-5">
                            <li>
                              Change from baseline in Alzheimer&apos;s Disease
                              Assessment Scale-Cognitive Subscale 14
                              (ADAS-Cog14) at Week 52
                            </li>
                            <li>
                              Change from baseline in Alzheimer&apos;s Disease
                              Cooperative Study-Activities of Daily Living
                              (ADCS-ADL) at Week 52
                            </li>
                            <li>
                              Change from baseline in Neuropsychiatric Inventory
                              (NPI) total score at Week 52
                            </li>
                            <li>
                              Time to progression to moderate dementia (CDR
                              Global Score ≥2)
                            </li>
                          </ol>
                        </div>
                      ) : sectionId === "3" ? (
                        <div className="space-y-4 text-sm leading-relaxed">
                          <div>
                            <strong className="text-gray-900">
                              INCLUSION CRITERIA:
                            </strong>
                          </div>
                          <p className="text-gray-900 mb-2">
                            Participants are eligible to be included in the
                            study only if all of the following criteria apply:
                          </p>
                          <ul className="list-disc list-inside space-y-1 text-gray-900">
                            <li>
                              Male or female participants aged 55 to 85 years,
                              inclusive, at the time of signing the informed
                              consent form.
                            </li>
                            <li>
                              Capable of providing written informed consent,
                              which includes compliance with the requirements
                              and restrictions listed in the informed consent
                              form and protocol.
                            </li>
                            <li>
                              Clinical Dementia Rating (CDR) Global Score of 0.5
                              (mild cognitive impairment) or 1.0 (mild dementia)
                              at screening.
                            </li>
                            <li>
                              Mini-Mental State Examination (MMSE) score between
                              20 and 26, inclusive, at screening.
                            </li>
                            <li>
                              Cognitive impairment consistent with
                              Alzheimer&apos;s disease pathophysiology, as
                              determined by the investigator.
                            </li>
                            <li>
                              Availability of a reliable and capable study
                              partner who has frequent contact with the
                              participant (defined as at least 10 hours per
                              week), can accompany the participant to all clinic
                              visits, can provide accurate information about the
                              participant&apos;s cognitive and functional
                              abilities, and is willing to participate in the
                              study and provide written informed consent.
                            </li>
                            <li>
                              Medically stable based on clinical judgment of the
                              investigator, with no clinically significant
                              abnormalities in medical history, physical
                              examination, vital signs, or laboratory tests at
                              screening that would interfere with study
                              participation.
                            </li>
                            <li>
                              Stable doses of all chronic medications for at
                              least 90 days prior to screening, with no
                              anticipated changes during the study period.
                            </li>
                            <li>
                              Willing and able to comply with scheduled visits,
                              treatment plan, laboratory tests, and other study
                              procedures.
                            </li>
                            <li>
                              Able to self-inject study medication or have a
                              caregiver who can reliably administer subcutaneous
                              injections.
                            </li>
                          </ul>

                          <div>
                            <strong className="text-gray-900">
                              EXCLUSION CRITERIA:
                            </strong>
                          </div>
                          <p className="text-gray-900 mb-2">
                            Participants are excluded from the study if any of
                            the following criteria apply:
                          </p>
                          <ul className="list-disc list-inside space-y-1 text-gray-900">
                            <li>
                              Body Mass Index (BMI) less than 20 kg/m² or
                              greater than 40 kg/m² at screening.
                            </li>
                            <li>
                              Unintentional weight loss of greater than 10% of
                              body weight within 6 months prior to screening.
                            </li>
                            <li>
                              Type 1 diabetes mellitus or use of insulin for
                              treatment of diabetes within 90 days prior to
                              screening.
                            </li>
                            <li>
                              Use of GLP-1 receptor agonists (e.g., exenatide,
                              dulaglutide, semaglutide) or DPP-4 inhibitors
                              within 90 days prior to screening.
                            </li>
                            <li>
                              History of diabetic ketoacidosis, acute or chronic
                              pancreatitis, or gastroparesis.
                            </li>
                            <li>
                              Known severe gastroesophageal reflux disease
                              (GERD) requiring daily prescription therapy.
                            </li>
                            <li>
                              History of inflammatory bowel disease or other
                              severe gastrointestinal disease that may affect
                              drug absorption.
                            </li>
                            <li>
                              Personal or family history of medullary thyroid
                              carcinoma (MTC) or personal history of Multiple
                              Endocrine Neoplasia syndrome type 2 (MEN 2).
                            </li>
                            <li>
                              Calcitonin level greater than or equal to 50 ng/L
                              at screening.
                            </li>
                            <li>
                              Estimated glomerular filtration rate (eGFR) less
                              than 30 mL/min/1.73m² at screening, calculated
                              using the CKD-EPI equation.
                            </li>
                            <li>
                              Myocardial infarction, unstable angina, stroke, or
                              transient ischemic attack within 6 months prior to
                              screening.
                            </li>
                            <li>
                              New York Heart Association (NYHA) Class III or IV
                              heart failure.
                            </li>
                            <li>
                              Uncontrolled hypertension defined as systolic
                              blood pressure greater than 180 mmHg or diastolic
                              blood pressure greater than 105 mmHg at screening.
                            </li>
                            <li>
                              Diagnosis of significant neurological disease
                              other than Alzheimer&apos;s disease that may
                              affect cognition, including but not limited to
                              Parkinson&apos;s disease, vascular dementia,
                              normal pressure hydrocephalus, progressive
                              supranuclear palsy, or Huntington&apos;s disease.
                            </li>
                            <li>
                              Current diagnosis of major depressive disorder
                              with a Geriatric Depression Scale (GDS) score
                              greater than 10 at screening.
                            </li>
                            <li>
                              History of suicide attempt within 2 years prior to
                              screening or current suicidal ideation with
                              intent.
                            </li>
                            <li>
                              Treatment with anti-amyloid antibodies (e.g.,
                              aducanumab, lecanemab) within 6 months prior to
                              screening.
                            </li>
                            <li>
                              Participation in another interventional clinical
                              trial within 90 days prior to screening.
                            </li>
                            <li>
                              Prior treatment with liraglutide for any
                              indication.
                            </li>
                            <li>Hemoglobin less than 10 g/dL at screening.</li>
                            <li>
                              ALT or AST greater than 3 times the upper limit of
                              normal at screening.
                            </li>
                            <li>
                              Total bilirubin greater than 2 times the upper
                              limit of normal at screening, unless
                              Gilbert&apos;s syndrome is documented.
                            </li>
                            <li>
                              Women of childbearing potential who are pregnant,
                              breastfeeding, or planning to become pregnant
                              during the study period.
                            </li>
                            <li>
                              Known hypersensitivity to liraglutide or any of
                              its components.
                            </li>
                            <li>
                              Active malignancy or history of malignancy within
                              5 years prior to screening, except adequately
                              treated basal cell or squamous cell skin cancer or
                              in situ cervical cancer.
                            </li>
                            <li>
                              Any condition that, in the opinion of the
                              investigator, would interfere with study
                              participation or pose an unacceptable risk to the
                              participant.
                            </li>
                          </ul>
                        </div>
                      ) : sectionId === "5" ? (
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse border border-gray-300 text-xs">
                            <thead>
                              <tr className="bg-gray-50">
                                {headers.map((header, index) => (
                                  <th
                                    key={index}
                                    className="border border-gray-300 px-2 py-2 text-center font-bold"
                                  >
                                    {header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {tableData.map((section, sectionIndex) => (
                                <React.Fragment key={sectionIndex}>
                                  {sectionIndex > 0 && (
                                    <tr>
                                      <td
                                        colSpan={headers.length}
                                        className="bg-blue-50 font-bold border border-gray-300 px-2 py-2 text-sm"
                                      >
                                        {section.section}
                                      </td>
                                    </tr>
                                  )}
                                  {section.procedures.map(
                                    (procedure, procIndex) => (
                                      <tr key={`${sectionIndex}-${procIndex}`}>
                                        <td
                                          className={`border border-gray-300 px-2 py-2 ${
                                            procedure.name === "Visit Window"
                                              ? "font-bold bg-gray-50"
                                              : ""
                                          }`}
                                        >
                                          {procedure.name}
                                        </td>
                                        {procedure.values.map(
                                          (value, valueIndex) => (
                                            <td
                                              key={valueIndex}
                                              className="border border-gray-300 px-1 py-1 text-center"
                                            >
                                              {value}
                                            </td>
                                          )
                                        )}
                                      </tr>
                                    )
                                  )}
                                </React.Fragment>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="space-y-4 text-sm leading-relaxed">
                          <p className="text-gray-900 mb-2">
                            Some text can be here written as per the analysis
                          </p>
                          <div>
                            <strong className="text-gray-900">
                              Some Title
                            </strong>
                          </div>
                          <p className="text-gray-900 mb-2">
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit. Sed do eiusmod tempor incididunt ut labore et
                            dolore magna aliqua.Lorem ipsum dolor sit amet,
                            consectetur adipiscing elit. Sed do eiusmod tempor
                            incididunt ut labore et dolore magna aliqua.
                          </p>
                          <div>
                            <strong className="text-gray-900">
                              Some Title
                            </strong>
                          </div>
                          <ol className="list-decimal list-inside space-y-1 text-gray-900">
                            <li>
                              Lorem ipsum dolor sit amet, consectetur adipiscing
                              elit.
                            </li>
                            <li>
                              Sed do eiusmod tempor incididunt ut labore et
                              dolore magna aliqua.
                            </li>
                            <li>
                              Lorem ipsum dolor sit amet, consectetur adipiscing
                              elit.
                            </li>
                          </ol>
                          <div>
                            <strong className="text-gray-900">
                              Some Title
                            </strong>
                          </div>
                          <ol className="list-decimal list-inside space-y-1 text-gray-900">
                            <li>
                              Lorem ipsum dolor sit amet, consectetur adipiscing
                              elit.
                            </li>
                            <li>
                              Sed do eiusmod tempor incididunt ut labore et
                              dolore magna aliqua.
                            </li>
                            <li>
                              Lorem ipsum dolor sit amet, consectetur adipiscing
                              elit.
                            </li>
                          </ol>
                          <p className="text-gray-900 mt-2">
                            Some text can be here written as per the analysis
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Audit Trail */}
                    <div className="bg-transparent border border-gray-200 rounded-2xl p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 text-sm">
                        Audit Trail
                      </h4>
                      <div className="pl-2">
                        <p className="text-gray-500 text-xs font-medium mb-2">
                          Today
                        </p>
                        <div className="space-y-1 mb-4">
                          <div className="flex items-center gap-1">
                            <div className="mt-1">
                              <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                                <CheckCircleOutlined className="text-blue-500 text-base" />
                              </div>
                            </div>
                            <div>
                              <p className="text-gray-900 font-medium text-xs">
                                Mike Chen marked `Approved`
                                <Button
                                  variant="secondary"
                                  title="Version 2.1"
                                  className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                                <Button
                                  variant="secondary"
                                  title="View Version"
                                  className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="mt-1">
                              <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                                <CheckCircleOutlined className="text-blue-500 text-base" />
                              </div>
                            </div>
                            <div>
                              <p className="text-gray-900 font-medium text-xs">
                                Sarah Johnson submitted for `Approval`
                                <Button
                                  variant="secondary"
                                  title="Version 2.0"
                                  className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                                <Button
                                  variant="secondary"
                                  title="View Version"
                                  className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                              </p>
                            </div>
                          </div>
                        </div>

                        <hr className="border-gray-200 my-4" />

                        <p className="text-gray-500 text-xs font-medium mt-4 mb-2">
                          10 Jun, 2025
                        </p>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <div className="mt-1">
                              <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                                <CheckCircleOutlined className="text-blue-500 text-base" />
                              </div>
                            </div>
                            <div>
                              <p className="text-gray-900 font-medium text-xs">
                                Sarah Johnson marked `In Review`
                                <Button
                                  variant="secondary"
                                  title="Version 2.0"
                                  className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                                <Button
                                  variant="secondary"
                                  title="View Version"
                                  className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="mt-1">
                              <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                                <CheckCircleOutlined className="text-blue-500 text-base" />
                              </div>
                            </div>
                            <div>
                              <p className="text-gray-900 font-medium text-xs">
                                John Smith changed status to `Draft`
                                <Button
                                  variant="secondary"
                                  title="Version 1.9"
                                  className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                                <Button
                                  variant="secondary"
                                  title="View Version"
                                  className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                                />
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </MainCard>
                </div>
              </div>
            </div>
          </div>
        )}
      </MainCard>
    </div>
  );
}
