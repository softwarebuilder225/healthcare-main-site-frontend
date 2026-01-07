import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import TiptapEditor from "@/components/ui/protocols/chat/TiptapEditor";

interface QASectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: Record<string, any>) => void;
  title: string;
  questions: any[];
  formData: Record<string, any>;
  onInputChange: (questionId: string, value: any) => void;
  loading: boolean;
}

export default function QASectionModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  questions,
  formData,
  onInputChange,
  loading,
}: QASectionModalProps) {
  // Local state for form data - only updates parent on save
  const [localFormData, setLocalFormData] = useState<Record<string, any>>({});

  // Helper function to deduplicate array values
  const deduplicateArray = (arr: any[]): any[] => {
    if (!Array.isArray(arr)) return arr;
    return Array.from(new Set(arr));
  };

  // Helper function to convert labels to values for multiselect options
  const normalizeMultiselectValue = (
    value: any,
    options: Array<{ label: string; value: string }>
  ): any => {
    if (!value) return value;

    if (Array.isArray(value)) {
      // Convert labels to values and deduplicate
      const normalizedValues = new Set<string>();
      value.forEach((v: string) => {
        // Check if it's already a value
        const optionByValue = options.find((opt: any) => opt.value === v);
        if (optionByValue) {
          normalizedValues.add(optionByValue.value);
        } else {
          // Check if it's a label
          const optionByLabel = options.find((opt: any) => opt.label === v);
          if (optionByLabel) {
            normalizedValues.add(optionByLabel.value);
          } else {
            // Keep as-is if not found
            normalizedValues.add(v);
          }
        }
      });
      return Array.from(normalizedValues);
    }

    return value;
  };

  // Helper function to deduplicate and normalize multiselect values
  const deduplicateMultiselectValue = (value: any, question: any): any => {
    if (!value) return value;

    const options =
      question.allowed_values?.options?.map((option: any) => ({
        label: option.label || option,
        value: option.value || option,
      })) || [];

    if (question.form_field_type === "multiselect") {
      // For multiselect, normalize and deduplicate array
      return normalizeMultiselectValue(value, options);
    }

    if (question.form_field_type === "multiselect_with_other") {
      if (Array.isArray(value)) {
        // Convert array format to standard/custom format
        const standardSet = new Set(options.map((opt: any) => opt.value));
        const standardLabelSet = new Set(options.map((opt: any) => opt.label));
        const standardValues = new Set<string>();
        const customValues = new Set<string>();

        value.forEach((v: string) => {
          if (standardSet.has(v)) {
            standardValues.add(v);
          } else if (standardLabelSet.has(v)) {
            const option = options.find((opt: any) => opt.label === v);
            if (option) {
              standardValues.add(option.value);
            }
          } else {
            customValues.add(v);
          }
        });

        return {
          standard: Array.from(standardValues),
          custom: Array.from(customValues),
        };
      } else if (typeof value === "object" && value.standard !== undefined) {
        // Normalize standard values (convert labels to values) and deduplicate
        const normalizedStandard = normalizeMultiselectValue(
          value.standard,
          options
        );
        return {
          standard: normalizedStandard,
          custom: deduplicateArray(value.custom || []),
        };
      }
    }

    return value;
  };

  // Initialize local form data only when modal opens (not when formData changes)
  useEffect(() => {
    if (isOpen) {
      // Extract only the data for questions in this section (excluding year_established)
      const sectionData: Record<string, any> = {};
      questions
        .filter(
          (question: any) =>
            question.question_id !== "year_established" &&
            !question.label?.toLowerCase().includes("year established")
        )
        .forEach((question) => {
          const rawValue = formData[question.question_id];

          // Deduplicate values for multiselect and multiselect_with_other fields
          if (
            question.form_field_type === "multiselect" ||
            question.form_field_type === "multiselect_with_other"
          ) {
            sectionData[question.question_id] = deduplicateMultiselectValue(
              rawValue,
              question
            );
          } else {
            sectionData[question.question_id] = rawValue;
          }
        });
      setLocalFormData(sectionData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]); // Only reinitialize when modal opens/closes, not when formData changes

  // Local input change handler - updates local state only
  const handleLocalInputChange = (questionId: string, value: any) => {
    setLocalFormData((prev) => ({ ...prev, [questionId]: value }));
  };

  if (!isOpen) return null;

  const renderFormField = (question: any) => {
    const { question_id, label, form_field_type, allowed_values } = question;
    const value = localFormData[question_id];

    switch (form_field_type) {
      case "number":
        return (
          <div
            key={question_id}
            className="mb-4 w-full md:w-full lg:w-1/3 pr-2"
          >
            <TextField
              label={label}
              type="number"
              value={value || ""}
              onChange={(e) =>
                handleLocalInputChange(
                  question_id,
                  parseInt(e.target.value) || null
                )
              }
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
              showArrow={false}
            />
          </div>
        );

      case "textarea":
        return (
          <div key={question_id} className="mb-4 w-full">
            <TextField
              label={label}
              multiple={true}
              rows={4}
              value={value || ""}
              onChange={(e) =>
                handleLocalInputChange(question_id, e.target.value)
              }
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );

      case "boolean":
        return (
          <div key={question_id} className="mb-4 w-full">
            <Checkbox
              label={label}
              checked={value || false}
              onChange={(e) =>
                handleLocalInputChange(question_id, e.target.checked)
              }
            />
          </div>
        );

      case "multiselect":
        const multiselectOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        // Get current selected values (handle both value and label matching)
        const currentSelectedValues: string[] = [];
        if (Array.isArray(value) && value.length > 0) {
          value.forEach((v: string) => {
            // Check if it's a value
            const optionByValue = multiselectOptions.find(
              (opt: any) => opt.value === v
            );
            if (optionByValue) {
              currentSelectedValues.push(optionByValue.value);
            } else {
              // Check if it's a label
              const optionByLabel = multiselectOptions.find(
                (opt: any) => opt.label === v
              );
              if (optionByLabel) {
                currentSelectedValues.push(optionByLabel.value);
              } else {
                // Keep as-is if not found (might be a custom value)
                currentSelectedValues.push(v);
              }
            }
          });
        }

        // Filter out already selected options from dropdown
        const availableMultiselectOptions = multiselectOptions.filter(
          (option: any) => !currentSelectedValues.includes(option.value)
        );

        // Normalize value to use option values (not labels)
        const normalizedValue = currentSelectedValues.map((v: string) => {
          const option = multiselectOptions.find((opt: any) => opt.value === v);
          return {
            label: option?.label || v,
            value: v,
          };
        });

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <Autocomplete
              isMulti={true}
              options={availableMultiselectOptions}
              value={normalizedValue}
              onChange={(selected) => {
                const values = selected
                  ? selected.map((item: any) => item.value)
                  : [];
                // Deduplicate values
                const deduplicatedValues = Array.from(new Set(values));
                handleLocalInputChange(question_id, deduplicatedValues);
              }}
              placeholder={`Select ${label.toLowerCase()}`}
              fullWidth
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              styles={{
                menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>
        );

      case "multiselect_with_other":
        const standardOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        let standardValue: Array<{ label: string; value: string }> = [];
        let customValue: Array<{ label: string; value: string }> = [];

        if (
          value &&
          typeof value === "object" &&
          value.standard !== undefined
        ) {
          // Deduplicate and normalize standard values (handle both label and value)
          const standardValuesSet = new Set<string>();
          (value.standard || []).forEach((v: string) => {
            // Check if it's a value
            const optionByValue = standardOptions.find(
              (opt: any) => opt.value === v
            );
            if (optionByValue) {
              standardValuesSet.add(optionByValue.value);
            } else {
              // Check if it's a label
              const optionByLabel = standardOptions.find(
                (opt: any) => opt.label === v
              );
              if (optionByLabel) {
                standardValuesSet.add(optionByLabel.value);
              }
            }
          });

          standardValue = Array.from(standardValuesSet).map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));

          // Deduplicate custom values
          const customValuesSet = new Set<string>(value.custom || []);
          customValue = Array.from(customValuesSet).map((v: string) => ({
            label: v,
            value: v,
          }));
        } else if (Array.isArray(value)) {
          const standardSet = new Set(
            standardOptions.map((opt: any) => opt.value)
          );
          const standardLabelSet = new Set(
            standardOptions.map((opt: any) => opt.label)
          );
          const standardValuesSet = new Set<string>();
          const customValuesSet = new Set<string>();

          value.forEach((v: string) => {
            if (standardSet.has(v)) {
              standardValuesSet.add(v);
            } else if (standardLabelSet.has(v)) {
              // It's a label, find the corresponding value
              const option = standardOptions.find(
                (opt: any) => opt.label === v
              );
              if (option) {
                standardValuesSet.add(option.value);
              }
            } else {
              customValuesSet.add(v);
            }
          });

          standardValue = Array.from(standardValuesSet).map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
          customValue = Array.from(customValuesSet).map((v: string) => ({
            label: v,
            value: v,
          }));
        }

        const handleStandardChange = (selected: any) => {
          const standardValues = selected
            ? selected.map((item: any) => item.value)
            : [];
          // Deduplicate the values
          const deduplicatedStandardValues = Array.from(
            new Set(standardValues)
          );

          const currentFormData = localFormData[question_id];
          let currentCustom: string[] = [];
          if (Array.isArray(currentFormData)) {
            const standardSet = new Set(
              standardOptions.map((opt: any) => opt.value)
            );
            currentCustom = currentFormData.filter(
              (v: string) => !standardSet.has(v)
            );
          } else if (
            currentFormData &&
            typeof currentFormData === "object" &&
            currentFormData.custom
          ) {
            currentCustom = currentFormData.custom;
          }
          // Deduplicate custom values too
          const deduplicatedCustom = Array.from(new Set(currentCustom));

          handleLocalInputChange(question_id, {
            standard: deduplicatedStandardValues,
            custom: deduplicatedCustom,
          });
        };

        const handleCustomChange = (selected: any) => {
          const customValues = selected
            ? selected.map((item: any) => item.value)
            : [];
          // Deduplicate custom values
          const deduplicatedCustomValues = Array.from(new Set(customValues));

          const currentFormData = localFormData[question_id];
          let currentStandard: string[] = [];
          if (Array.isArray(currentFormData)) {
            const standardSet = new Set(
              standardOptions.map((opt: any) => opt.value)
            );
            currentStandard = currentFormData.filter((v: string) =>
              standardSet.has(v)
            );
          } else if (
            currentFormData &&
            typeof currentFormData === "object" &&
            currentFormData.standard
          ) {
            currentStandard = currentFormData.standard;
          }
          // Deduplicate standard values too
          const deduplicatedStandard = Array.from(new Set(currentStandard));

          handleLocalInputChange(question_id, {
            standard: deduplicatedStandard,
            custom: deduplicatedCustomValues,
          });
        };

        // Filter out already selected options from the dropdown
        const selectedStandardValues = new Set(
          standardValue.map((item) => item.value)
        );
        const availableOptions = standardOptions.filter(
          (option: any) => !selectedStandardValues.has(option.value)
        );

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <div className="flex gap-3 flex-col xl:flex-row">
              <div className="flex-1">
                <Autocomplete
                  isMulti={true}
                  options={availableOptions}
                  value={standardValue}
                  onChange={handleStandardChange}
                  placeholder={`Select ${label.toLowerCase()}`}
                  fullWidth
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={{
                    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
                  }}
                />
              </div>
              <div className="flex-1">
                <CreatableAutocomplete
                  isMulti={true}
                  options={[]}
                  value={customValue}
                  onChange={handleCustomChange}
                  placeholder={`Add custom ${label.toLowerCase()}`}
                  fullWidth
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={{
                    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
                  }}
                />
              </div>
            </div>
          </div>
        );

      case "richtext":
        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-2">{label}</label>
            <TiptapEditor
              value={value || ""}
              onChange={(htmlContent) =>
                handleLocalInputChange(question_id, htmlContent)
              }
              readOnly={false}
              setSelectedText={() => {}}
              setSelectedRange={() => {}}
              selectedComment={null}
            />
          </div>
        );

      default:
        return (
          <div key={question_id} className="mb-4 w-full">
            <TextField
              label={label}
              type="text"
              value={value || ""}
              onChange={(e) =>
                handleLocalInputChange(question_id, e.target.value)
              }
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );
    }
  };

  const handleSubmit = () => {
    // Use local form data (which has the changes)
    onConfirm(localFormData);
  };

  const handleClose = () => {
    // Reset local form data when closing without saving
    setLocalFormData({});
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          <button
            onClick={handleClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Close"
          >
            <CloseOutlined style={{ fontSize: "20px" }} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="lg:flex lg:flex-wrap">
            {questions
              .filter(
                (question: any) =>
                  question.question_id !== "year_established" &&
                  !question.label?.toLowerCase().includes("year established")
              )
              .map((question: any) => renderFormField(question))}
          </div>
        </div>
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title={"Save"}
            variant="secondary"
            size="large"
            onClick={handleSubmit}
            disabled={loading}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
