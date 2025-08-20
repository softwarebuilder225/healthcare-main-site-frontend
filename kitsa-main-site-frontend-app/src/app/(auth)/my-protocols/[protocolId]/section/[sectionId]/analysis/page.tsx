"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  SendOutlined,
  MenuOutlined,
  FileTextOutlined,
  LoadingOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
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
  Message,
  ConversationHistoryItem,
  Comment,
  ProtocolSection,
  Protocol,
} from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import ChatHistoryModal from "@/components/ui/protocols/chat/ChatHistoryModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import Loading from "@/components/ui/protocols/chat/Loading";
import MessageItem from "@/components/ui/protocols/chat/MessageItem";
import WritingAnimation from "@/components/ui/protocols/chat/WritingAnimation";
import ChatRightSideBar from "@/components/ui/protocols/chat/ChatRightSidebar";

import RichTextEditor from "@/components/ui/protocols/chat/RichTextEditor";

// Mock data for demonstration
const mockProtocolData = {
  title: "Cardiac Rehabilitation Protocol",
  version: "Version 1",
  modified: "Modified 16/08/2025",
  status: "pending", // "pending", "approved", "returned"
  content: `# Cardiac Rehabilitation Protocol

## Background
This protocol outlines the comprehensive cardiac rehabilitation program for patients recovering from myocardial infarction or cardiac surgery.

## Objectives
1. Improve cardiovascular fitness
2. Reduce cardiovascular risk factors
3. Enhance quality of life
4. Provide patient education

## Patient Selection Criteria
• Post-myocardial infarction (>48 hours)
• Post-cardiac surgery (>2 weeks)
• Stable angina
• Heart failure (NYHA Class I-III)

## Exclusion Criteria
• Unstable angina
• Uncontrolled hypertension (>180/110 mmHg)
• Severe valvular disease
• Active myocarditis`,
};

const mockCommentHighlights = [
  {
    id: 1,
    start: 150,
    end: 200,
    text: "comprehensive cardiac rehabilitation program",
    comment: "Should we specify the duration of the program?",
    user: "John Smith",
  },
  {
    id: 2,
    start: 300,
    end: 350,
    text: "Improve cardiovascular fitness",
    comment: "Need to add specific fitness targets and metrics",
    user: "Dr. Jane Doe",
  },
];

const mockComments: Comment[] = [
  {
    id: 1,
    user: "John Smith",
    time: "16 Jan, 10:30",
    avatar: "JS",
    content:
      "The exclusion criteria should include patients with severe chronic kidney disease (eGFR < 30). This is a critical safety consideration.",
    replies: [
      {
        id: 11,
        user: "John Smith",
        time: "16 Jan, 13:30",
        content: "Good point, James. I'll add that to the exclusion criteria.",
      } as Comment,
    ],
  },
  {
    id: 2,
    user: "John Smith",
    time: "16 Jan, 08:04",
    avatar: "JS",
    content:
      "The exclusion criteria should include patients with severe chronic kidney disease (eGFR < 30). This is a critical safety consideration.",
    replies: [],
  },
];

const mockFeedbackItems = [
  {
    id: 1,
    date: "16 Jan 2025",
    user: "John Smith",
    role: "Approver",
    department: "Department Head",
    feedback:
      "Must include detailed adverse event reporting procedures with specific timelines",
    resolved: false,
  },
  {
    id: 2,
    date: "15 Jan 2025",
    user: "Dr. Jane Doe",
    role: "Reviewer",
    department: "Senior Cardiologist",
    feedback:
      "Consider adding specific contraindications for exercise testing in high-risk patients",
    resolved: true,
  },
];

