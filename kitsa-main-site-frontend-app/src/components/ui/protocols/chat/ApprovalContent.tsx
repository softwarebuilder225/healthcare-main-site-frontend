import React, { useState } from "react";

import {
  CheckCircleOutlined,
  MenuOutlined,
  WarningOutlined,
  MessageOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { Protocol, ProtocolSection } from "@/types/protocol-agent";
import { showSuccessToast } from "../../Toast";

import Button from "../../Button";
import RichTextEditor from "./RichTextEditor";

interface FeedbackItem {
  id: string;
  date: string;
  user: {
    name: string;
    role: string;
    avatar?: string;
  };
  feedback: string;
  status: "active" | "resolved";
}

interface ApprovalContentProps {
  setMobileMenuOpen: (value: boolean) => void;
  protocol?: Protocol | null;
  section?: ProtocolSection | null;
  isEditing: boolean;
  setIsEditing: (value: boolean) => void;
  editableContent: string;
  setEditableContent: (value: string) => void;
  showChatBox: () => void;
}

export default function ApprovalContent({
  setMobileMenuOpen,
  protocol,
  section,
  isEditing,
  setIsEditing,
  editableContent,
  setEditableContent,
  showChatBox,
}: ApprovalContentProps) {
  const [feedbackCollapsed, setFeedbackCollapsed] = useState(false);
  const [feedbackTab, setFeedbackTab] = useState<"active" | "resolved">(
    "active"
  );
  const [showAddFeedback, setShowAddFeedback] = useState(false);
  const [newFeedback, setNewFeedback] = useState("");

  // Mock feedback data - replace with actual data from your backend
  const mockFeedback: FeedbackItem[] = [
    {
      id: "1",
      date: "16 Jan 2025",
      user: {
        name: "John Smith",
        role: "Approver",
        avatar: "JS",
      },
      feedback:
        "Must include detailed adverse event reporting procedures with specific timelines",
      status: "resolved",
    },
    {
      id: "2",
      date: "15 Jan 2025",
      user: {
        name: "Dr. Jane Doe",
        role: "Reviewer",
        avatar: "JD",
      },
      feedback:
        "Consider adding specific contraindications for exercise testing in high-risk patients",
      status: "resolved",
    },
  ];

  const activeFeedback = mockFeedback.filter((f) => f.status === "active");
  const resolvedFeedback = mockFeedback.filter((f) => f.status === "resolved");
  const currentFeedback =
    feedbackTab === "active" ? activeFeedback : resolvedFeedback;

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
                  variant="quaternary"
                  title="Cancel"
                  size="small"
                  onClick={() => {
                    setIsEditing(false);
                  }}
                />
                <Button
                  variant="quaternary"
                  title="Save Changes"
                  size="small"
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
                  size="small"
                  variant="quaternary"
                  title="Edit"
                  onClick={() => setIsEditing(true)}
                />
                <Button
                  variant="quaternary"
                  size="small"
                  title="Submit for Review"
                />
              </>
            )}
          </div>
        );
    }
  };

  const handleAddFeedback = () => {
    if (!newFeedback.trim()) return;

    // Add feedback logic here
    console.log("Adding feedback:", newFeedback);
    setNewFeedback("");
    setShowAddFeedback(false);
    showSuccessToast("Feedback added successfully");
  };

  return (
    <>
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-3 pb-4 bg-white border-b flex-shrink-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <MenuOutlined className="text-xl" />
          </button>
          <div className="w-10" />
        </div>

        {/* Document Header */}
        <div className="p-3 border-b bg-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <button
                onClick={showChatBox}
                className="rounded-lg transition-colors duration-200 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                title="Show AI Assistant"
              >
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
              </button>
              <span>{protocol?.protocol_version_name}</span>
              <span>•</span>
              <span>{section?.updated_at}</span>
              {section?.status === "approved" && (
                <>
                  <span>•</span>
                  <span className="text-green-600 font-medium">Read Only</span>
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
          <div className="mx-6 mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3 flex-shrink-0">
            <WarningOutlined className="text-yellow-600 mt-0.5" />
            <div>
              <p className="text-yellow-800 font-medium">
                Returned by Reviewer
              </p>
              <p className="text-yellow-700 text-sm mt-1">
                Note: The exercise prescription section needs more specific
                guidelines for high-risk patients. Please revise the intensity
                ranges and add more detailed monitoring requirements.
              </p>
            </div>
          </div>
        )}

        {/* Document Content */}
        <div className="flex-1 p-6 overflow-y-auto bg-gray-50 min-h-0">
          <RichTextEditor
            value={editableContent}
            onChange={setEditableContent}
            readOnly={!isEditing}
          />
        </div>

        {/* Feedback Section */}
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
                {activeFeedback.length === 0
                  ? "No feedback provided yet"
                  : `${activeFeedback.length} active`}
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
                    Active ({activeFeedback.length})
                  </button>
                  <button
                    onClick={() => setFeedbackTab("resolved")}
                    className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
                      feedbackTab === "resolved"
                        ? "text-blue-600 border-blue-600"
                        : "text-gray-500 border-transparent hover:text-gray-700"
                    }`}
                  >
                    Resolved ({resolvedFeedback.length})
                  </button>
                </div>
                <Button
                  size="small"
                  variant="quaternary"
                  title="Add Feedback"
                  onClick={() => setShowAddFeedback(true)}
                />
              </div>

              {/* Add Feedback Modal/Form */}
              {showAddFeedback && (
                <div className="mb-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Add Feedback
                  </h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Provide your insights and suggestions for improvement here.
                  </p>
                  <textarea
                    value={newFeedback}
                    onChange={(e) => setNewFeedback(e.target.value)}
                    placeholder="Add feedback here..."
                    className="w-full p-3 border border-gray-300 rounded-md text-sm resize-none"
                    rows={3}
                  />
                  <div className="flex items-center gap-2 mt-3">
                    <Button
                      size="small"
                      variant="quaternary"
                      title="Cancel"
                      onClick={() => {
                        setShowAddFeedback(false);
                        setNewFeedback("");
                      }}
                    />
                    <Button
                      size="small"
                      variant="primary"
                      title="Add Feedback"
                      onClick={handleAddFeedback}
                      disabled={!newFeedback.trim()}
                    />
                  </div>
                </div>
              )}

              {/* Feedback List */}
              {currentFeedback.length === 0 ? (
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
                  {currentFeedback.map((feedback) => (
                    <div
                      key={feedback.id}
                      className="grid grid-cols-12 gap-4 items-start py-3 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="col-span-2 text-sm text-gray-600">
                        {feedback.date}
                      </div>
                      <div className="col-span-3 flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                          {feedback.user.avatar}
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {feedback.user.name}
                        </span>
                      </div>
                      <div className="col-span-2 text-sm text-gray-600">
                        {feedback.user.role}
                      </div>
                      <div className="col-span-4 text-sm text-gray-900">
                        {feedback.feedback}
                      </div>
                      <div className="col-span-1 flex items-center gap-1">
                        {feedbackTab === "resolved" && (
                          <div className="w-4 h-4 text-green-500">
                            <CheckCircleOutlined />
                          </div>
                        )}
                        <button className="p-1 text-gray-400 hover:text-red-500 transition-colors">
                          <DeleteOutlined className="text-xs" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
