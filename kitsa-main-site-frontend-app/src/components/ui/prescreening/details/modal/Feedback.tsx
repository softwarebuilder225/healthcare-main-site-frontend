"use client";

import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

// UI components
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

interface FeedbackModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  feedbacks: Record<string, string>;
  setFeedbacks: (feedbacks: Record<string, string>) => void;
  feedbackKey: string;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({
  open,
  setOpen,
  feedbacks,
  setFeedbacks,
  feedbackKey,
}) => {
  const [note, setNote] = useState("");

  useEffect(() => {
    setNote(feedbacks[feedbackKey] || "");
  }, [feedbacks, feedbackKey]);

  const handleClose = () => {
    setOpen(false);
  };

  const handleSave = async () => {
    setFeedbacks({ ...feedbacks, [feedbackKey]: note });
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-foreground/50 transition-opacity"
          onClick={handleClose}
        />

        {/* Modal panel */}
        <div className="relative z-10 inline-block w-full max-w-lg p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-card shadow-xl rounded-2xl">
          <div className="relative">
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute right-[-20px] top-[-20px] p-2 text-muted-foreground hover:text-muted-foreground transition-colors"
              aria-label="Close"
            >
              <CloseOutlined className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              {/* Header */}
              <div>
                <h2 className="text-md font-bold text-[#212121]">
                  Add Feedback
                </h2>
              </div>

              {/* Divider */}
              <div className="border-t border-border my-3" />

              {/* Content */}
              <div className="space-y-4">
                <TextField
                  id="activity-add-note"
                  fullWidth
                  multiple
                  rows={5}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Enter your feedback here..."
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  variant="tertiary"
                  title="Close"
                  onClick={handleClose}
                />
                <Button variant="secondary" title="Save" onClick={handleSave} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
