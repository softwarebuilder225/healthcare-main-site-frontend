"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";

import { Range } from "react-quill";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConverstion,
  myProtocolsDetail,
  retrieveProtocolSection,
  retrieveProtocolSectionContent,
  updateProtocolSectionContent,
  updateProtocolSectionContentLock,
  retrieveWorkflowDetails,
  updateWorkflowStatus,
  retrieveWorkflowActivities,
  sendMessage,
  startNewChat,
} from "@/app/api/my-protocols";
import {
  getComments,
  addComment,
  replyComment,
  editComment,
  deleteComment,
} from "@/app/api/my-protocols/comments";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import {
  Conversation,
  Message,
  WebsocketMessage,
  ConversationHistoryItem,
  SectionComment,
  ProtocolSection,
  Protocol,
  ProtocolSectionContent,
  WorkflowStage,
  SectionEvent,
} from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import ChatHistoryModal from "@/components/ui/protocols/chat/ChatHistoryModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import Loading from "@/components/ui/protocols/chat/Loading";
import ChatRightSideBar from "@/components/ui/protocols/chat/ChatRightSidebar";

import ChatHeader from "@/components/ui/protocols/chat/ChatHeader";
import ApprovalContent from "@/components/ui/protocols/chat/ApprovalContent";
import ChatBox from "@/components/ui/protocols/chat/ChatBox";
import { OAuthUser } from "@/types/auth";
import { randomInt } from "crypto";

