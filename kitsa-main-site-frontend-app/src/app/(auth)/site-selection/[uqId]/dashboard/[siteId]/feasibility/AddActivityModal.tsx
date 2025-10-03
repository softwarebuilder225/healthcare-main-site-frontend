"use client";
import React, { useState } from "react";
import { PlusOutlined, DeleteOutlined, LoadingOutlined } from "@ant-design/icons";
import CreatableSelect from "react-select/creatable";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Autocomplete from "@/components/ui/Autocomplete";
import { addSiteSelectionActivity } from "@/app/api/site-selection";
import { showErrorToast } from "@/components/ui/Toast";

interface AddActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivityAdded: () => void;
  siteSelectionSiteId: string;
  activityTypeOptions: Array<{ label: string; value: string }>;
  priorityOptions: Array<{ label: string; value: string }>;
  tagOptions: Array<{ label: string; value: string }>;
}

interface ActivityInfoField {
  id: string;
  key: string;
  value: string;
}

interface DocumentUpload {
  id: string;
  file: File | null;
  description: string;
}

// Allowed file extensions based on backend settings
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

const AddActivityModal: React.FC<AddActivityModalProps> = ({
  isOpen,
  onClose,
  onActivityAdded,
  siteSelectionSiteId,
  activityTypeOptions,
  priorityOptions,
  tagOptions,
}) => {
  const [activityType, setActivityType] = useState<string>("");
  const [activityDetail, setActivityDetail] = useState("");
  const [priority, setPriority] = useState<string>("medium");
  const [tags, setTags] = useState<Array<{ label: string; value: string }>>([]);
  const [notes, setNotes] = useState("");
  const [activityInfoFields, setActivityInfoFields] = useState<ActivityInfoField[]>([]);
  const [documents, setDocuments] = useState<DocumentUpload[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Activity Info Field Management
  const handleAddActivityInfoField = () => {
    setActivityInfoFields([
      ...activityInfoFields,
      { id: Date.now().toString(), key: "", value: "" },
    ]);
  };

  const handleRemoveActivityInfoField = (id: string) => {
    setActivityInfoFields(activityInfoFields.filter((field) => field.id !== id));
  };

  const handleActivityInfoFieldChange = (
    id: string,
    type: "key" | "value",
    newValue: string
  ) => {
    setActivityInfoFields(
      activityInfoFields.map((field) =>
        field.id === id ? { ...field, [type]: newValue } : field
      )
    );
  };

  // Document Upload Management
  const validateFile = (file: File): string | null => {
    // Check file extension
    const fileName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext));

    if (!hasValidExtension) {
      return `Invalid file type. Allowed types: ${ALLOWED_EXTENSIONS.join(', ')}`;
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return `File size exceeds maximum limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB`;
    }

    return null;
  };

  const handleAddDocument = () => {
    if (documents.length >= 10) {
      showErrorToast("Maximum of 10 documents allowed per activity");
      return;
    }
    setDocuments([
      ...documents,
      { id: Date.now().toString(), file: null, description: "" },
    ]);
  };

  const handleRemoveDocument = (id: string) => {
    setDocuments(documents.filter((doc) => doc.id !== id));
  };

  const handleDocumentFileChange = (id: string, file: File | null) => {
    if (file) {
      const validationError = validateFile(file);
      if (validationError) {
        showErrorToast(validationError);
        return;
      }
    }

    setDocuments(
      documents.map((doc) =>
        doc.id === id ? { ...doc, file } : doc
      )
    );
  };

  const handleDocumentDescriptionChange = (id: string, description: string) => {
    setDocuments(
      documents.map((doc) =>
        doc.id === id ? { ...doc, description } : doc
      )
    );
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      const tagsArray = tags.map((tag) => tag.value);

      // Build activity_info object from key-value pairs
      const activityInfo: Record<string, string> = {};
      activityInfoFields.forEach((field) => {
        if (field.key.trim() && field.value.trim()) {
          activityInfo[field.key.trim()] = field.value.trim();
        }
      });

      // Check if we have documents to upload
      const hasDocuments = documents.some((doc) => doc.file);

      if (hasDocuments) {
        // Use FormData for file uploads
        const formData = new FormData();

        // Add basic fields
        formData.append('site_selection_site_id', siteSelectionSiteId);
        formData.append('activity_type', activityType);
        formData.append('activity_detail', activityDetail.trim());
        formData.append('priority', priority);

        // Add optional fields as JSON strings
        if (tagsArray.length > 0) {
          formData.append('tags', JSON.stringify(tagsArray));
        }

        if (notes.trim()) {
          formData.append('notes', notes.trim());
        }

        if (Object.keys(activityInfo).length > 0) {
          formData.append('activity_info', JSON.stringify(activityInfo));
        }

        // Add files and their descriptions
        const fileDescriptions: (string | null)[] = [];
        documents.forEach((doc) => {
          if (doc.file) {
            formData.append('files', doc.file, doc.file.name);
            fileDescriptions.push(doc.description.trim() || null);
          }
        });

        if (fileDescriptions.length > 0) {
          formData.append('file_descriptions', JSON.stringify(fileDescriptions));
        }

        // Call API with FormData
        await addSiteSelectionActivity(formData);
      } else {
        // Use JSON for activities without documents
        await addSiteSelectionActivity({
          site_selection_site_id: parseInt(siteSelectionSiteId),
          activity_type: activityType as any,
          activity_detail: activityDetail.trim(),
          activity_info: Object.keys(activityInfo).length > 0 ? activityInfo : undefined,
          priority: priority as any,
          tags: tagsArray.length > 0 ? tagsArray : undefined,
          notes: notes.trim() || undefined,
        });
      }

      onActivityAdded();
      handleClose();
    } catch (error: any) {
      console.error("Error adding activity:", error);
      showErrorToast(error?.message || "Failed to add activity");
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setActivityType("");
    setActivityDetail("");
    setPriority("medium");
    setTags([]);
    setNotes("");
    setActivityInfoFields([]);
    setDocuments([]);
  };

  const handleClose = () => {
    if (!isSaving) {
      resetForm();
      onClose();
    }
  };

  const isFormValid = () => {
    if (!activityType) return false;
    if (!activityDetail.trim()) return false;
    // Remove document requirement for document_upload type
    return true;
  };

  const handleActivityTypeChange = (selected: any) => {
    if (selected && selected.value) {
      setActivityType(selected.value);
      // Don't auto-add documents anymore - let user decide
    }
  };

  // Handle tag change - support both existing and new tags
  const handleTagChange = (newValue: any) => {
    if (newValue) {
      setTags(newValue);
    } else {
      setTags([]);
    }
  };

  // Custom styles for CreatableSelect to match the Autocomplete component
  const creatableSelectStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      minHeight: "41.13px",
      borderRadius: "10px",
      borderColor: "#D1D5DB",
      boxShadow: state.isFocused ? "0 0 0 1.5px #1677ff" : provided.boxShadow,
      "&:hover": {
        borderColor: "#1677ff",
      },
      backgroundColor: state.isDisabled ? "#f4f4f5" : "#fff",
    }),
    multiValue: (provided: any) => ({
      ...provided,
      backgroundColor: "#e6fffb",
      border: "1px solid #e6fffb",
      borderRadius: "4px",
      padding: "0 4px",
      display: "flex",
      alignItems: "center",
      margin: "2px 4px 2px 0",
      minHeight: "24px",
      height: "24px",
    }),
    multiValueLabel: (provided: any) => ({
      ...provided,
      color: "#262626",
      fontWeight: 400,
      fontSize: "1em",
      padding: "0 4px 0 4px",
      lineHeight: 1.2,
      display: "flex",
      alignItems: "center",
    }),
    multiValueRemove: (provided: any) => ({
      ...provided,
      background: "#13c2c2",
      borderRadius: "20px",
      color: "#fff",
      fontSize: "10px",
      margin: "0 2px 0 0",
      cursor: "pointer",
      padding: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "14px",
      width: "14px",
      minWidth: "14px",
      ":hover": {
        backgroundColor: "#13c2c2",
        color: "#fff",
      },
    }),
    clearIndicator: (provided: any) => ({
      ...provided,
      display: "none",
    }),
    input: (provided: any) => ({
      ...provided,
      padding: "0 !important",
      margin: "0 !important",
    }),
    valueContainer: (provided: any) => ({
      ...provided,
      padding: "3px 9px",
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      textAlign: "left",
      color: state.isSelected ? "#1677ff" : "#212121",
      backgroundColor: state.isSelected
        ? "#E0F2FE"
        : state.isFocused
        ? "#F0F7FF"
        : "#fff",
      fontWeight: state.isSelected ? 600 : 500,
      borderRadius: "8px",
      padding: "8px 12px",
      cursor: "pointer",
      transition: "background 0.2s, color 0.2s",
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: "10px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      zIndex: 20,
    }),
    menuList: (provided: any) => ({
      ...provided,
      padding: "4px",
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: "#A0A0A0",
      fontSize: "14px",
    }),
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add New Activity"
      size="lg"
      disableBackdropClose={isSaving}
      disableEscapeClose={isSaving}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="tertiary"
            title="Cancel"
            onClick={handleClose}
            disabled={isSaving}
            className="px-6 py-2"
          />
          <Button
            variant="secondary"
            title="Add Activity"
            onClick={handleSubmit}
            disabled={!isFormValid() || isSaving}
            endIcon={isSaving ? <LoadingOutlined className="animate-spin" /> : null}
            className="px-6 py-2"
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        <div className="space-y-6">
          {/* Activity Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Activity Type <span className="text-red-500">*</span>
            </label>
            <Select
              options={activityTypeOptions}
              value={
                activityTypeOptions.find((type) => type.value === activityType) || null
              }
              onChange={handleActivityTypeChange}
              placeholder="Select activity type"
              isDisabled={isSaving}
              isClearable={false}
            />
          </div>

          {/* Activity Detail */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Activity Detail <span className="text-red-500">*</span>
            </label>
            <TextField
              id="activity-detail"
              multiple={true}
              value={activityDetail}
              onChange={(e) => setActivityDetail(e.target.value)}
              placeholder="Enter activity details..."
              rows={4}
              maxLength={500}
              showCounter={true}
              disabled={isSaving}
            />
          </div>

          {/* Activity Info (Key-Value Pairs) - Always show */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Activity Information (Optional)
              </label>
              <Button
                variant="tertiary"
                title="Add Field"
                size="small"
                onClick={handleAddActivityInfoField}
                disabled={isSaving}
                startIcon={<PlusOutlined />}
                className="text-xs"
              />
            </div>
            {activityInfoFields.length > 0 && (
              <div className="space-y-2">
                {activityInfoFields.map((field) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <TextField
                        id={`activity-info-key-${field.id}`}
                        type="text"
                        value={field.key}
                        onChange={(e) =>
                          handleActivityInfoFieldChange(field.id, "key", e.target.value)
                        }
                        placeholder="Key (e.g., reviewer, upload_reason)"
                        disabled={isSaving}
                      />
                    </div>
                    <div className="flex-1">
                      <TextField
                        id={`activity-info-value-${field.id}`}
                        type="text"
                        value={field.value}
                        onChange={(e) =>
                          handleActivityInfoFieldChange(field.id, "value", e.target.value)
                        }
                        placeholder="Value"
                        disabled={isSaving}
                      />
                    </div>
                    <button
                      onClick={() => handleRemoveActivityInfoField(field.id)}
                      disabled={isSaving}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50"
                      aria-label="remove-field"
                    >
                      <DeleteOutlined />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Add custom key-value pairs for structured activity information
            </p>
          </div>

          {/* Document Upload Section - Always show as optional */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Documents (Optional)
              </label>
              {documents.length < 10 && (
                <Button
                  variant="tertiary"
                  title="Add Document"
                  size="small"
                  onClick={handleAddDocument}
                  disabled={isSaving}
                  startIcon={<PlusOutlined />}
                  className="text-xs"
                />
              )}
            </div>
            {documents.length > 0 && (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div key={doc.id} className="border border-gray-300 rounded-lg p-3">
                    <div className="flex gap-2 items-start mb-2">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          File
                        </label>
                        <input
                          type="file"
                          accept={ALLOWED_EXTENSIONS.join(',')}
                          onChange={(e) =>
                            handleDocumentFileChange(
                              doc.id,
                              e.target.files?.[0] || null
                            )
                          }
                          disabled={isSaving}
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        {doc.file && (
                          <p className="text-xs text-gray-600 mt-1">
                            Selected: {doc.file.name} ({(doc.file.size / 1024).toFixed(2)} KB)
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleRemoveDocument(doc.id)}
                        disabled={isSaving}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50 mt-5"
                        aria-label="remove-document"
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Description (Optional)
                      </label>
                      <TextField
                        id={`document-description-${doc.id}`}
                        type="text"
                        value={doc.description}
                        onChange={(e) =>
                          handleDocumentDescriptionChange(doc.id, e.target.value)
                        }
                        placeholder="Document description"
                        disabled={isSaving}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Maximum 10 documents allowed. Supported formats: {ALLOWED_EXTENSIONS.join(', ')}
              <br />
              Maximum file size: {MAX_FILE_SIZE / (1024 * 1024)}MB per file
            </p>
          </div>

          {/* Priority Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <Select
              options={priorityOptions}
              value={
                priorityOptions.find((p) => p.value === priority) || null
              }
              onChange={(selected: any) => {
                if (selected && selected.value) {
                  setPriority(selected.value);
                }
              }}
              placeholder="Select priority"
              isDisabled={isSaving}
              isClearable={false}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (Optional)
            </label>
            <CreatableSelect
              isMulti
              options={tagOptions}
              value={tags}
              onChange={handleTagChange}
              placeholder="Select or type to create new tags..."
              isDisabled={isSaving}
              styles={creatableSelectStyles}
              formatCreateLabel={(inputValue) => `Create "${inputValue}"`}
              components={{
                ClearIndicator: () => null,
              }}
            />
            <p className="text-xs text-gray-500 mt-1">
              Select existing tags or type to create new ones
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <TextField
              id="notes"
              multiple={true}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter any notes..."
              rows={3}
              maxLength={500}
              showCounter={true}
              disabled={isSaving}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AddActivityModal;