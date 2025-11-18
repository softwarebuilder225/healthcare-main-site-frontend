import React, { useEffect, useState } from "react";

import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import MainCard from "../MainCard";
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
  if (!isOpen) return null;

  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");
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
        className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}
      >
        <div className="pr-8">{message}</div>
        <button
          type="button"
          onClick={() => {
            setMessage("");
            setMessageType("");
          }}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-5xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Organizations</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Display message */}
          {renderMessage()}

          <MainCard className="p-6" border={true}>
            {sourceItem.org_ids && sourceItem.org_ids.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-[#f5f5f5]">
                    <th
                      className={`px-4 py-2 text-left text-sm text-[#262626] font-bold select-none`}
                    >
                      ID
                    </th>
                    <th
                      className={`px-4 py-2 text-left text-sm text-[#262626] font-bold select-none`}
                    >
                      Name
                    </th>
                    <th
                      className={`px-4 py-2 text-left text-sm text-[#262626] font-bold select-none`}
                    ></th>
                  </tr>
                </thead>
                <tbody className="font-normal text-sm">
                  {sourceItem.org_ids.map((item, idx) => (
                    <tr
                      key={idx}
                      className={`hover:bg-gray-50 border-b border-[#E0E0E0]`}
                    >
                      <td className="px-4 py-2">{item.id}</td>
                      <td className="px-4 py-2">{item.name}</td>
                      <td></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No organizations assigned yet.</p>
            )}
          </MainCard>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Close"
            variant="tertiary"
            size="large"
            onClick={onClose}
          />
        </div>
      </div>
    </div>
  );
}