export default function ProtocolFeasibilityAnalysisPage({
  params,
}: {
  params: { protocolId: number; sectionId: number };
}) {
  const { isAuthenticated, user, logout } = useAuth();
  const { protocolId, sectionId } = params;

  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Sidebar states
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(true);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [protocol, setProtocol] = useState<Protocol | null>(null);
  const [section, setSection] = useState<ProtocolSection | null>(null);
  const [sectionContent, setSectionContent] =
    useState<ProtocolSectionContent | null>(null);
  const [workflowStages, setWorkflowStages] = useState<WorkflowStage[]>([]);
  const [currentWorkflowStage, setCurrentWorkflowStage] =
    useState<WorkflowStage | null>(null);
  const [showChat, setShowChat] = useState(true);

  const [comments, setComments] = useState<SectionComment[]>([]);
  const [events, setEvents] = useState<SectionEvent[]>([]);
  const [feedbackItems, setFeedbackItems] = useState<SectionComment[]>([]);
  const [replyToComment, setReplyToComment] = useState<number | null>(null);
  const [newFeedback, setNewFeedback] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const [selectedRange, setSelectedRange] = useState<Range | null>(null);

  // WebSocket refs
  const socketRef = useRef<WebSocket | null>(null);
  const isConnectingRef = useRef<boolean>(false);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    // Don't create connection if we're already connecting or connected
    if (
      isConnectingRef.current ||
      socketRef.current?.readyState === WebSocket.OPEN
    ) {
      return;
    }

    isConnectingRef.current = true;

    const socket = new WebSocket(
      `${window.location.protocol === "https:" ? "wss" : "ws"}://${
        window.location.host
      }/ws/abp/protocol/${protocolId}/ws`
    );
    socketRef.current = socket;

    socket.onopen = () => {
      setWsConnected(true);
      isConnectingRef.current = false;
    };

    socket.onmessage = (event) => {
      try {
        const data: WebsocketMessage = JSON.parse(event.data);

        switch (data.type) {
          case "error":
            if (data.message === "expired") {
              showErrorToast("Your token has been expired. Login again...");
              logout();
            } else {
              showErrorToast(data.message);
            }
            break;
          case "status":
            if (data.message === "processing") {
              setSending(true);
            } else if (data.message === "complete") {
              setSending(false);
            } else {
              console.log(`Unexpected status: ${data.message}`);
            }
            break;
          case "data":
            const { message = "" } = JSON.parse(data.message);

            if (message) {
              setMessages((prev) => [
                ...prev,
                {
                  id: Date.now(),
                  role: "agent",
                  content: message,
                  timestamp: new Date().toISOString(),
                },
              ]);
            }
            break;
          default:
            console.error(`Unknown message: `, data);
        }
      } catch (error) {
        console.error("Failed to process", event.data);
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      isConnectingRef.current = false;
      setSending(false);
      setWsConnected(false);
    };

    socket.onclose = () => {
      console.log("WebSocket connection closed");
      socketRef.current = null;
      isConnectingRef.current = false;
      setSending(false);
      setWsConnected(false);
    };

    return () => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        console.log("Cleaning up WebSocket connection");
        socket.close();
      }
      isConnectingRef.current = false;
      setWsConnected(false);
    };
  }, [protocolId, logout]);

  useEffect(() => {
    if (!currentConversation) return;
    setMessages(currentConversation.messages);
  }, [currentConversation]);

  const fetchComments = async () => {
    if (!sectionContent) return;

    setSaving(true);
    getComments(protocolId, sectionId, sectionContent.id)
      .then(({ comments, feedback }) => {
        setComments(comments);
        setFeedbackItems(feedback);
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to load comments");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  useEffect(() => {
    fetchComments();
  }, [protocolId, sectionId, sectionContent]);

  const fetchConversation = async (conversationId: number) => {
    setLoading(true);
    return getProtocolConverstion(protocolId, conversationId)
      .then((conversation) => {
        setCurrentConversation(conversation);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    (async () => {
      setLoading(true);

      try {
        const [
          { conversation },
          historyData,
          protocolData,
          sectionData,
          sectionContentData,
          { workflow_stages = [] },
        ] = await Promise.all([
          enterProtocolSectionChat({
            protocol_id: protocolId,
            section_id: sectionId,
          }),
          filterProtocolSectionChatHistory({
            protocol_id: protocolId,
            section_id: sectionId,
          }),
          myProtocolsDetail({ protocol_id: protocolId }),
          retrieveProtocolSection(protocolId, sectionId),
          retrieveProtocolSectionContent(protocolId, sectionId),
          retrieveWorkflowDetails(protocolId, sectionId),
        ]);

        setCurrentConversation(conversation);
        setHistory(historyData);
        setProtocol(protocolData);
        setSection(sectionData);
        setSectionContent(sectionContentData);
        setWorkflowStages(workflow_stages);

        const { events } = await retrieveWorkflowActivities(
          protocolId,
          sectionId,
          sectionContentData.id
        );
        setEvents(events);
      } catch (error: any) {
        console.error("Initialization error:", error);
        showErrorToast(error?.message || "Failed to load protocol data.");
      } finally {
        setLoading(false);
      }
    })();
  }, [protocolId, sectionId]);

  useEffect(() => {
    const curStage = workflowStages.find((stage) => stage.is_current);

    if (!curStage) return;
    setCurrentWorkflowStage(curStage);
  }, [workflowStages]);

  const handlerSendMessage = () => {
    if (
      !currentConversation ||
      !query.trim() ||
      !wsConnected ||
      !socketRef.current ||
      socketRef.current.readyState !== WebSocket.OPEN
    )
      return;

    setSending(true);
    const sentMessages = [
      ...messages,
      {
        id: Date.now(),
        role: "user",
        content: query,
        timestamp: new Date().toISOString(),
      },
    ];
    setMessages(sentMessages);

    socketRef.current.send(
      JSON.stringify({
        conversation_id: currentConversation.conversation_id,
        message: query,
      })
    );

    setQuery("");

    // sendMessage({
    //   protocol_id: protocolId,
    //   conversation_id: currentConversation.conversation_id,
    //   user_id: 0,
    //   message: query,
    // })
    //   .then(({ message }) => {
    //     setMessages([
    //       ...sentMessages,
    //       {
    //         id: 0,
    //         role: "agent",
    //         content: message || "",
    //         timestamp: new Date().toISOString(),
    //       },
    //     ]);
    //   })
    //   .catch((err) => {
    //     showErrorToast(err?.message || "Failed to send message");
    //   })
    //   .finally(() => {
    //     setSending(false);
    //   });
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
      protocol_id: protocolId,
      section_id: sectionId,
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
        console.error(err);
        showErrorToast(err?.message || "Failed to start new chat.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleContentLockStatusUpdate = async (action: string) => {
    if (!sectionContent) return;

    setSaving(true);
    return updateProtocolSectionContentLock({
      protocol_id: protocolId,
      section_id: sectionId,
      content_version_id: sectionContent.id,
      action,
    })
      .then(({ is_locked, locked_by }) => {
        setSectionContent({ ...sectionContent, is_locked, locked_by });
        if (is_locked) {
          showSuccessToast(
            "Successfully locked the content so others can not edit."
          );
        } else {
          showSuccessToast(
            "Successfully unlocked the content so you can submit or others can edit now."
          );
        }
      })
      .catch((error) => {
        showErrorToast(error?.message || "Failed to change lock status.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleContentUpdate = async (content: string) => {
    if (!sectionContent) return;

    setSaving(true);
    return updateProtocolSectionContent({
      protocol_id: protocolId,
      section_id: sectionId,
      content_version_id: sectionContent.id,
      content,
    })
      .then((response) => {
        setSectionContent({ ...sectionContent, content });
        showSuccessToast("Successfully saved.");
      })
      .catch((error) => {
        showErrorToast(error?.message || "Failed to save content.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleUpdateWorkflowStatus = async (
    action: string,
    comments: string | null
  ) => {
    if (!sectionContent) return;

    setSaving(true);
    updateWorkflowStatus({
      protocol_id: protocolId,
      section_id: sectionId,
      content_version_id: sectionContent.id,
      action,
      comments,
    })
      .then(async () => {
        showSuccessToast("Successfully updated the status");

        try {
          const [sectionContentData, { workflow_stages = [] }] =
            await Promise.all([
              retrieveProtocolSectionContent(protocolId, sectionId),
              retrieveWorkflowDetails(protocolId, sectionId),
            ]);

          setSectionContent(sectionContentData);
          setWorkflowStages(workflow_stages);

          const { events } = await retrieveWorkflowActivities(
            protocolId,
            sectionId,
            sectionContentData.id
          );
          setEvents(events);
        } catch (error: any) {
          console.error("Initialization error:", error);
          showErrorToast(error?.message || "Failed to load protocol data.");
        } finally {
          setSaving(false);
        }
      })
      .catch((error) => {
        showErrorToast(error?.message || "Failed to save content.");
      });
  };

  const handleAddComment =
    (comment_type: string) => async (comment_text: string) => {
      if (!comment_text.trim() || !sectionContent) return;

      setSaving(true);
      return addComment(protocolId, sectionId, sectionContent.id, {
        comment_text: comment_text,
        comment_type: comment_type,
        ...(comment_type === "comment" && {
          content_reference: {
            start_pos: selectedRange?.index,
            end_pos: selectedRange
              ? selectedRange.index + selectedRange.length
              : undefined,
            highlighted_text: selectedText,
          },
        }),
      })
        .then(() => {
          fetchComments().then(() => {
            setSaving(false);
          });
        })
        .catch((err) => {
          showErrorToast(err?.message || "Failed to add comment");
        });
    };

  const handleReplyComment = async (commentId: number, comment: string) => {
    setSaving(true);
    return replyComment(protocolId, sectionId, commentId, {
      comment_text: comment,
      comment_type: "comment",
    })
      .then(() => {
        fetchComments();
      })
      .catch((error) => {
        showErrorToast(error?.message || "failed to reploy.");
      });
  };

  const handleEditComment = async (commentId: number, comment: string) => {
    if (!sectionContent) return;

    setSaving(true);
    return editComment(protocolId, sectionId, sectionContent.id, commentId, {
      comment_text: comment,
    })
      .then(() => {
        fetchComments();
      })
      .catch((error) => {
        showErrorToast(error?.message || "failed to edit the comment.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleResolveComment = async (commentId: number) => {
    if (!sectionContent) return;

    setSaving(true);
    return editComment(protocolId, sectionId, sectionContent.id, commentId, {
      is_resolved: true,
    })
      .then(() => {
        fetchComments();
      })
      .catch((error) => {
        showErrorToast(error?.message || "failed to edit the comment.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!sectionContent) return;

    setSaving(true);
    return deleteComment(protocolId, sectionId, sectionContent.id, commentId)
      .then(() => {
        fetchComments();
      })
      .catch((error) => {
        showErrorToast(error?.message || "failed to delete the comment.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleAddFeedback = () => {
    if (!newFeedback.trim()) return;

    setNewFeedback("");
    setShowFeedbackModal(false);
    showSuccessToast("Feedback added successfully");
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
        <ChatHeader
          links={breadcrumbLinks}
          title={section ? section.title : undefined}
          workflowStages={workflowStages}
        />

        {loading ? (
          <Loading />
        ) : (
          <div className="flex relative">
            {/* Mobile Overlay */}
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
            )}

            {/* Left Sidebar - AI Assistant */}
            {showChat && (
              <ChatLeftSideBar
                leftSidebarCollapsed={leftSidebarCollapsed}
                mobileMenuOpen={mobileMenuOpen}
                setLeftSidebarCollapsed={setLeftSidebarCollapsed}
                setMobileMenuOpen={setMobileMenuOpen}
                setShowStartModal={setShowStartModal}
                conversations={history}
                onSelectConversation={handleHistoryClick}
                currentConversationId={currentConversation?.conversation_id}
              />
            )}

            {/* Main Content - Document View */}
            {protocol && section && sectionContent && currentWorkflowStage ? (
              showChat ? (
                <ChatBox
                  setMobileMenuOpen={setMobileMenuOpen}
                  loading={loading}
                  sending={sending}
                  messages={messages}
                  onSendMessage={handlerSendMessage}
                  onSubmit={handleSubmit}
                  isAuthenticated={isAuthenticated}
                  user={user}
                  title={currentConversation?.title || ""}
                  query={query}
                  setQuery={setQuery}
                  showApprovalContent={() => setShowChat(false)}
                />
              ) : (
                <ApprovalContent
                  section={section}
                  sectionContent={sectionContent}
                  feedbackItems={feedbackItems}
                  saving={saving}
                  setMobileMenuOpen={setMobileMenuOpen}
                  showChatBox={() => setShowChat(true)}
                  user={user as OAuthUser}
                  stages={workflowStages}
                  currentStage={currentWorkflowStage}
                  updateLockStatus={handleContentLockStatusUpdate}
                  updateContent={handleContentUpdate}
                  updateWorkflowStatus={handleUpdateWorkflowStatus}
                  addFeedback={handleAddComment("feedback")}
                  editFeedback={handleEditComment}
                  resolveFeedback={handleResolveComment}
                  deleteFeedback={handleDeleteComment}
                  setSelectedRange={setSelectedRange}
                  setSelectedText={setSelectedText}
                />
              )
            ) : null}

            {/* Right Sidebar - Comments */}
            <ChatRightSideBar
              rightSidebarCollapsed={rightSidebarCollapsed}
              setRightSidebarCollapsed={setRightSidebarCollapsed}
              comments={comments}
              events={events}
              onAddComment={handleAddComment("comment")}
              replyToComment={replyToComment}
              onReplyComment={handleReplyComment}
              setReplyToComment={setReplyToComment}
              selectedText={selectedText}
              sectionStatus={!!section ? section.status : ""}
              saving={saving}
            />
          </div>
        )}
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
                  variant="quaternary"
                  size="small"
                  title="Cancel"
                  onClick={() => setShowFeedbackModal(false)}
                />
                <Button
                  variant="quaternary"
                  size="small"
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
