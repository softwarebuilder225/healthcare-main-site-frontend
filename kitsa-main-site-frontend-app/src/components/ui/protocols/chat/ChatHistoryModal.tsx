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
      <div className="bg-card rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Conversations</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-muted-foreground transition-colors"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <ul>
            {conversations.map((item, idx) => (
              <li
                className="p-4 m-2 border border-border rounded-2xl space-y-3 text-muted-foreground hover:text-muted-foreground transition-colors shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05),0_8px_16px_-2px_rgba(0,0,0,0.3)] cursor-pointer hover:shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1),0_8px_16px_-2px_rgba(0,0,0,0.4)] transition-shadow"
                key={idx}
                onClick={() => onSelect(item)}
              >
                {item.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
