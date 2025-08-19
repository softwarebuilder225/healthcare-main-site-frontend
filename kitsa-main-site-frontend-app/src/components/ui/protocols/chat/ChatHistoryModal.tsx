import React from "react";

import { CloseOutlined } from "@ant-design/icons";

import { ConversationHistoryItem } from "@/types/protocol-agent";

interface ChatHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: ConversationHistoryItem[];
  onSelect: (item: ConversationHistoryItem) => void | Promise<void>;
}

export default function ChatHistoryModal({
  isOpen,
  onSelect,
  onClose,
  conversations,
}: ChatHistoryModalProps) {
  if (!isOpen) return;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Conversations</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]"></div>
      </div>
    </div>
  );
}
