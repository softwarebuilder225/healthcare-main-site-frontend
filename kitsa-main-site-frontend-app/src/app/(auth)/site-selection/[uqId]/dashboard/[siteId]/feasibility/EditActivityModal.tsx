"use client";
import React, { useState, useEffect } from "react";
import { LoadingOutlined } from "@ant-design/icons";
import CreatableSelect from "react-select/creatable";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import { updateSiteSelectionActivity } from "@/app/api/site-selection";
import { showErrorToast } from "@/components/ui/Toast";

interface EditActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivityUpdated: () => void;
  activity: any;
  siteSelectionSiteId: string;
  activityTypeOptions: Array<{ label: string; value: string }>;
  priorityOptions: Array<{ label: string; value: string }>;
  tagOptions: Array<{ label: string; value: string }>;
}

const EditActivityModal: React.FC<EditActivityModalProps> = ({
  isOpen,
  onClose,
  onActivityUpdated,
  activity,
  siteSelectionSiteId,
  activityTypeOptions,
  priorityOptions,
  tagOptions,
}) => {
  const [priority, setPriority] = useState<string>("medium");
  const [tags, setTags] = useState<Array<{ label: string; value: string }>>([]);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form with activity data when modal opens
  useEffect(() => {
    if (isOpen && activity) {
      setPriority(activity.priority || "medium");

      // Convert tags array to autocomplete format
      const activityTags = activity.tags || [];
      const formattedTags = activityTags.map((tag: string) => ({
        label: tag,
        value: tag,
      }));
      setTags(formattedTags);

      setNotes(activity.notes || "");
    }
  }, [isOpen, activity]);

  if (!activity) return null;

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      const tagsArray = tags.map((tag) => tag.value);

      await updateSiteSelectionActivity({
        site_selection_site_id: parseInt(siteSelectionSiteId),
        activity_id: activity.id,
        priority: priority as any,
        tags: tagsArray.length > 0 ? tagsArray : undefined,
        notes: notes.trim() || undefined,
      });

      onActivityUpdated();
      handleClose();
    } catch (error: any) {
      console.error("Error updating activity:", error);
      showErrorToast(error?.message || "Failed to update activity");
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setPriority("medium");
    setTags([]);
    setNotes("");
  };

  const handleClose = () => {
    if (!isSaving) {
      resetForm();
      onClose();
    }
  };

  const getActivityTypeLabel = () => {
    const activityType = activityTypeOptions.find(
      (type) => type.value === activity.activity_type
    );
    return activityType?.label || activity.activity_type;
  };

  // Handle tag change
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
      title="Edit Activity"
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
            title="Save Changes"
            onClick={handleSubmit}
            disabled={isSaving}
            endIcon={isSaving ? <LoadingOutlined className="animate-spin" /> : null}
            className="px-6 py-2"
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        <div className="space-y-6">
          {/* Activity Type and Created Date Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Activity Type</p>
                <p className="text-base text-gray-900 mt-1">
                  {getActivityTypeLabel()}
                </p>
              </div>
              {activity.created_at && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Created</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(activity.created_at).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Activity Detail (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Activity Detail
            </label>
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">
                {activity.activity_detail || "No details provided"}
              </p>
            </div>
          </div>

          {/* Activity Info (Read-only if exists) */}
          {activity.activity_info && Object.keys(activity.activity_info).length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Information
              </label>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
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

          {/* Documents (Read-only if exists) */}
          {activity.documents && activity.documents.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Documents ({activity.documents.length})
              </label>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="space-y-2">
                  {activity.documents.map((doc: any, index: number) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900">{doc.file_name}</span>
                        {doc.description && (
                          <span className="text-gray-600">- {doc.description}</span>
                        )}
                      </div>
                      {doc.file_url && (
                        <a
                          href={doc.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Download
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Priority Selection (Editable) */}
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

          {/* Tags (Editable) - Using CreatableSelect */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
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

          {/* Notes (Editable) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <TextField
              id="notes-edit"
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

export default EditActivityModal;