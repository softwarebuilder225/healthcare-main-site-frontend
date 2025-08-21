import React from "react";
import { CheckCircleOutlined, EyeOutlined } from "@ant-design/icons";

interface WorkflowStatusProps {
  status?: string;
}
export default function WorkflowStatus({ status = "" }: WorkflowStatusProps) {
  return (
    <div className="p-4 rounded-xl bg-gray-50">
      <div className="flex items-center gap-1">
        <div
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
            status === "not_started" ||
            status === "not_started" ||
            status === "ai_generated" ||
            status === "locked" ||
            status === "revision_requested"
              ? "bg-white text-blue-500"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          Author
        </div>
        <div className="w-4">
          <div className={`h-full w-0`}>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 6 15 12 9 18" />
            </svg>
          </div>
        </div>
        <div
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
            status === "in_review"
              ? "bg-white text-blue-500"
              : status === "approved"
              ? "bg-gray-100 text-gray-600"
              : "bg-gray-100 text-gray-400"
          }`}
        >
          <EyeOutlined className="text-xs" />
          Review
        </div>
        <div className="w-4">
          <div className={`h-full w-0`}>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 6 15 12 9 18" />
            </svg>
          </div>
        </div>
        <div
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
            status === "approved"
              ? "bg-green-500 text-white"
              : "bg-gray-100 text-gray-400"
          }`}
        >
          <CheckCircleOutlined className="text-xs" />
          Approve
        </div>
      </div>
    </div>
  );
}
