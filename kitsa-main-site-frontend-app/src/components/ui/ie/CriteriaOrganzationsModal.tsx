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
      info: "bg-primary/5 border-primary/20 text-kitsa-navy",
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
          className="absolute top-2 right-2 text-current hover:text-muted-foreground rounded-sm"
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
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-background">
              <th className="px-4 py-2 text-left text-sm text-foreground font-semibold">ID</th>
              <th className="px-4 py-2 text-left text-sm text-foreground font-semibold">Name</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {sourceItem.org_ids.map((item, idx) => (
              <tr key={idx} className="hover:bg-background border-b border-border">
                <td className="px-4 py-2 text-muted-foreground">{item.id}</td>
                <td className="px-4 py-2 text-foreground">{item.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-muted-foreground">No organizations assigned yet.</p>
      )}
    </Modal>
  );
}
