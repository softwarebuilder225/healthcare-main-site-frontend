import React from "react";
import {
  CloseOutlined,
  LoadingOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { ProtocolSectionContent } from "@/types/protocol-agent";
import TiptapEditor from "./TiptapEditor";
import Loading from "./Loading";

export interface ContentVersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  loading?: boolean;
  contentVersion: ProtocolSectionContent | null;
}

export default function ContentVersionModal({
  isOpen,
  onClose,
  loading = false,
  contentVersion,
}: ContentVersionModalProps) {
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !loading) {
      onClose();
    }
  };

  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  // Don't render if not open
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
      tabIndex={-1}
    >
      <div
        className="bg-card rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden shadow-2xl transform transition-all duration-200 scale-100 flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="content-version-title"
        aria-describedby="content-version-description"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <MessageOutlined className="text-primary text-lg" />
            </div>
            <h2
              id="content-version-title"
              className="text-xl font-semibold text-foreground"
            >
              Content Version Details
            </h2>
          </div>
          <button
            onClick={handleCancel}
            className="text-muted-foreground hover:text-muted-foreground transition-colors p-2 rounded-lg hover:bg-muted"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="px-6 py-6 bg-background">
            {loading || !contentVersion ? (
              <Loading />
            ) : (
              <TiptapEditor
                value={contentVersion.content}
                onChange={(value) => {}}
                readOnly={true}
                setSelectedRange={() => {}}
                setSelectedText={() => {}}
                selectedComment={null}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
