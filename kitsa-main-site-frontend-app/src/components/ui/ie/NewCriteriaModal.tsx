import React, { useState } from "react";

import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import MainCard from "../MainCard";
import { weightOptions } from "@/constants";
import { AutocompleteOption } from "@/types/pipelines";
import Autocomplete from "../Autocomplete";

interface NewCriteriaModalProps {
  isOpen: boolean;
  onAdd: (type: string, weight: string, text: string) => void;
  onClose: () => void;
}

export default function NewCriteriaModal({
  isOpen,
  onAdd,
  onClose,
}: NewCriteriaModalProps) {
  if (!isOpen) return null;

  const [criteriaType, setCriteriaType] = useState<AutocompleteOption | null>(
    null
  );
  const [criteriaWeight, setCriteriaWeight] =
    useState<AutocompleteOption | null>(null);
  const [criteriaText, setCriteriaText] = useState<string>("");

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
          <h2 className="text-xl font-semibold">Add New Criteria</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Display message */}
          {renderMessage()}

          <MainCard className="p-6 flex flex-col h-[500px]" border={true}>
            {/* Type and Weight in a row */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Criteria Type
                </label>
                <Autocomplete
                  options={[
                    { label: "Inclusion", value: "inclusion" },
                    { label: "Exclusion", value: "exclusion" },
                  ]}
                  value={criteriaType}
                  onChange={setCriteriaType}
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                  menuPosition="fixed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Criteria Weight
                </label>
                <Autocomplete
                  options={weightOptions.map((item) => ({
                    label: item.label,
                    value: item.id,
                  }))}
                  value={criteriaWeight}
                  onChange={setCriteriaWeight}
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                  menuPosition="fixed"
                />
              </div>
            </div>

            {/* Criteria Text - fills remaining space */}
            <div className="flex flex-col flex-1 min-h-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Criteria Text
              </label>
              <textarea
                className="flex-1 w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                value={criteriaText}
                onChange={(e) => {
                  setCriteriaText(e.target.value);
                }}
                placeholder="Enter criteria text..."
              />
            </div>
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
          <Button
            title="Add Criteria"
            variant="secondary"
            size="large"
            onClick={() => {
              if (!criteriaType || !criteriaWeight || !criteriaText) return;
              onAdd(criteriaType.value, criteriaWeight.value, criteriaText);
              setCriteriaText("");
              setCriteriaType(null);
              setCriteriaWeight(null);
            }}
            disabled={!criteriaType || !criteriaWeight || !criteriaText}
          />
        </div>
      </div>
    </div>
  );
}
