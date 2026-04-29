"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  PlusOutlined,
  DeleteOutlined,
  LoadingOutlined,
  FileOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Chip from "@/components/ui/Chip";
import CreateEditableAutocomplete from "@/components/ui/CreateEditableAutocomplete";
import {
  addSiteSelectionActivity,
  editSiteSelectionActivity,
} from "@/app/api/site-selection";
import { showErrorToast } from "@/components/ui/Toast";

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivityUpdated: () => void;
  siteId: string;
  trialId: string;
  moduleId: string;
  activityTypeOptions: Array<{ label: string; value: string }>;
  priorityOptions: Array<{ label: string; value: string }>;
  mode: "add" | "edit" | "detail";
  activity?: any;
}

interface ActivityInfoField {
  id: string;
  key: string;
  value: string;
}

interface DocumentUpload {
  id: string;
  file: File | null;
}

interface ExistingDocument {
  document_id?: number;
  file_name: string;
  file_path: string;
  markedForDeletion?: boolean;
}

const ALLOWED_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".jpg",
  ".jpeg",
  ".png",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ActivityModal: React.FC<ActivityModalProps> = ({
  isOpen,
  onClose,
  onActivityUpdated,
  siteId,
  trialId,
  moduleId,
  activityTypeOptions,
  priorityOptions,
  mode,
  activity,
}) => {
  // Form state
  const [activityType, setActivityType] = useState<string>("");
  const [activityDetail, setActivityDetail] = useState("");
  const [activityDate, setActivityDate] = useState<string>("");
  const [priority, setPriority] = useState<string>("medium");
  const [notes, setNotes] = useState("");
  const [activityInfoFields, setActivityInfoFields] = useState<
    ActivityInfoField[]
  >([]);
  const [documents, setDocuments] = useState<DocumentUpload[]>([]);
  const [existingDocuments, setExistingDocuments] = useState<
    ExistingDocument[]
  >([]);
  const [isSaving, setIsSaving] = useState(false);

  // Refs for priority select
  const priorityRefEdit = useRef<HTMLDivElement>(null);
  const priorityRefAdd = useRef<HTMLDivElement>(null);

  // Add state for tracking validation errors
  const [activityDetailError, setActivityDetailError] = useState<string>("");

  // Helper function to format date for input (YYYY-MM-DD)
  const formatDateForInput = (dateString: string): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toISOString().split("T")[0];
    } catch {
      return "";
    }
  };

  // Helper function to get today's date in YYYY-MM-DD format
  const getTodayDate = (): string => {
    return new Date().toISOString().split("T")[0];
  };

  // Helper function to get tomorrow's date in YYYY-MM-DD format (minimum selectable date)
  const getTomorrowDate = (): string => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  // Initialize form based on mode
  useEffect(() => {
    if (isOpen) {
      if (mode === "add") {
        resetForm();
        // Set default date to empty (null) for add mode
        setActivityDate("");
        setActivityDetailError(""); // Reset error
      } else if ((mode === "edit" || mode === "detail") && activity) {
        // Set basic fields
        setActivityType(activity.activity_type || "");
        setActivityDetail(activity.activity_detail || "");
        setPriority(activity.priority || "medium");
        setNotes(activity.notes || "");
        setActivityDetailError(""); // Reset error

        // Set activity date from activity_info or leave empty
        if (activity.activity_info?.date) {
          setActivityDate(formatDateForInput(activity.activity_info.date));
        } else {
          setActivityDate("");
        }

        // Convert activity_info object to fields array (excluding date if present)
        if (
          activity.activity_info &&
          typeof activity.activity_info === "object"
        ) {
          const infoFields = Object.entries(activity.activity_info)
            .filter(([key]) => key !== "date") // Exclude date as it has its own field
            .map(([key, value], index) => ({
              id: `${Date.now()}-${index}`,
              key,
              value: String(value),
            }));
          setActivityInfoFields(infoFields);
        } else {
          setActivityInfoFields([]);
        }

        // Set existing documents for edit mode
        if (mode === "edit" && activity.documents) {
          setExistingDocuments(
            activity.documents.map((doc: any) => ({
              document_id: doc.document_id,
              file_name: doc.file_name,
              file_path: doc.file_path,
              markedForDeletion: false,
            }))
          );
        } else {
          setExistingDocuments([]);
        }

        setDocuments([]);
      }
    }
  }, [isOpen, mode, activity]);

  const handleToggleExistingDocumentDeletion = (index: number) => {
    setExistingDocuments((prevDocs) => {
      const updatedDocs = [...prevDocs];
      const doc = updatedDocs[index];

      if (doc.markedForDeletion) {
        updatedDocs[index] = { ...doc, markedForDeletion: false };
      } else {
        updatedDocs[index] = { ...doc, markedForDeletion: true };
      }

      return updatedDocs;
    });
  };

  const validateFile = (file: File): string | null => {
    const fileName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
      fileName.endsWith(ext)
    );

    if (!hasValidExtension) {
      return `Invalid file type. Allowed types: ${ALLOWED_EXTENSIONS.join(
        ", "
      )}`;
    }

    if (file.size > MAX_FILE_SIZE) {
      return `File size exceeds maximum limit of ${
        MAX_FILE_SIZE / (1024 * 1024)
      }MB`;
    }

    return null;
  };

  const handleAddDocument = () => {
    if (documents.length >= 10) {
      console.error("Maximum of 10 documents allowed per activity");
      return;
    }
    setDocuments([...documents, { id: Date.now().toString(), file: null }]);
  };

  const handleRemoveDocument = (id: string) => {
    setDocuments(documents.filter((doc) => doc.id !== id));
  };

  const handleDocumentFileChange = (id: string, file: File | null) => {
    if (file) {
      const validationError = validateFile(file);
      if (validationError) {
        console.error(validationError);
        return;
      }
    }

    setDocuments(
      documents.map((doc) => (doc.id === id ? { ...doc, file } : doc))
    );
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      if (mode === "add") {
        await handleAdd();
      } else if (mode === "edit") {
        await handleEdit();
      }

      handleClose();
      onActivityUpdated();
    } catch (error: any) {
      console.error(`Error ${mode}ing activity:`, error);
      console.error(error?.message || `Failed to ${mode} activity`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdd = async () => {
    // Build activity_info object from key-value pairs
    const activityInfo: Record<string, string> = {};

    // Add date to activity_info if set
    if (activityDate) {
      activityInfo.date = activityDate;
    }

    activityInfoFields.forEach((field) => {
      if (field.key.trim() && field.value.trim()) {
        activityInfo[field.key.trim()] = field.value.trim();
      }
    });

    // Prepare files array
    const files: File[] = [];

    documents.forEach((doc) => {
      if (doc.file) {
        files.push(doc.file);
      }
    });

    // Build data object matching the API interface
    const activityData = {
      site_selection_site_id: parseInt(siteId),
      trial_id: parseInt(trialId),
      module_id: parseInt(moduleId),
      activity_type: activityType,
      activity_detail: activityDetail.trim(),
      activity_info:
        Object.keys(activityInfo).length > 0 ? activityInfo : undefined,
      priority: priority as "low" | "medium" | "high" | "urgent",
      notes: notes.trim() || undefined,
      files: files.length > 0 ? files : undefined,
    };

    await addSiteSelectionActivity(activityData);
  };

  const handleEdit = async () => {
    if (!activity) return;

    // Build activity_info object from key-value pairs
    const activityInfo: Record<string, string> = {};

    // Add date to activity_info if set
    if (activityDate) {
      activityInfo.date = activityDate;
    }

    activityInfoFields.forEach((field) => {
      if (field.key.trim() && field.value.trim()) {
        activityInfo[field.key.trim()] = field.value.trim();
      }
    });

    // Prepare new files array
    const files: File[] = [];

    documents.forEach((doc) => {
      if (doc.file) {
        files.push(doc.file);
      }
    });

    // Get IDs of documents marked for deletion
    const documentsToDelete = existingDocuments
      .filter((doc) => doc.markedForDeletion && doc.document_id)
      .map((doc) => doc.document_id!);

    // Build data object for edit
    const editData = {
      site_selection_site_id: parseInt(siteId),
      activity_id: activity.id,
      trial_id: parseInt(trialId),
      module_id: parseInt(moduleId),
      activity_detail: activityDetail.trim() || undefined,
      activity_info:
        Object.keys(activityInfo).length > 0 ? activityInfo : undefined,
      priority: priority as "low" | "medium" | "high" | "urgent",
      notes: notes.trim() || undefined,
      files: files.length > 0 ? files : undefined,
      delete_document_ids:
        documentsToDelete.length > 0 ? documentsToDelete : undefined,
    };

    await editSiteSelectionActivity(editData);
  };

  const resetForm = () => {
    setActivityType("");
    setActivityDetail("");
    setActivityDate("");
    setPriority("medium");
    setNotes("");
    setActivityInfoFields([]);
    setDocuments([]);
    setExistingDocuments([]);
    setActivityDetailError(""); // Reset error
  };

  const handleClose = () => {
    if (!isSaving) {
      resetForm();
      onClose();
    }
  };

  // Add this helper function at the top of the component
  const normalizeNewlines = (text: string): string => {
    return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  };

  // Update the handleActivityDetailChange function
  const handleActivityDetailChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const newValue = e.target.value;
    setActivityDetail(newValue);

    // Normalize newlines before counting
    const normalizedLength = normalizeNewlines(newValue).length;

    if (normalizedLength > 10000) {
      setActivityDetailError(
        `Activity detail exceeds maximum length of 10,000 characters (current: ${normalizedLength})`
      );
    } else {
      setActivityDetailError("");
    }
  };

  // Update the isFormValid function
  const isFormValid = () => {
    if (mode === "add" || mode === "edit") {
      // Activity Type is required in both add and edit modes
      if (!activityType) return false;

      // Check if activity detail exceeds max length (normalized)
      if (normalizeNewlines(activityDetail).length > 10000) return false;
    }

    return true;
  };

  const getActivityTypeLabel = () => {
    if (!activity) return "";
    const activityTypeOption = activityTypeOptions.find(
      (type) => type.value === activity.activity_type
    );
    return activityTypeOption?.label || activity.activity_type;
  };

  const getModalTitle = () => {
    if (mode === "add") return "Add New Activity";
    if (mode === "edit") return "Edit Activity";
    return "Activity Details";
  };

  const getSubmitButtonTitle = () => {
    if (mode === "add") return "Add Activity";
    if (mode === "edit") return "Save Changes";
    return "Close";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDateOnly = (dateString: string) => {
    if (!dateString) return "Not set";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  const getPriorityStatus = (priority: string): string => {
    const statusMap: Record<string, string> = {
      low: "not_started",
      medium: "in_progress",
      high: "in_process",
      urgent: "error",
    };
    return statusMap[priority] || "tag";
  };

  const renderDetailView = () => (
    <div className="px-6 py-6">
      <div className="space-y-6">
        {/* Activity Type and Priority */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              Activity Type
            </label>
            <p className="text-base text-foreground font-medium">
              {getActivityTypeLabel()}
            </p>
          </div>
          {activity?.priority && (
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Priority
              </label>
              <Chip
                label={
                  activity.priority.charAt(0).toUpperCase() +
                  activity.priority.slice(1)
                }
                status={getPriorityStatus(activity.priority)}
              />
            </div>
          )}
        </div>

        {/* Activity Date */}
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">
            Activity Date
          </label>
          <div className="flex items-center gap-2">
            <CalendarOutlined className="text-primary" />
            <p className="text-base text-foreground">
              {activity?.activity_info?.date
                ? formatDateOnly(activity.activity_info.date)
                : "Not set"}
            </p>
          </div>
        </div>

        {/* Last Updated Date */}
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">
            Last Updated
          </label>
          <p className="text-base text-foreground">
            {formatDate(activity?.updated_at || activity?.created_at)}
          </p>
        </div>

        {/* Created By */}
        {activity?.created_by && (
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              Created By
            </label>
            <p className="text-base text-foreground">{activity.created_by}</p>
          </div>
        )}

        {/* Activity Detail */}
        <div className="border-t border-border pt-4">
          <label className="block text-sm font-medium text-muted-foreground mb-2">
            Activity Detail
          </label>
          <div className="bg-background rounded-lg p-4">
            <p className="text-sm text-foreground whitespace-pre-wrap">
              {activity?.activity_detail}
            </p>
          </div>
        </div>

        {/* Notes */}
        {activity?.notes && (
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Notes
            </label>
            <div className="bg-primary/5 rounded-lg p-4">
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {activity.notes}
              </p>
            </div>
          </div>
        )}

        {/* Documents */}
        {activity?.documents && activity.documents.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Documents ({activity.documents.length})
            </label>
            <div className="space-y-2">
              {activity.documents.map((doc: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg"
                >
                  <FileOutlined className="text-green-600 text-lg flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">
                      {doc.file_name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderEditView = () => (
    <div className="px-6 py-6 space-y-6">
      {/* Activity Type */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Activity Type <span className="text-red-500">*</span>
        </label>
        <CreateEditableAutocomplete
          options={activityTypeOptions}
          value={
            activityTypeOptions.find((t) => t.value === activityType) ||
            (activityType
              ? {
                  value: activityType,
                  label: activityType,
                }
              : null)
          }
          onChange={(selected: any) => {
            if (selected) {
              setActivityType(selected.value);
            } else {
              setActivityType("");
            }
          }}
          placeholder="Select or create activity type"
          isMulti={false}
          className="w-full"
          isClearable={true}
          isSearchable={true}
          hideCreateLabel={false}
        />
      </div>

      {/* Activity Detail */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Activity Detail
        </label>
        <TextField
          id="activity-detail-edit"
          multiple={true}
          value={activityDetail}
          onChange={handleActivityDetailChange}
          placeholder="Enter activity details..."
          rows={4}
          maxLength={10000}
          showCounter={true}
          disabled={isSaving}
          error={!!activityDetailError}
          helperText={activityDetailError}
        />
      </div>

      {/* Activity Date */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Activity Date
        </label>
        <div className="relative">
          <input
            type="date"
            value={activityDate}
            onChange={(e) => setActivityDate(e.target.value)}
            disabled={isSaving}
            min={getTomorrowDate()}
            max="9999-12-31"
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent disabled:bg-muted disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Existing Documents */}
      {existingDocuments.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Existing Documents (
            {existingDocuments.filter((d) => !d.markedForDeletion).length})
            {existingDocuments.some((d) => d.markedForDeletion) && (
              <span className="text-red-500 text-xs ml-2">
                ({existingDocuments.filter((d) => d.markedForDeletion).length}{" "}
                marked for deletion)
              </span>
            )}
          </label>
          <div className="space-y-2">
            {existingDocuments.map((doc, index) => (
              <div
                key={index}
                className={`border rounded-lg p-3 transition-all ${
                  doc.markedForDeletion
                    ? "bg-red-50 border-red-300 opacity-60"
                    : "bg-background border-border"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <FileOutlined
                      className={
                        doc.markedForDeletion
                          ? "text-red-400"
                          : "text-green-600"
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium truncate ${
                          doc.markedForDeletion
                            ? "text-red-700 line-through"
                            : "text-foreground"
                        }`}
                      >
                        {doc.file_name}
                      </p>
                      {doc.markedForDeletion && (
                        <p className="text-xs text-red-600 mt-1">
                          Will be deleted on save
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggleExistingDocumentDeletion(index)}
                    disabled={isSaving}
                    className={`p-2 rounded transition-colors flex-shrink-0 ml-3 ${
                      doc.markedForDeletion
                        ? "text-primary hover:bg-primary/5"
                        : "text-red-500 hover:bg-red-50"
                    }`}
                    aria-label={
                      doc.markedForDeletion
                        ? "Restore document"
                        : "Remove document"
                    }
                    title={
                      doc.markedForDeletion
                        ? "Restore document"
                        : "Remove document"
                    }
                  >
                    {doc.markedForDeletion ? (
                      <span className="text-sm font-medium">Restore</span>
                    ) : (
                      <DeleteOutlined />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Documents */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-foreground">
            Add New Documents
          </label>
          {documents.length < 10 && (
            <button
              type="button"
              onClick={handleAddDocument}
              disabled={isSaving}
              className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-primary/5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors disabled:opacity-40"
            >
              <PlusOutlined style={{ fontSize: "10px" }} /> Add Document
            </button>
          )}
        </div>
        {documents.map((doc) => (
          <div key={doc.id} className="border rounded-lg p-2 mb-2 bg-background">
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="file"
                  accept={ALLOWED_EXTENSIONS.join(",")}
                  onChange={(e) =>
                    handleDocumentFileChange(
                      doc.id,
                      e.target.files?.[0] || null
                    )
                  }
                  disabled={isSaving}
                  className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary/5 file:text-primary hover:file:bg-primary/10"
                />
                {doc.file && (
                  <p className="text-xs text-muted-foreground mt-1">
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
          </div>
        ))}
        <p className="text-xs text-muted-foreground">
          Max 10 new files. Allowed: {ALLOWED_EXTENSIONS.join(", ")} (Max{" "}
          {MAX_FILE_SIZE / (1024 * 1024)}MB each)
        </p>
      </div>

      {/* Priority */}
      <div ref={priorityRefEdit}>
        <label className="block text-sm font-medium text-foreground mb-2">
          Priority
        </label>
        <Select
          options={priorityOptions}
          value={priorityOptions.find((p) => p.value === priority) || null}
          onChange={(selected: any) => selected && setPriority(selected.value)}
          placeholder="Select priority"
          isDisabled={isSaving}
          isClearable={false}
          onMenuOpen={() => {
            setTimeout(() => {
              priorityRefEdit.current?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              });
            }, 100);
          }}
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Notes
        </label>
        <TextField
          id="notes-edit"
          multiple={true}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes..."
          rows={3}
          maxLength={500}
          showCounter={true}
          disabled={isSaving}
        />
      </div>
    </div>
  );

  const renderAddView = () => (
    <div className="px-6 py-6 space-y-6">
      {/* Activity Type */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Activity Type <span className="text-red-500">*</span>
        </label>
        <CreateEditableAutocomplete
          options={activityTypeOptions}
          value={
            activityTypeOptions.find((t) => t.value === activityType) ||
            (activityType
              ? {
                  value: activityType,
                  label: activityType,
                }
              : null)
          }
          onChange={(selected: any) => {
            if (selected) {
              // Use the value as-is without any formatting
              setActivityType(selected.value);
            } else {
              setActivityType("");
            }
          }}
          placeholder="Select or create activity type"
          isMulti={false}
          className="w-full"
          isClearable={true}
          isSearchable={true}
          hideCreateLabel={false}
        />
      </div>

      {/* Activity Detail */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Activity Detail
        </label>
        <TextField
          id="activity-detail"
          multiple={true}
          value={activityDetail}
          onChange={handleActivityDetailChange}
          placeholder="Enter activity details..."
          rows={4}
          maxLength={10000}
          showCounter={true}
          disabled={isSaving}
          error={!!activityDetailError}
          helperText={activityDetailError}
        />
      </div>

      {/* Activity Date */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Activity Date
        </label>
        <div className="relative">
          <input
            type="date"
            value={activityDate}
            onChange={(e) => setActivityDate(e.target.value)}
            disabled={isSaving}
            min={getTomorrowDate()}
            max="9999-12-31"
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent disabled:bg-muted disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Documents */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-foreground">
            Documents
          </label>
          {documents.length < 10 && (
            <button
              type="button"
              onClick={handleAddDocument}
              disabled={isSaving}
              className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-primary/5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors disabled:opacity-40"
            >
              <PlusOutlined style={{ fontSize: "10px" }} /> Add Document
            </button>
          )}
        </div>
        {documents.map((doc) => (
          <div key={doc.id} className="border rounded-lg p-2 mb-2 bg-background">
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="file"
                  accept={ALLOWED_EXTENSIONS.join(",")}
                  onChange={(e) =>
                    handleDocumentFileChange(
                      doc.id,
                      e.target.files?.[0] || null
                    )
                  }
                  disabled={isSaving}
                  className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary/5 file:text-primary hover:file:bg-primary/10"
                />
                {doc.file && (
                  <p className="text-xs text-muted-foreground mt-1">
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
          </div>
        ))}
        <p className="text-xs text-muted-foreground">
          Max 10 files. Allowed: {ALLOWED_EXTENSIONS.join(", ")} (Max{" "}
          {MAX_FILE_SIZE / (1024 * 1024)}MB each)
        </p>
      </div>

      {/* Priority */}
      <div ref={priorityRefAdd}>
        <label className="block text-sm font-medium text-foreground mb-2">
          Priority
        </label>
        <Select
          options={priorityOptions}
          value={priorityOptions.find((p) => p.value === priority) || null}
          onChange={(selected: any) => selected && setPriority(selected.value)}
          placeholder="Select priority"
          isDisabled={isSaving}
          onMenuOpen={() => {
            setTimeout(() => {
              priorityRefAdd.current?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              });
            }, 100);
          }}
        />
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={getModalTitle()}
      size={mode === "detail" ? "xl" : "lg"}
      disableBackdropClose={isSaving}
      disableEscapeClose={isSaving}
      footer={
        <div className="flex justify-end gap-3">
          {mode !== "detail" && (
            <Button
              variant="tertiary"
              title="Cancel"
              onClick={handleClose}
              disabled={isSaving}
              className="px-6 py-2"
            />
          )}
          <Button
            variant={mode === "detail" ? "primary" : "secondary"}
            title={getSubmitButtonTitle()}
            onClick={mode === "detail" ? handleClose : handleSubmit}
            disabled={mode !== "detail" && (!isFormValid() || isSaving)}
            endIcon={
              isSaving ? <LoadingOutlined className="animate-spin" /> : null
            }
            className="px-6 py-2"
          />
        </div>
      }
    >
      {mode === "add" && renderAddView()}
      {mode === "edit" && renderEditView()}
      {mode === "detail" && renderDetailView()}
    </Modal>
  );
};

export default ActivityModal;
