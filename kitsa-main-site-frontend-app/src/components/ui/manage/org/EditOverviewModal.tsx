"use client";
import React, { useState } from "react";
import Modal from "@/components/ui/Modal";
import { LayoutList } from "lucide-react";
import PhotoManagement from "@/components/ui/site-finder/PhotoManagement";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import TiptapEditor from "@/components/ui/protocols/chat/TiptapEditor";

interface EditOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: Record<string, any>) => void;
  title: string;
  questions: any[];
  formData: Record<string, any>;
  onInputChange: (questionId: string, value: any) => void;
  loading: boolean;
  // Photo management props
  photos?: any[];
  maxPhotos?: number;
  onUploadPhotos?: (files: File[]) => Promise<void>;
  onDeletePhoto?: (photoId: string | number) => Promise<void>;
  onDeleteAllPhotos?: () => Promise<void>;
  isUploadingPhotos?: boolean;
  isDeletingPhotos?: boolean;
}

export default function EditOverviewModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  questions,
  formData,
  onInputChange,
  loading,
  photos = [],
  maxPhotos = 10,
  onUploadPhotos,
  onDeletePhoto,
  onDeleteAllPhotos,
  isUploadingPhotos = false,
  isDeletingPhotos = false,
}: EditOverviewModalProps) {
  const [localFormData, setLocalFormData] = useState<Record<string, any>>({});
  const [pendingDeleteIds, setPendingDeleteIds] = useState<Set<string | number>>(new Set());
  const [pendingNewFiles, setPendingNewFiles] = useState<File[]>([]);

  // Initialize local form data only when modal opens
  React.useEffect(() => {
    if (isOpen) {
      const sectionData: Record<string, any> = {};
      questions
        .filter(
          (question: any) =>
            question.question_id !== "year_established" && question.question_id !== "site_overview"
        )
        .forEach((question) => {
          sectionData[question.question_id] = formData[question.question_id];
        });
      setLocalFormData(sectionData);
      setPendingDeleteIds(new Set());
      setPendingNewFiles([]);
    }
  }, [isOpen, questions, formData]);

  // Local input change handler
  const handleLocalInputChange = (questionId: string, value: any) => {
    setLocalFormData((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleClose = () => {
    setLocalFormData({});
    setPendingDeleteIds(new Set());
    setPendingNewFiles([]);
    onClose();
  };

  const handleSave = async () => {
    if (pendingNewFiles.length > 0 && onUploadPhotos) {
      await onUploadPhotos(pendingNewFiles);
      setPendingNewFiles([]);
    }
    onConfirm(localFormData);
  };

  const renderFormField = (question: any) => {
    const { question_id, label, form_field_type, allowed_values } = question;
    const value = localFormData[question_id];
    const isOverviewField = question_id === "org_overview";
    const maxLength = isOverviewField ? 2600 : undefined;
    const currentLength = value ? (typeof value === 'string' ? value.length : String(value).length) : 0;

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
              label={isOverviewField ? undefined : label}
              multiple={true}
              rows={5}
              value={value || ""}
              onChange={(e) => {
                const newValue = e.target.value;
                if (isOverviewField && newValue.length > 2600) {
                  return;
                }
                handleLocalInputChange(question_id, newValue);
              }}
              placeholder="Write a brief overview of your organization..."
              fullWidth
              maxLength={maxLength}
            />
            {isOverviewField && (
              <div className="mt-1 flex justify-end">
                <span className="text-[11px] text-muted-foreground">
                  {currentLength} / {maxLength}
                </span>
              </div>
            )}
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

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm font-semibold text-foreground mb-1.5">{label}</label>
            <Autocomplete
              isMulti={true}
              options={multiselectOptions}
              value={
                value
                  ? value.map((v: string) => ({
                    label:
                      multiselectOptions.find((opt: any) => opt.value === v)
                        ?.label || v,
                    value: v,
                  }))
                  : []
              }
              onChange={(selected) => {
                const values = selected
                  ? selected.map((item: any) => item.value)
                  : [];
                handleLocalInputChange(question_id, values);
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
          standardValue = (value.standard || []).map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
          customValue = (value.custom || []).map((v: string) => ({
            label: v,
            value: v,
          }));
        } else if (Array.isArray(value)) {
          const standardSet = new Set(
            standardOptions.map((opt: any) => opt.value)
          );
          const standardValues: string[] = [];
          const customValues: string[] = [];
          value.forEach((v: string) => {
            if (standardSet.has(v)) standardValues.push(v);
            else customValues.push(v);
          });
          standardValue = standardValues.map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
          customValue = customValues.map((v: string) => ({
            label: v,
            value: v,
          }));
        }

        const handleStandardChange = (selected: any) => {
          const standardValues = selected
            ? selected.map((item: any) => item.value)
            : [];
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
          handleLocalInputChange(question_id, {
            standard: standardValues,
            custom: currentCustom,
          });
        };

        const handleCustomChange = (selected: any) => {
          const customValues = selected
            ? selected.map((item: any) => item.value)
            : [];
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
          handleLocalInputChange(question_id, {
            standard: currentStandard,
            custom: customValues,
          });
        };

        const selectedStandardValues = standardValue.map((item) => item.value);
        const availableOptions = standardOptions.filter(
          (option: any) => !selectedStandardValues.includes(option.value)
        );

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm font-semibold text-foreground mb-1.5">{label}</label>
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
            <label className="block text-sm font-semibold text-foreground mb-1.5">{label}</label>
            <TiptapEditor
              value={value || ""}
              onChange={(htmlContent) =>
                handleLocalInputChange(question_id, htmlContent)
              }
              readOnly={false}
              setSelectedText={() => { }}
              setSelectedRange={() => { }}
              selectedComment={null}
              removeToolbars={true}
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
              onChange={(e) => {
                const newValue = e.target.value;
                if (isOverviewField && newValue.length > 2600) {
                  return; // Prevent input beyond limit
                }
                handleLocalInputChange(question_id, newValue);
              }}
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      subtitle="Update your organization's overview, affiliated groups, and associated organizations."
      headerIcon={<LayoutList className="h-5 w-5" />}
      size="xl"
      bodyClassName="p-6"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Save Changes"
            variant="secondary"
            onClick={handleSave}
            disabled={loading || isUploadingPhotos}
            endIcon={(loading || isUploadingPhotos) ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      {/* QA Section */}
      <div className="lg:flex lg:flex-wrap mb-6">
        {questions
          .filter(
            (question: any) =>
              question.question_id !== "year_established" && question.question_id !== "site_overview"
          )
          .map((question: any) => renderFormField(question))}
      </div>

      {/* Photo Management Section */}
      {onUploadPhotos && (
        <div className="pt-6 border-t border-border">
          <PhotoManagement
            photos={photos.filter((p) => !pendingDeleteIds.has(p.photo_id!))}
            maxPhotos={maxPhotos}
            onUpload={onUploadPhotos}
            onDelete={async (photoId) => {
              setPendingDeleteIds((prev) => new Set(prev).add(photoId));
            }}
            onDeleteAll={onDeleteAllPhotos}
            isUploading={isUploadingPhotos}
            isDeleting={isDeletingPhotos}
            pendingFiles={pendingNewFiles}
            onPendingFilesChange={setPendingNewFiles}
          />
        </div>
      )}
    </Modal>
  );
}
