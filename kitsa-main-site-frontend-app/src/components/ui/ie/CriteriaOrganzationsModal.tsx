"use client";

import React, { useState } from "react";

import { Building2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { IESourceItem } from "@/types/ie";

interface CriteriaOrganizationsModalProps {
  isOpen: boolean;
  sourceItem: IESourceItem;
  onClose: () => void;
}

export default function CriteriaOrganizationsModal({
  isOpen,
  sourceItem,
  onClose,
}: CriteriaOrganizationsModalProps) {
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info" | "">("");

  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "",
    };

    return (
      <div
        className={`mb-4 p-3 rounded-md border text-sm ${messageClasses[messageType]} relative`}
      >
        <div className="pr-6">{message}</div>
        <button
          type="button"
          onClick={() => { setMessage(""); setMessageType(""); }}
          className="absolute top-2 right-2 text-current hover:text-gray-600 rounded-sm"
          aria-label="Close message"
        >✕</button>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Organizations"
      subtitle="Organizations assigned to this criteria source."
      headerIcon={<Building2 className="h-5 w-5" />}
      size="lg"
      bodyClassName="p-6"
      footer={
        <div className="flex justify-end">
          <Button
            title="Close"
            variant="tertiary"
            size="large"
            onClick={onClose}
            className="rounded-full px-6"
          />
        </div>
      }
    >
      {renderMessage()}

      {sourceItem.org_ids && sourceItem.org_ids.length > 0 ? (
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left text-sm text-gray-700 font-semibold">ID</th>
              <th className="px-4 py-2 text-left text-sm text-gray-700 font-semibold">Name</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {sourceItem.org_ids.map((item, idx) => (
              <tr key={idx} className="hover:bg-gray-50 border-b border-gray-100">
                <td className="px-4 py-2 text-gray-600">{item.id}</td>
                <td className="px-4 py-2 text-gray-900">{item.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-gray-500">No organizations assigned yet.</p>
      )}
    </Modal>
  );
}