export default function ProtocolFeasibilityAnalysisPage() {
  const { isAuthenticated, user } = useAuth();
  const params = useParams();

  const protocolId = params?.protocolId as string;
  const sectionId = params?.sectionId as string;

  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Sidebar states
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [protocol, setProtocol] = useState<Protocol | null>(null);
  const [section, setSection] = useState<ProtocolSection | null>(null);

  const [comments, setComments] = useState(mockComments);
  const [feedbackItems, setFeedbackItems] = useState(mockFeedbackItems);
  const [activeFeedbackTab, setActiveFeedbackTab] = useState<
    "active" | "resolved"
  >("resolved");
  const [newComment, setNewComment] = useState("");
  const [replyToComment, setReplyToComment] = useState<number | null>(null);
  const [newFeedback, setNewFeedback] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editableContent, setEditableContent] = useState("");
  const [commentHighlights, setCommentHighlights] = useState(
    mockCommentHighlights
  );
  const [pendingTextSelection, setPendingTextSelection] = useState<{
    start: number;
    end: number;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!section || !section.section_info || section.section_info.length === 0)
      return;

    setEditableContent(section.section_info[0].info_content);
  }, [section]);

  const handleTextSelection = (selection: {
    start: number;
    end: number;
    text: string;
  }) => {
    setPendingTextSelection(selection);
    setSelectedText(selection.text);
  };

  const handleAddCommentToSelection = () => {
    if (!pendingTextSelection || !newComment.trim()) return;

    const newCommentHighlight = {
      id: Date.now(),
      start: pendingTextSelection.start,
      end: pendingTextSelection.end,
      text: pendingTextSelection.text,
      comment: newComment,
      user: user?.name || "Current User",
    };

    setCommentHighlights([...commentHighlights, newCommentHighlight]);

    const comment = {
      id: Date.now() + 1,
      user: user?.name || "Current User",
      time: new Date().toLocaleString(),
      avatar: user?.name?.charAt(0) || "U",
      content: `"${pendingTextSelection.text}" - ${newComment}`,
      replies: [],
    };

    setComments([comment, ...comments]);
    setNewComment("");
    setPendingTextSelection(null);
    setSelectedText("");
  };

  // Simplified Rich Text Editor Component using CKEditor
  const RichTextEditorWithCKEditor = ({
    value,
    onChange,
    readOnly = false,
  }: {
    value: string;
    onChange: (value: string) => void;
    readOnly?: boolean;
  }) => {
    // Placeholder for actual CKEditor implementation
    // You'll need to install: npm install @ckeditor/ckeditor5-react @ckeditor/ckeditor5-build-classic

    if (readOnly) {
      return (
        <div
          className="prose prose-lg max-w-none p-6 min-h-[500px] leading-relaxed border border-gray-300 rounded-lg bg-gray-50"
          dangerouslySetInnerHTML={{ __html: value }}
        />
      );
    }

    return (
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <div className="p-4 bg-yellow-50 border-b border-yellow-200">
          <div className="text-sm text-yellow-800">
            <strong>⚠️ CKEditor Integration Required</strong>
          </div>
          <div className="text-xs text-yellow-700 mt-1">
            Install CKEditor:{" "}
            <code className="bg-yellow-100 px-1 rounded">
              npm install @ckeditor/ckeditor5-react
              @ckeditor/ckeditor5-build-classic
            </code>
          </div>
        </div>

        {/* Temporary textarea until CKEditor is installed */}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-[500px] p-6 border-none outline-none resize-none text-gray-800 leading-relaxed"
          placeholder="Enter your protocol content here... (CKEditor will replace this)"
        />

        {/* Example of what CKEditor implementation would look like:
        
        <CKEditor
          editor={ClassicEditor}
          data={value}
          onChange={(event, editor) => {
            const data = editor.getData();
            onChange(data);
          }}
          config={{
            toolbar: [
              'heading', '|',
              'bold', 'italic', 'underline', '|',
              'bulletedList', 'numberedList', '|',
              'outdent', 'indent', '|',
              'blockQuote', 'insertTable', '|',
              'undo', 'redo'
            ],
            placeholder: 'Enter your protocol content here...'
          }}
        />
        
        */}
      </div>
    );
  };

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
    setMessages(currentConversation.messages);
    scrollToBottom();
  }, [currentConversation]);

  const fetchConversation = async (conversationId: number) => {
    setLoading(true);
    return getProtocolSectionConverstion(parseInt(protocolId), conversationId)
      .then((conversation) => {
        setCurrentConversation(conversation);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        const { conversation } = await enterProtocolSectionChat({
          protocol_id: protocolId,
          section_id: sectionId,
        });
        setCurrentConversation(conversation);
      } catch (error) {
        console.error("Failed to initialize chat:", error);
      } finally {
        setLoading(false);
      }
    };

    // Initialize data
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

  const handlerSendMessage = () => {
    if (!currentConversation || !query.trim()) return;

    setSending(true);
    const sentMessages = [
      ...messages,
      {
        id: 0,
        role: "user",
        content: query,
        timestamp: new Date().toISOString(),
      },
    ];
    setMessages(sentMessages);
    setQuery("");

    sendMessage({
      protocol_id: protocolId,
      conversation_id: currentConversation.conversation_id,
      user_id: 0,
      message: query,
    })
      .then(({ message }) => {
        setMessages([
          ...sentMessages,
          {
            id: 0,
            role: "agent",
            content: message || "",
            timestamp: new Date().toISOString(),
          },
        ]);
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to send message");
      })
      .finally(() => {
        setSending(false);
      });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    handlerSendMessage();
  };

  const handleHistoryClick = (conversation: ConversationHistoryItem) => {
    if (
      !currentConversation ||
      currentConversation.conversation_id !== conversation.conversation_id
    ) {
      fetchConversation(conversation.conversation_id);
    }
    setMobileMenuOpen(false);
    setShowHistoryModal(false);
  };

  const handleNewChat = () => {
    setSaving(true);
    startNewChat({
      protocol_id: parseInt(protocolId),
      section_id: parseInt(sectionId),
      force_new: true,
      message_limit: 50,
    })
      .then(({ conversation }) => {
        showSuccessToast("Created successfully.");
        setHistory([
          {
            conversation_id: conversation.conversation_id,
            title: conversation.title,
            message_count: conversation.total_message_count,
            last_updated: conversation.oldest_timestamp,
          },
          ...history,
        ]);
        setCurrentConversation(conversation);
        setShowStartModal(false);
      })
      .catch((err) => {
        console.log(err);
        showErrorToast(err?.message || "Failed to start new chat.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      user: user?.name || "Current User",
      time: new Date().toLocaleString(),
      avatar: user?.name?.charAt(0) || "U",
      content: newComment,
      replies: [],
    };

    setComments([comment, ...comments]);
    setNewComment("");
  };

  const handleAddFeedback = () => {
    if (!newFeedback.trim()) return;

    setNewFeedback("");
    setShowFeedbackModal(false);
    showSuccessToast("Feedback added successfully");
  };

  const getStatusBadge = () => {
    if (!section) return;

    switch (section.status) {
      case "approved":
        return (
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
            <CheckCircleOutlined className="text-sm" />
            Approved
          </span>
        );
      case "revision_requested":
        return (
          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
            Returned by Reviewer
          </span>
        );
      default:
        return (
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button
                  variant="secondary"
                  title="Cancel"
                  className="text-gray-600 border-gray-300"
                  onClick={() => {
                    setIsEditing(false);
                  }}
                />
                <Button
                  variant="primary"
                  title="Save Changes"
                  className="bg-blue-500 text-white"
                  onClick={() => {
                    if (!section) return;

                    console.log("Need to implement saving the content");
                    setIsEditing(false);
                    showSuccessToast("Changes saved successfully");
                  }}
                />
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  title="Edit"
                  className="text-gray-600 border-gray-300"
                  onClick={() => setIsEditing(true)}
                />
                <Button
                  variant="primary"
                  title="Submit for Review"
                  className="bg-blue-500 text-white"
                />
              </>
            )}
          </div>
        );
    }
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: protocol?.trial_id
        ? `Section Dashboard (${protocol.trial_id})`
        : "Section Dashboard",
      to: `/my-protocols/${protocolId}/section`,
    },
    { title: section?.title || "loading..." },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={section ? section.title : undefined}
        />

        <div className="flex relative">
          {/* Mobile Overlay */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
          )}

          {/* Left Sidebar - AI Assistant */}
          <ChatLeftSideBar
            leftSidebarCollapsed={leftSidebarCollapsed}
            mobileMenuOpen={mobileMenuOpen}
            setLeftSidebarCollapsed={setLeftSidebarCollapsed}
            setMobileMenuOpen={setMobileMenuOpen}
            setShowStartModal={setShowStartModal}
            setShowHistoryModal={setShowHistoryModal}
            conversations={history}
            onSelectConversation={handleHistoryClick}
            currentConversationId={currentConversation?.conversation_id}
            messages={messages}
            query={query}
            setQuery={setQuery}
            sending={sending}
            onSendMessage={handlerSendMessage}
            onSubmit={handleSubmit}
            loading={loading}
            isAuthenticated={isAuthenticated}
            user={user}
          />

          {/* Main Content - Document View */}
          <div className="flex-1 flex flex-col">
            {/* Mobile Header */}
            <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <MenuOutlined className="text-xl" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900">
                {!!section ? section.title : ""}
              </h2>
              <div className="w-10" />
            </div>

            {/* Document Header */}
            <div className="p-6 border-b bg-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div>
                    <h1 className="text-xl font-semibold text-gray-900">
                      {section ? section.title : ""}
                    </h1>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>{protocol?.protocol_version_name}</span>
                  <span>•</span>
                  <span>{section?.updated_at}</span>
                  {section?.status === "approved" && (
                    <>
                      <span>•</span>
                      <span className="text-green-600 font-medium">
                        Read Only
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {section?.status === "approved" ? (
                    getStatusBadge()
                  ) : section?.status === "revision_requested" ? (
                    <div className="flex gap-2">
                      <Button variant="secondary" title="Return to Author" />
                      <Button variant="primary" title="Send for Approval" />
                    </div>
                  ) : (
                    getStatusBadge()
                  )}
                </div>
              </div>
            </div>

            {/* Warning Banner for Returned Status */}
            {section && section.status === "revision_requested" && (
              <div className="mx-6 mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
                <WarningOutlined className="text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-yellow-800 font-medium">
                    Returned by Reviewer
                  </p>
                  <p className="text-yellow-700 text-sm mt-1">
                    Note: The exercise prescription section needs more specific
                    guidelines for high-risk patients. Please revise the
                    intensity ranges and add more detailed monitoring
                    requirements.
                  </p>
                </div>
              </div>
            )}

            {/* Document Content */}
            <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
              <div className="max-w-4xl bg-white rounded-lg shadow-sm border p-8">
                <div className="space-y-4">
                  <RichTextEditor
                    value={editableContent}
                    onChange={setEditableContent}
                    readOnly={!isEditing}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Comments */}
          <ChatRightSideBar
            rightSidebarCollapsed={rightSidebarCollapsed}
            setRightSidebarCollapsed={setRightSidebarCollapsed}
            comments={comments}
            newComment={newComment}
            setNewComment={setNewComment}
            onAddComment={
              pendingTextSelection
                ? handleAddCommentToSelection
                : handleAddComment
            }
            replyToComment={replyToComment}
            setReplyToComment={setReplyToComment}
            selectedText={
              pendingTextSelection ? pendingTextSelection.text : selectedText
            }
            sectionStatus={!!section ? section.status : ""}
          />
        </div>
      </MainCard>

      {/* Modals */}
      <NewChatModal
        isOpen={showStartModal}
        loading={saving}
        onClose={() => setShowStartModal(false)}
        onCreate={handleNewChat}
      />

      <ChatHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        onSelect={handleHistoryClick}
        conversations={history}
      />

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Add Feedback
                </h3>
                <button
                  onClick={() => setShowFeedbackModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Provide your insights and suggestions for improvement here.
              </p>
              <textarea
                value={newFeedback}
                onChange={(e) => setNewFeedback(e.target.value)}
                placeholder="Add feedback here..."
                className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex justify-end gap-3 mt-4">
                <Button
                  variant="secondary"
                  title="Cancel"
                  onClick={() => setShowFeedbackModal(false)}
                />
                <Button
                  variant="primary"
                  title="Add Feedback"
                  onClick={handleAddFeedback}
                  disabled={!newFeedback.trim()}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
