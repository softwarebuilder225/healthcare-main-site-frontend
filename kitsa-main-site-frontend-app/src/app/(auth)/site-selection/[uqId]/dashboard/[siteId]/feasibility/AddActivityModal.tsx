"use client";
import React, { useState } from "react";
import { PlusOutlined, DeleteOutlined, LoadingOutlined } from "@ant-design/icons";
import CreatableSelect from "react-select/creatable";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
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

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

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

  const validateFile = (file: File): string | null => {
    const fileName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext));

    if (!hasValidExtension) {
      return `Invalid file type. Allowed types: ${ALLOWED_EXTENSIONS.join(', ')}`;
    }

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
      // Build activity_info object from key-value pairs
      const activityInfo: Record<string, string> = {};
      activityInfoFields.forEach((field) => {
        if (field.key.trim() && field.value.trim()) {
          activityInfo[field.key.trim()] = field.value.trim();
        }
      });

      // Prepare files and descriptions arrays
      const files: File[] = [];
      const fileDescriptions: string[] = [];

      documents.forEach((doc) => {
        if (doc.file) {
          files.push(doc.file);
          fileDescriptions.push(doc.description.trim() || '');
        }
      });

      // Build data object matching the API interface
      const activityData = {
        site_selection_site_id: parseInt(siteSelectionSiteId),
        activity_type: activityType,
        activity_detail: activityDetail.trim(),
        activity_info: Object.keys(activityInfo).length > 0 ? activityInfo : undefined,
        priority: priority as 'low' | 'medium' | 'high' | 'urgent',
        tags: tags.map((tag) => tag.value),
        notes: notes.trim() || undefined,
        files: files.length > 0 ? files : undefined,
        file_descriptions: fileDescriptions.length > 0 ? fileDescriptions : undefined,
      };

      // Call API function with typed data
      await addSiteSelectionActivity(activityData);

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
    if (!activityType || !activityDetail.trim()) return false;

    // If activity type is document_upload, require at least one file
    if (activityType === 'document_upload') {
      const hasFiles = documents.some(doc => doc.file !== null);
      if (!hasFiles) return false;
    }

    return true;
  };

  const creatableSelectStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      minHeight: "41.13px",
      borderRadius: "10px",
      borderColor: "#D1D5DB",
      boxShadow: state.isFocused ? "0 0 0 1.5px #1677ff" : provided.boxShadow,
      "&:hover": { borderColor: "#1677ff" },
      backgroundColor: state.isDisabled ? "#f4f4f5" : "#fff",
    }),
    multiValue: (provided: any) => ({
      ...provided,
      backgroundColor: "#e6fffb",
      border: "1px solid #e6fffb",
      borderRadius: "4px",
      padding: "0 4px",
    }),
    multiValueLabel: (provided: any) => ({
      ...provided,
      color: "#00474f",
      fontSize: "14px",
    }),
    multiValueRemove: (provided: any) => ({
      ...provided,
      color: "#00474f",
      ":hover": {
        backgroundColor: "#b7eb8f",
        color: "#00474f",
      },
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
          />
          <Button
            variant="secondary"
            title="Add Activity"
            onClick={handleSubmit}
            disabled={!isFormValid() || isSaving}
            endIcon={isSaving ? <LoadingOutlined className="animate-spin" /> : null}
          />
        </div>
      }
    >
      <div className="px-6 py-6 space-y-6">
        {/* Activity Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Activity Type <span className="text-red-500">*</span>
          </label>
          <Select
            options={activityTypeOptions}
            value={activityTypeOptions.find((t) => t.value === activityType) || null}
            onChange={(selected: any) => selected && setActivityType(selected.value)}
            placeholder="Select activity type"
            isDisabled={isSaving}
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

        {/* Activity Info Fields */}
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
            />
          </div>
          {activityInfoFields.map((field) => (
            <div key={field.id} className="flex gap-2 items-start mb-2">
              <TextField
                id={`key-${field.id}`}
                value={field.key}
                onChange={(e) => handleActivityInfoFieldChange(field.id, "key", e.target.value)}
                placeholder="Key"
                disabled={isSaving}
              />
              <TextField
                id={`value-${field.id}`}
                value={field.value}
                onChange={(e) => handleActivityInfoFieldChange(field.id, "value", e.target.value)}
                placeholder="Value"
                disabled={isSaving}
              />
              <button
                onClick={() => handleRemoveActivityInfoField(field.id)}
                disabled={isSaving}
                className="p-2 text-red-500 hover:bg-red-50 rounded"
                aria-label="Remove field"
              >
                <DeleteOutlined />
              </button>
            </div>
          ))}
        </div>

        {/* Documents */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Documents {activityType === 'document_upload' && <span className="text-red-500">*</span>}
            </label>
            {documents.length < 10 && (
              <Button
                variant="tertiary"
                title="Add Document"
                size="small"
                onClick={handleAddDocument}
                disabled={isSaving}
                startIcon={<PlusOutlined />}
              />
            )}
          </div>
          {documents.map((doc) => (
            <div key={doc.id} className="border rounded-lg p-3 mb-2 bg-gray-50">
              <div className="flex gap-2 mb-2">
                <div className="flex-1">
                  <input
                    type="file"
                    accept={ALLOWED_EXTENSIONS.join(',')}
                    onChange={(e) => handleDocumentFileChange(doc.id, e.target.files?.[0] || null)}
                    disabled={isSaving}
                    className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {doc.file && (
                    <p className="text-xs text-gray-600 mt-1">
                      {doc.file.name} ({(doc.file.size / 1024).toFixed(2)} KB)
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveDocument(doc.id)}
                  disabled={isSaving}
                  className="p-2 text-red-500 hover:bg-red-100 rounded"
                  aria-label="Remove document"
                >
                  <DeleteOutlined />
                </button>
              </div>
              <TextField
                id={`desc-${doc.id}`}
                value={doc.description}
                onChange={(e) => handleDocumentDescriptionChange(doc.id, e.target.value)}
                placeholder="Description (optional)"
                disabled={isSaving}
              />
            </div>
          ))}
          {activityType === 'document_upload' && documents.length === 0 && (
            <p className="text-sm text-red-500 mb-2">At least one document is required for document upload activities</p>
          )}
          <p className="text-xs text-gray-500">
            Max 10 files. Allowed: {ALLOWED_EXTENSIONS.join(', ')} (Max {MAX_FILE_SIZE / (1024 * 1024)}MB each)
          </p>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
          <Select
            options={priorityOptions}
            value={priorityOptions.find((p) => p.value === priority) || null}
            onChange={(selected: any) => selected && setPriority(selected.value)}
            placeholder="Select priority"
            isDisabled={isSaving}
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
          <CreatableSelect
            isMulti
            options={tagOptions}
            value={tags}
            onChange={(newValue: any) => setTags(newValue || [])}
            placeholder="Select or create tags..."
            isDisabled={isSaving}
            styles={creatableSelectStyles}
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
          <TextField
            id="notes"
            multiple={true}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional notes..."
            rows={3}
            maxLength={500}
            showCounter={true}
            disabled={isSaving}
          />
        </div>
      </div>
    </Modal>
  );
};

export default AddActivityModal;