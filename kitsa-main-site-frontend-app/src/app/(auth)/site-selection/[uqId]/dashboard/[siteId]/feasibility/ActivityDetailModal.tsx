"use client";
import React from "react";
import {
  MessageOutlined,
  FileOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  UserOutlined,
  BellOutlined,
} from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import ChipItems from "@/components/ui/ChipItems";

interface ActivityDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: any;
}

const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({
  isOpen,
  onClose,
  activity,
}) => {
  if (!activity) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getActivityTypeLabel = (type: string) => {
    const typeLabels: Record<string, string> = {
      note: "Note",
      document_upload: "Document Upload",
      status_update: "Status Update",
      meeting_scheduled: "Meeting Scheduled",
      task_assigned: "Task Assigned",
      follow_up_request: "Follow-up Request",
    };
    return typeLabels[type] || type;
  };

  const getPriorityStatus = (priority: string): string => {
    const statusMap: Record<string, string> = {
      low: "not_started",
      medium: "in_progress",
      high: "in_process",
      urgent: "error",
    };
    return statusMap[priority] || "tag";
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      customHeader={
        <div className="flex items-center gap-3 w-full">
          <h3 className="text-xl font-semibold text-gray-900 flex-1">
            Activity Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            aria-label="Close modal"
          >
            <svg
              className="w-5 h-5"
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
      }
      size="xl"
      footer={
        <div className="flex justify-end">
          <Button title="Close" onClick={onClose} className="px-6 py-2" />
        </div>
      }
    >
      <div className="px-6 py-6">
        <div className="space-y-6">
          {/* Activity Type and Priority */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Activity Type
              </label>
              <p className="text-base text-gray-900 font-medium">
                {getActivityTypeLabel(activity.activity_type)}
              </p>
            </div>
            {activity.priority && (
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Priority
                </label>
                <Chip
                  label={activity.priority.charAt(0).toUpperCase() + activity.priority.slice(1)}
                  status={getPriorityStatus(activity.priority)}
                />
              </div>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Last Updated
            </label>
            <p className="text-base text-gray-900">
              {formatDate(activity.updated_at || activity.created_at)}
            </p>
          </div>

          {/* Created By */}
          {activity.created_by && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Created By
              </label>
              <p className="text-base text-gray-900">{activity.created_by}</p>
            </div>
          )}

          {/* Tags */}
          {activity.tags && activity.tags.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Tags
              </label>
              <ChipItems
                items={activity.tags}
                chipColor="tag"
                size="medium"
                maxVisible={10}
              />
            </div>
          )}

          {/* Activity Detail */}
          <div className="border-t border-gray-200 pt-4">
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Activity Detail
            </label>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">
                {activity.activity_detail}
              </p>
            </div>
          </div>

          {/* Additional Notes */}
          {activity.notes && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Additional Notes
              </label>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-900 whitespace-pre-wrap">
                  {activity.notes}
                </p>
              </div>
            </div>
          )}

          {/* Activity Info (JSON data if present) */}
          {activity.activity_info && Object.keys(activity.activity_info).length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Additional Information
              </label>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-2">
                  {Object.entries(activity.activity_info).map(([key, value], index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-sm font-medium text-gray-700 min-w-[120px]">
                        {key}:
                      </span>
                      <span className="text-sm text-gray-900">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Documents */}
          {activity.documents && activity.documents.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Documents ({activity.documents.length})
              </label>
              <div className="space-y-2">
                {activity.documents.map((doc: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileOutlined className="text-green-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {doc.file_name}
                        </p>
                        {doc.description && (
                          <p className="text-xs text-gray-600 truncate">
                            {doc.description}
                          </p>
                        )}
                      </div>
                    </div>
                    {doc.file_url && (
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium flex-shrink-0 ml-2"
                      >
                        Download
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ActivityDetailModal;