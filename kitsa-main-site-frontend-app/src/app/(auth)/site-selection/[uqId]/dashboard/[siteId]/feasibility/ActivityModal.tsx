"use client";
import React, { useState, useEffect } from "react";
import {
  PlusOutlined,
  DeleteOutlined,
  LoadingOutlined,
  FileOutlined,
  DownloadOutlined
} from "@ant-design/icons";
import CreatableSelect from "react-select/creatable";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Chip from "@/components/ui/Chip";
import ChipItems from "@/components/ui/ChipItems";
import { addSiteSelectionActivity, editSiteSelectionActivity } from "@/app/api/site-selection";
import { showErrorToast } from "@/components/ui/Toast";

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivityUpdated: () => void;
  siteSelectionSiteId: string;
  activityTypeOptions: Array<{ label: string; value: string }>;
  priorityOptions: Array<{ label: string; value: string }>;
  // tagOptions: Array<{ label: string; value: string }>;
  mode: "add" | "edit" | "detail";
  activity?: any; // For edit/detail mode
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

// Update the ExistingDocument interface to use document_id instead of id
interface ExistingDocument {
  document_id?: number;  // Changed from id to document_id
  file_name: string;
  file_path: string;
  description?: string;
  markedForDeletion?: boolean;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ActivityModal: React.FC<ActivityModalProps> = ({
  isOpen,
  onClose,
  onActivityUpdated,
  siteSelectionSiteId,
  activityTypeOptions,
  priorityOptions,
  // tagOptions,
  mode,
  activity,
}) => {
  // Form state
  const [activityType, setActivityType] = useState<string>("");
  const [activityDetail, setActivityDetail] = useState("");
  const [priority, setPriority] = useState<string>("medium");
  // const [tags, setTags] = useState<Array<{ label: string; value: string }>>([]);
  const [notes, setNotes] = useState("");
  const [activityInfoFields, setActivityInfoFields] = useState<ActivityInfoField[]>([]);
  const [documents, setDocuments] = useState<DocumentUpload[]>([]);
  const [existingDocuments, setExistingDocuments] = useState<ExistingDocument[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form based on mode
  useEffect(() => {
    if (isOpen) {
      if (mode === "add") {
        resetForm();
      } else if ((mode === "edit" || mode === "detail") && activity) {
        // Set basic fields
        setActivityType(activity.activity_type || "");
        setActivityDetail(activity.activity_detail || "");
        setPriority(activity.priority || "medium");
        setNotes(activity.notes || "");

        // Convert activity_info object to fields array
        if (activity.activity_info && typeof activity.activity_info === "object") {
          const infoFields = Object.entries(activity.activity_info).map(
            ([key, value], index) => ({
              id: `${Date.now()}-${index}`,
              key,
              value: String(value),
            })
          );
          setActivityInfoFields(infoFields);
        } else {
          setActivityInfoFields([]);
        }

        // Set existing documents for edit mode
        if (mode === "edit" && activity.documents) {
          setExistingDocuments(activity.documents.map((doc: any) => ({
            document_id: doc.document_id,  // Use document_id from the backend
            file_name: doc.file_name,
            file_path: doc.file_path,
            description: doc.description,
            markedForDeletion: false
          })));
        } else {
          setExistingDocuments([]);
        }

        setDocuments([]);
      }
    }
  }, [isOpen, mode, activity]);

  const handleAddActivityInfoField = () => {
    setActivityInfoFields([
      ...activityInfoFields,
      { id: Date.now().toString(), key: "", value: "" },
    ]);
  };

  const handleToggleExistingDocumentDeletion = (index: number) => {
    setExistingDocuments(prevDocs => {
      const updatedDocs = [...prevDocs];
      const doc = updatedDocs[index];

      if (doc.markedForDeletion) {
        // Unmark for deletion
        updatedDocs[index] = { ...doc, markedForDeletion: false };
      } else {
        // Mark for deletion
        updatedDocs[index] = { ...doc, markedForDeletion: true };
      }

      return updatedDocs;
    });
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

  const handleDownload = async (fileUrl: string, fileName: string) => {
    try {
      console.log('[Download] Starting download:', { fileUrl, fileName });

      // Check if this is a CloudFront authenticated URL
      if (fileUrl.includes('cloudfront.net') && fileUrl.includes('/authenticated/')) {
        console.log('[Download] Using proxy for authenticated CloudFront URL');
        const proxyUrl = `/api/image-proxy?url=${encodeURIComponent(fileUrl)}`;

        console.log('[Download] Proxy URL:', proxyUrl);

        const response = await fetch(proxyUrl, {
          credentials: 'include',
        });

        console.log('[Download] Proxy response:', {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('[Download] Proxy error:', errorText);
          throw new Error(`Failed to download file: ${response.status} - ${errorText}`);
        }

        const blob = await response.blob();

        console.log('[Download] Blob created:', {
          size: blob.size,
          type: blob.type
        });

        if (blob.size === 0) {
          throw new Error('Downloaded file is empty');
        }

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        console.log('[Download] Download successful');
      } else if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
        console.log('[Download] Using direct download for non-authenticated URL');
        const response = await fetch(fileUrl);

        if (!response.ok) {
          throw new Error(`Failed to download file: ${response.status}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        console.log('[Download] Download successful');
      } else {
        console.warn('[Download] Relative path detected, this may not work:', fileUrl);
        throw new Error('Invalid file URL - relative paths are not supported');
      }
    } catch (error) {
      console.error('[Download] Download failed:', error);
      alert(`Failed to download file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      if (mode === "add") {
        await handleAdd();
      } else if (mode === "edit") {
        await handleEdit();
      }

      onActivityUpdated();
      handleClose();
    } catch (error: any) {
      console.error(`Error ${mode}ing activity:`, error);
      showErrorToast(error?.message || `Failed to ${mode} activity`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdd = async () => {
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
        // Always provide a description, even if empty
        fileDescriptions.push(doc.description.trim() || doc.file.name);
      }
    });

    // Build data object matching the API interface
    const activityData = {
      site_selection_site_id: parseInt(siteSelectionSiteId),
      activity_type: activityType,
      activity_detail: activityDetail.trim(),
      activity_info: Object.keys(activityInfo).length > 0 ? activityInfo : undefined,
      priority: priority as 'low' | 'medium' | 'high' | 'urgent',
      // tags: tags.length > 0 ? tags.map((tag) => tag.value) : undefined,
      notes: notes.trim() || undefined,
      files: files.length > 0 ? files : undefined,
      file_descriptions: files.length > 0 ? fileDescriptions : undefined,
    };

    await addSiteSelectionActivity(activityData);
  };

  const handleEdit = async () => {
    if (!activity) return;

    // Build activity_info object from key-value pairs
    const activityInfo: Record<string, string> = {};
    activityInfoFields.forEach((field) => {
      if (field.key.trim() && field.value.trim()) {
        activityInfo[field.key.trim()] = field.value.trim();
      }
    });

    // Prepare files and descriptions arrays (only for document_upload activities)
    const files: File[] = [];
    const fileDescriptions: string[] = [];

    // Only include new files if activity type is document_upload
    if (activity.activity_type === 'document_upload') {
      documents.forEach((doc) => {
        if (doc.file) {
          files.push(doc.file);
          // Always provide a description, even if empty
          fileDescriptions.push(doc.description.trim() || doc.file.name);
        }
      });
    }

    // Get IDs of documents marked for deletion - USE document_id instead of id
    const documentsToDelete = existingDocuments
      .filter(doc => doc.markedForDeletion && doc.document_id)
      .map(doc => doc.document_id!);

    // Debug: Log the documents to delete
    console.log('Documents marked for deletion:', documentsToDelete);
    console.log('Existing documents state:', existingDocuments);

    // Build data object for full edit (using PUT endpoint with FormData)
    const editData = {
      site_selection_site_id: parseInt(siteSelectionSiteId),
      activity_id: activity.id,
      activity_detail: activityDetail.trim() || undefined,
      activity_info: Object.keys(activityInfo).length > 0 ? activityInfo : undefined,
      priority: priority as 'low' | 'medium' | 'high' | 'urgent',
      notes: notes.trim() || undefined,
      files: files.length > 0 ? files : undefined,
      file_descriptions: files.length > 0 ? fileDescriptions : undefined,
      delete_document_ids: documentsToDelete.length > 0 ? documentsToDelete : undefined,
    };

    // Debug: Log the edit data
    console.log('Edit data being sent:', editData);

    await editSiteSelectionActivity(editData);
  };

  const resetForm = () => {
    setActivityType("");
    setActivityDetail("");
    setPriority("medium");
    // setTags([]);
    setNotes("");
    setActivityInfoFields([]);
    setDocuments([]);
    setExistingDocuments([]);
  };

  const handleClose = () => {
    if (!isSaving) {
      resetForm();
      onClose();
    }
  };

  const isFormValid = () => {
    if (mode === "add") {
      if (!activityType || !activityDetail.trim()) return false;

      // If activity type is document_upload, require at least one file
      if (activityType === 'document_upload') {
        const hasFiles = documents.some(doc => doc.file !== null);
        if (!hasFiles) return false;
      }
    } else if (mode === "edit") {
      // For edit mode, activity_detail is required if being changed
      if (activityDetail.trim() === "") return false;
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

  const getPriorityStatus = (priority: string): string => {
    const statusMap: Record<string, string> = {
      low: "not_started",
      medium: "in_progress",
      high: "in_process",
      urgent: "error",
    };
    return statusMap[priority] || "tag";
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

  const renderDetailView = () => (
    <div className="px-6 py-6">
      <div className="space-y-6">
        {/* Activity Type and Priority */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Activity Type
            </label>
            <p className="text-base text-gray-900 font-medium">
              {getActivityTypeLabel()}
            </p>
          </div>
          {activity?.priority && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Priority
              </label>
              <Chip
                label={activity.priority.charAt(0).toUpperCase() + activity.priority.slice(1)}
                status={getPriorityStatus(activity.priority)}
              />
            </div>
          )}
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Last Updated
          </label>
          <p className="text-base text-gray-900">
            {formatDate(activity?.updated_at || activity?.created_at)}
          </p>
        </div>

        {/* Created By */}
        {activity?.created_by && (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Created By
            </label>
            <p className="text-base text-gray-900">{activity.created_by}</p>
          </div>
        )}

        {/* Tags */}
        {/* {activity?.tags && activity.tags.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Tags
            </label>
            <ChipItems
              items={activity.tags}
              chipColor="tag"
              size="medium"
              maxVisible={10}
            />
          </div>
        )} */}

        {/* Activity Detail */}
        <div className="border-t border-gray-200 pt-4">
          <label className="block text-sm font-medium text-gray-600 mb-2">
            Activity Detail
          </label>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-900 whitespace-pre-wrap">
              {activity?.activity_detail}
            </p>
          </div>
        </div>

        {/* Notes */}
        {activity?.notes && (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Notes
            </label>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">
                {activity.notes}
              </p>
            </div>
          </div>
        )}

        {/* Activity Info */}
        {activity?.activity_info && Object.keys(activity.activity_info).length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Activity Information
            </label>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2">
                {Object.entries(activity.activity_info).map(([key, value], index) => (
                  <div key={index} className="flex items-start gap-2">
                    <span className="text-sm font-medium text-gray-700 min-w-[120px]">
                      {key}:
                    </span>
                    <span className="text-sm text-gray-900">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Documents */}
        {activity?.documents && activity.documents.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Documents ({activity.documents.length})
            </label>
            <div className="space-y-2">
              {activity.documents.map((doc: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileOutlined className="text-green-600 text-lg flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {doc.file_name}
                      </p>
                      {doc.description && (
                        <p className="text-xs text-gray-600 truncate mt-0.5">
                          {doc.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    title="Download"
                    size="small"
                    onClick={() => handleDownload(doc.file_path, doc.file_name)}
                    startIcon={<DownloadOutlined />}
                    className="flex-shrink-0 ml-3"
                  />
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
      {/* Activity Type (Read-only in edit mode) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Activity Type
        </label>
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
          <p className="text-sm text-gray-900">{getActivityTypeLabel()}</p>
        </div>
      </div>

      {/* Activity Detail (Editable) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Activity Detail <span className="text-red-500">*</span>
        </label>
        <TextField
          id="activity-detail-edit"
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

      {/* Activity Info Fields (Editable with remove button) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Activity Information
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

      {/* Existing Documents (Now editable - can be removed) */}
      {existingDocuments.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Existing Documents ({existingDocuments.filter(d => !d.markedForDeletion).length})
            {existingDocuments.some(d => d.markedForDeletion) && (
              <span className="text-red-500 text-xs ml-2">
                ({existingDocuments.filter(d => d.markedForDeletion).length} marked for deletion)
              </span>
            )}
          </label>
          <div className="space-y-2">
            {existingDocuments.map((doc, index) => (
              <div
                key={index}
                className={`border rounded-lg p-3 transition-all ${doc.markedForDeletion
                    ? 'bg-red-50 border-red-300 opacity-60'
                    : 'bg-gray-50 border-gray-200'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <FileOutlined
                      className={doc.markedForDeletion ? "text-red-400" : "text-green-600"}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-medium truncate ${doc.markedForDeletion
                          ? "text-red-700 line-through"
                          : "text-gray-900"
                        }`}>
                        {doc.file_name}
                      </p>
                      {doc.description && (
                        <p className={`text-xs truncate ${doc.markedForDeletion
                            ? "text-red-600 line-through"
                            : "text-gray-600"
                          }`}>
                          {doc.description}
                        </p>
                      )}
                      {doc.markedForDeletion && (
                        <p className="text-xs text-red-600 mt-1">
                          Will be deleted on save
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    {!doc.markedForDeletion && (
                      <Button
                        title="Download"
                        size="small"
                        onClick={() => handleDownload(doc.file_path, doc.file_name)}
                        startIcon={<DownloadOutlined />}
                        disabled={isSaving}
                      />
                    )}
                    <button
                      onClick={() => handleToggleExistingDocumentDeletion(index)}
                      disabled={isSaving}
                      className={`p-2 rounded transition-colors ${doc.markedForDeletion
                          ? "text-blue-600 hover:bg-blue-50"
                          : "text-red-500 hover:bg-red-50"
                        }`}
                      aria-label={doc.markedForDeletion ? "Restore document" : "Remove document"}
                      title={doc.markedForDeletion ? "Restore document" : "Remove document"}
                    >
                      {doc.markedForDeletion ? (
                        <span className="text-sm font-medium">Restore</span>
                      ) : (
                        <DeleteOutlined />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Documents (Editable - only for document_upload activities) */}
      {activity?.activity_type === 'document_upload' ? (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Add New Documents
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
          <p className="text-xs text-gray-500">
            Max 10 new files. Allowed: {ALLOWED_EXTENSIONS.join(', ')} (Max {MAX_FILE_SIZE / (1024 * 1024)}MB each)
          </p>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> Documents can only be added to activities of type "Document Upload".
            This activity type is "{getActivityTypeLabel()}".
          </p>
        </div>
      )}

      {/* Priority */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
        <Select
          options={priorityOptions}
          value={priorityOptions.find((p) => p.value === priority) || null}
          onChange={(selected: any) => selected && setPriority(selected.value)}
          placeholder="Select priority"
          isDisabled={isSaving}
          isClearable={false}
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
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
            Activity Information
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
      {/* <div>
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
      </div> */}

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
        <TextField
          id="notes"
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
            endIcon={isSaving ? <LoadingOutlined className="animate-spin" /> : null}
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