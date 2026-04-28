import React, { useState } from "react";

import { ListChecks } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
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
      info: "bg-primary/5 border-primary/20 text-kitsa-navy",
      "": "",
    };
    return (
      <div className={`mb-4 p-3 rounded-md border text-sm ${messageClasses[messageType]} relative`}>
        <div className="pr-6">{message}</div>
        <button type="button" onClick={() => { setMessage(""); setMessageType(""); }} className="absolute top-2 right-2 text-current hover:text-muted-foreground rounded-sm" aria-label="Close message">✕</button>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Criteria"
      subtitle="Define the criteria type, weight, and text."
      headerIcon={<ListChecks className="h-5 w-5" />}
      size="lg"
      bodyClassName="p-6"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Close"
            variant="tertiary"
            size="large"
            onClick={onClose}
            className="rounded-full px-6"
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
            className="rounded-full px-6"
          />
        </div>
      }
    >
          {renderMessage()}

          <div className="flex flex-col gap-6">
            {/* Type and Weight */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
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
                <label className="block text-sm font-medium text-foreground mb-2">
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

            {/* Criteria Text */}
            <div className="flex flex-col" style={{ minHeight: "220px" }}>
              <label className="block text-sm font-medium text-foreground mb-2">
                Criteria Text
              </label>
              <textarea
                className="flex-1 w-full p-3 rounded-lg border-2 border-border hover:border-foreground/30 focus:border-primary focus:ring-4 focus:ring-ring/15 focus:outline-none transition-colors resize-none text-sm"
                value={criteriaText}
                onChange={(e) => setCriteriaText(e.target.value)}
                placeholder="Enter criteria text..."
              />
            </div>
          </div>
    </Modal>
  );
}
