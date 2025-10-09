import React, { useState } from "react";

import {
  EditOutlined,
  MessageOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { SectionComment } from "@/types/protocol-agent";

import { formatDate } from "@/utils/datetime";
import Button from "../../Button";
import NewFeedbackModal from "./NewFeedbackModal";
import EditFeedbackModal from "./EditFeedbackModal";
import ConfirmModal from "../../ConfirmModal";
import ProfileImage from "../../ProfileImage";
import { getInitials } from "@/utils";

interface ContentFeedbackProps {
  feedbackCollapsed: boolean;
  saving: boolean;
  setFeedbackCollapsed: (value: boolean) => void;
  activeFeedbackItems: SectionComment[];
  resolvedFeedbackItems: SectionComment[];
  addFeedback: (feedback: string) => Promise<void>;
  editFeedback: (
    commentId: number,
    content_version_id: number,
    feedback: string
  ) => Promise<void>;
  resolveFeedback: (
    content_version_id: number,
    commentId: number
  ) => Promise<void>;
  unresolveFeedback: (
    content_version_id: number,
    commentId: number
  ) => Promise<void>;
  deleteFeedback: (
    content_version_id: number,
    comment_id: number
  ) => Promise<void>;
}

export default function ContentFeedback({
  saving,
  feedbackCollapsed,
  setFeedbackCollapsed,
  activeFeedbackItems,
  resolvedFeedbackItems,
  addFeedback,
  editFeedback,
  resolveFeedback,
  unresolveFeedback,
  deleteFeedback,
}: ContentFeedbackProps) {
  const [feedbackTab, setFeedbackTab] = useState<"active" | "resolved">(
    "active"
  );
  const currentFeedbackItems =
    feedbackTab === "active" ? activeFeedbackItems : resolvedFeedbackItems;
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedFeedback, setSelectedFeedback] =
    useState<SectionComment | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showUnresolveModal, setShowUnresolveModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleAddFeedback = async (feedback: string) => {
    if (!feedback.trim()) return;

    await addFeedback(feedback.trim());
    setShowFeedbackModal(false);
  };

  return (
    <>
      <div className="border-t border-gray-200 bg-white flex-shrink-0">
        {/* Feedback Header */}
        <div className="px-6 py-4">
          <button
            onClick={() => setFeedbackCollapsed(!feedbackCollapsed)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
          >
            <MessageOutlined className="text-base" />
            <span className="font-medium">Feedback</span>
            <span className="text-gray-500 text-sm">
              {activeFeedbackItems.length === 0
                ? "No feedback provided yet"
                : `${activeFeedbackItems.length} active`}
            </span>
            <svg
              className={`w-4 h-4 transition-transform ${
                feedbackCollapsed ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Feedback Content */}
        {!feedbackCollapsed && (
          <div className="px-6 pb-6">
            {/* Feedback Tabs */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setFeedbackTab("active")}
                  className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
                    feedbackTab === "active"
                      ? "text-blue-600 border-blue-600"
                      : "text-gray-500 border-transparent hover:text-gray-700"
                  }`}
                >
                  Active ({activeFeedbackItems.length})
                </button>
                <button
                  onClick={() => setFeedbackTab("resolved")}
                  className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
                    feedbackTab === "resolved"
                      ? "text-blue-600 border-blue-600"
                      : "text-gray-500 border-transparent hover:text-gray-700"
                  }`}
                >
                  Resolved ({resolvedFeedbackItems.length})
                </button>
              </div>
              <Button
                size="small"
                title="Add Feedback"
                onClick={() => setShowFeedbackModal(true)}
              />
            </div>

            {/* Feedback List */}
            {currentFeedbackItems.length === 0 ? (
              <div className="text-center py-8">
                <MessageOutlined className="text-3xl text-gray-300 mb-3" />
                <p className="text-sm text-gray-500 mb-1">
                  {feedbackTab === "active"
                    ? "No active feedback yet"
                    : "No resolved feedback yet"}
                </p>
                <p className="text-xs text-gray-400">
                  {feedbackTab === "active"
                    ? "Add feedback to start collaborating"
                    : "Resolved feedback will appear here"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Feedback Table Header */}
                <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wide pb-2 border-b border-gray-200">
                  <div className="col-span-2">Date</div>
                  <div className="col-span-3">User</div>
                  <div className="col-span-2">Role</div>
                  <div className="col-span-4">Feedback</div>
                  <div className="col-span-1"></div>
                </div>

                {/* Feedback Items */}
                {currentFeedbackItems.map((feedback) => (
                  <div
                    key={feedback.id}
                    className="grid grid-cols-12 gap-4 items-start py-3 border-b border-gray-100 last:border-b-0"
                  >
                    <div className="col-span-2 text-sm text-gray-600">
                      {formatDate(feedback.updated_at)}
                    </div>
                    <div className="col-span-3 flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                        {feedback.commenter_details
                          .profile_photo_thumbnail_url ? (
                          <ProfileImage
                            src={
                              feedback.commenter_details
                                .profile_photo_thumbnail_url
                            }
                            alt={feedback.commenter_details.name}
                            className="w-8 h-8 rounded-full object-cover border"
                          />
                        ) : (
                          getInitials(feedback.commenter_details.name)
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {feedback.commenter_details.name}
                      </span>
                    </div>
                    <div className="col-span-2 text-sm text-gray-600">
                      {feedback.commenter_id}
                    </div>
                    <div className="col-span-4 text-sm text-gray-900">
                      {feedback.comment_text}
                    </div>
                    <div className="col-span-1 flex items-center gap-1">
                      {feedback.is_resolved ? (
                        <button
                          className="p-1 text-red-500 transition-colors"
                          onClick={() => {
                            setSelectedFeedback(feedback);
                            setShowUnresolveModal(true);
                          }}
                        >
                          <ExclamationCircleOutlined
                            title="unresolve feedback"
                            className="text-xs"
                          />
                        </button>
                      ) : (
                        <>
                          <button
                            className="p-1 text-green-500 transition-colors"
                            onClick={() => {
                              setSelectedFeedback(feedback);
                              setShowEditModal(true);
                            }}
                          >
                            <EditOutlined
                              title="edit feedback"
                              className="text-xs"
                            />
                          </button>
                          <button
                            className="p-1 text-green-500 transition-colors"
                            onClick={() => {
                              setSelectedFeedback(feedback);
                              setShowResolveModal(true);
                            }}
                          >
                            <CheckCircleOutlined
                              title="resolve feedback"
                              className="text-xs"
                            />
                          </button>
                          <button
                            className="p-1 text-red-500 transition-colors"
                            onClick={() => {
                              setSelectedFeedback(feedback);
                              setShowDeleteModal(true);
                            }}
                          >
                            <DeleteOutlined
                              title="delete feedback"
                              className="text-xs"
                            />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <NewFeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        onCreate={handleAddFeedback}
        loading={saving}
      />
      {selectedFeedback && (
        <>
          <EditFeedbackModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            onSave={async (feedback: string) => {
              if (!selectedFeedback) return;
              await editFeedback(
                selectedFeedback.id,
                selectedFeedback.content_version_id,
                feedback
              );
              setShowEditModal(false);
            }}
            loading={saving}
            comment={selectedFeedback}
          />
          <ConfirmModal
            isOpen={showResolveModal}
            onClose={() => setShowResolveModal(false)}
            onConfirm={async () => {
              if (!selectedFeedback) return;
              await resolveFeedback(
                selectedFeedback.content_version_id,
                selectedFeedback.id
              );
              setShowResolveModal(false);
            }}
            title="Resolve Feedback"
            description="Are you sure you want to mark this feedback as resolved?"
            loading={saving}
            confirmLoadingStartIcon={<LoadingOutlined />}
          />
          <ConfirmModal
            isOpen={showUnresolveModal}
            onClose={() => setShowUnresolveModal(false)}
            onConfirm={async () => {
              if (!selectedFeedback) return;
              await unresolveFeedback(
                selectedFeedback.content_version_id,
                selectedFeedback.id
              );
              setShowUnresolveModal(false);
            }}
            title="Unresolve Feedback"
            description="Are you sure you want to unresolve this feedback?"
            loading={saving}
            confirmLoadingStartIcon={<LoadingOutlined />}
          />
          <ConfirmModal
            isOpen={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={async () => {
              if (!selectedFeedback) return;
              await deleteFeedback(
                selectedFeedback.content_version_id,
                selectedFeedback.id
              );
              setShowDeleteModal(false);
            }}
            title="Delete Feedback"
            description="Are you sure you want to delete this feedback? This action cannot be undone."
            loading={saving}
            confirmLoadingStartIcon={<LoadingOutlined />}
          />
        </>
      )}
    </>
  );
}
