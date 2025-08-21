import React from "react";

import {
  CheckCircleOutlined,
  MenuOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { Protocol, ProtocolSection } from "@/types/protocol-agent";
import { showSuccessToast } from "../../Toast";

import Button from "../../Button";
import RichTextEditor from "./RichTextEditor";

interface ApprovalContentProps {
  setMobileMenuOpen: (value: boolean) => void;
  protocol?: Protocol | null;
  section?: ProtocolSection | null;
  isEditing: boolean;
  setIsEditing: (value: boolean) => void;
  editableContent: string;
  setEditableContent: (value: string) => void;
}
export default function ApprovalContent({
  setMobileMenuOpen,
  protocol,
  section,
  isEditing,
  setIsEditing,
  editableContent,
  setEditableContent,
}: ApprovalContentProps) {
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

  return (
    <>
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-3 pb-4 bg-white border-b">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <MenuOutlined className="text-xl" />
          </button>
          <div className="w-10" />
        </div>

        {/* Document Header */}
        <div className="p-3 border-b bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-500">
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
          <div className="mx-6 mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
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
    </>
  );
}
