import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Modal from "@/components/ui/Modal";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { AdminOrganization } from "@/types/user";
import { AutocompleteOption } from "@/types/pipelines";

// Validation schema matching backend CreateMyTrialsForm
const myTrialSchema = Yup.object({
  org_id: Yup.number().required("Organization is required").min(1),
  trial_id: Yup.string().required("Trial ID is required"),
  my_trials_version_name: Yup.string().required("Version name is required"),

  // Optional fields - use notRequired() instead of optional()
  tags: Yup.array().of(Yup.string().required()).notRequired().default([]),
  notes: Yup.string().notRequired().default(""),
  trial_title: Yup.string().notRequired().default(""),
  conditions: Yup.array().of(Yup.string().required()).notRequired().default([]),
  trial_info: Yup.string().notRequired().default(""),
});

type MyTrialFormValues = Yup.InferType<typeof myTrialSchema>;

export default function NewMyTrialsModal({
  isOpen,
  onClose,
  organizations,
  loading,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  organizations: AdminOrganization[];
  loading: boolean;
  onSave: (data: MyTrialFormValues) => Promise<void>;
}) {
  const [selectedOrg, setSelectedOrg] = useState<AutocompleteOption | null>(null);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info" | "">("");

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
    setValue,
    watch,
    clearErrors,
  } = useForm<MyTrialFormValues>({
    resolver: yupResolver(myTrialSchema),
    defaultValues: {
      org_id: 0,
      trial_id: "",
      my_trials_version_name: "",
      tags: [],
      notes: "",
      trial_title: "",
      conditions: [],
      trial_info: "",
    },
  });

  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedOrg(null);
      reset({
        org_id: 0,
        trial_id: "",
        my_trials_version_name: "",
        tags: [],
        notes: "",
        trial_title: "",
        conditions: [],
        trial_info: "",
      });
      clearMessage();
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  useEffect(() => {
    if (!selectedOrg) return;
    const curOrgObject = organizations.find(
      (org) => org.org_id === parseInt(selectedOrg.value)
    );
    if (!curOrgObject) return;
    setValue("org_id", curOrgObject.org_id);
  }, [selectedOrg, organizations, setValue]);

  const onSubmit = async (data: MyTrialFormValues) => {
    if (!selectedOrg) return;
    clearMessage();
    try {
      // Only send fields that have values
      const payload: any = {
        org_id: data.org_id,
        trial_id: data.trial_id,
        my_trials_version_name: data.my_trials_version_name,
      };

      if (data.tags && data.tags.length > 0) payload.tags = data.tags;
      if (data.notes && data.notes.trim()) payload.notes = data.notes;
      if (data.trial_title && data.trial_title.trim()) payload.trial_title = data.trial_title;
      if (data.conditions && data.conditions.length > 0) payload.conditions = data.conditions;
      if (data.trial_info && data.trial_info.trim()) payload.trial_info = data.trial_info;

      await onSave(payload);
      reset();
      clearErrors();
      onClose();
    } catch (error) {
      let errorMessage = "Failed to add new trial. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      setMessage(errorMessage);
      setMessageType("error");
    }
  };

  const onFormError = () => {
    clearMessage();
  };

  const handleClose = () => {
    reset();
    clearErrors();
    clearMessage();
    onClose();
  };

  const orgOptions = organizations.map((org: AdminOrganization) => ({
    label: org.name,
    value: org.org_id,
  }));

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
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  const tags = watch("tags") || [];
  const conditions = watch("conditions") || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <h2 className="text-xl font-semibold text-gray-900">Add New Trial</h2>
          <button
            onClick={handleClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>
      }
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
            title={loading ? "Adding..." : "Add"}
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={loading || !selectedOrg}
          />
        </div>
      }
    >
      <div className="px-6 py-6 overflow-visible">
        {renderMessage()}
        <MainCard className="p-6 overflow-visible" border={true}>
          <div className="space-y-6">
            {/* Organization - Required */}
            <div className="relative z-50">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Organization <span className="text-red-500">*</span>
              </label>
              <Autocomplete
                options={orgOptions}
                value={selectedOrg}
                onChange={setSelectedOrg}
              />
              {errors.org_id && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.org_id.message}
                </p>
              )}
            </div>

            {/* Trial ID - Required */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trial ID <span className="text-red-500">*</span>
              </label>
              <Controller
                name="trial_id"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="trial_id"
                    type="text"
                    value={field.value}
                    required
                    error={!!errors.trial_id}
                    {...register("trial_id")}
                  />
                )}
              />
              {errors.trial_id && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.trial_id.message}
                </p>
              )}
            </div>

            {/* Version Name - Required */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Version Name <span className="text-red-500">*</span>
              </label>
              <Controller
                name="my_trials_version_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="my_trials_version_name"
                    type="text"
                    value={field.value}
                    required
                    error={!!errors.my_trials_version_name}
                    {...register("my_trials_version_name")}
                  />
                )}
              />
              {errors.my_trials_version_name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.my_trials_version_name.message}
                </p>
              )}
            </div>

            {/* Trial Title - Optional */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trial Title
              </label>
              <Controller
                name="trial_title"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="trial_title"
                    type="text"
                    value={field.value || ""}
                    {...register("trial_title")}
                  />
                )}
              />
            </div>

            {/* Conditions - Optional */}
            <div className="relative z-40">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conditions
              </label>
              <Controller
                name="conditions"
                control={control}
                render={({ field }) => (
                  <CreatableAutocomplete
                    isMulti
                    options={[]}
                    value={conditions.map((condition: string) => ({
                      label: condition,
                      value: condition,
                    }))}
                    onChange={(newValues) =>
                      field.onChange((newValues || []).map((v: any) => v.value))
                    }
                    placeholder="Enter conditions"
                  />
                )}
              />
            </div>

            {/* Trial Info - Optional */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trial Information
              </label>
              <Controller
                name="trial_info"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="trial_info"
                    multiple
                    rows={4}
                    value={field.value || ""}
                    {...register("trial_info")}
                    placeholder="Provide trial information"
                  />
                )}
              />
            </div>

            {/* Tags - Optional */}
            <div className="relative z-30">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <Controller
                name="tags"
                control={control}
                render={({ field }) => (
                  <CreatableAutocomplete
                    isMulti
                    options={[]}
                    value={tags.map((tag: string) => ({
                      label: tag,
                      value: tag,
                    }))}
                    onChange={(newValues) =>
                      field.onChange((newValues || []).map((v: any) => v.value))
                    }
                    placeholder="Add tags"
                  />
                )}
              />
            </div>

            {/* Notes - Optional */}
            <div className="relative pb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="notes"
                    multiple
                    rows={3}
                    value={field.value || ""}
                    {...register("notes")}
                    placeholder="Add any additional notes"
                  />
                )}
              />
            </div>
          </div>
        </MainCard>
      </div>
    </Modal>
  );
}