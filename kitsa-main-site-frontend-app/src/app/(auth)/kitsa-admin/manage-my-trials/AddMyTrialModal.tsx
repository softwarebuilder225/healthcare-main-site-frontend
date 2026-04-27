import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller, Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import Modal from "@/components/ui/Modal";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import {
  AdminAddMyTrialRequest,
  addMyTrialSchema,
} from "@/app/api/kitsa-admin/manage/my-trials";

export default function AddMyTrialModal({
  isOpen,
  onClose,
  loading,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  onSave: (data: AdminAddMyTrialRequest) => Promise<void>;
}) {
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
    watch,
    clearErrors,
  } = useForm<AdminAddMyTrialRequest>({
    resolver: yupResolver(addMyTrialSchema) as Resolver<AdminAddMyTrialRequest>,
    defaultValues: {
      trial_display_id: "",
      trial_version: "",
      trial_identifiers: [],
      trial_title: "",
      official_title: "",
      conditions: [],
      interventions: [],
      phase: "",
      study_type: "",
      primary_sponsors: [],
      all_sponsors: [],
      study_duration: "",
      target_enrollment: undefined,
      brief_summary: "",
      detailed_description: "",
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
      reset({
        trial_display_id: "",
        trial_version: "",
        trial_identifiers: [],
        trial_title: "",
        official_title: "",
        conditions: [],
        interventions: [],
        phase: "",
        study_type: "",
        primary_sponsors: [],
        all_sponsors: [],
        study_duration: "",
        target_enrollment: undefined,
        brief_summary: "",
        detailed_description: "",
      });
      clearMessage();
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  const onSubmit = async (data: AdminAddMyTrialRequest) => {
    clearMessage();
    try {
      // Only send fields that have values
      const payload: any = {
        trial_display_id: data.trial_display_id,
      };

      if (data.trial_version && data.trial_version.trim())
        payload.trial_version = data.trial_version;
      if (data.trial_identifiers && data.trial_identifiers.length > 0)
        payload.trial_identifiers = data.trial_identifiers;
      if (data.trial_title && data.trial_title.trim())
        payload.trial_title = data.trial_title;
      if (data.official_title && data.official_title.trim())
        payload.official_title = data.official_title;
      if (data.conditions && data.conditions.length > 0)
        payload.conditions = data.conditions;
      if (data.interventions && data.interventions.length > 0)
        payload.interventions = data.interventions;
      if (data.phase && data.phase.trim()) payload.phase = data.phase;
      if (data.study_type && data.study_type.trim())
        payload.study_type = data.study_type;
      if (data.primary_sponsors && data.primary_sponsors.length > 0)
        payload.primary_sponsors = data.primary_sponsors;
      if (data.all_sponsors && data.all_sponsors.length > 0)
        payload.all_sponsors = data.all_sponsors;
      if (data.study_duration && data.study_duration.trim())
        payload.study_duration = data.study_duration;
      if (data.target_enrollment !== undefined && data.target_enrollment !== null)
        payload.target_enrollment = data.target_enrollment;
      if (data.brief_summary && data.brief_summary.trim())
        payload.brief_summary = data.brief_summary;
      if (data.detailed_description && data.detailed_description.trim())
        payload.detailed_description = data.detailed_description;

      await onSave(payload);
      reset();
      clearErrors();
      onClose();
    } catch (error) {
      let errorMessage = "Failed to add new my trial. Please try again.";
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

  const trialIdentifiers = watch("trial_identifiers") || [];
  const conditions = watch("conditions") || [];
  const interventions = watch("interventions") || [];
  const primarySponsors = watch("primary_sponsors") || [];
  const allSponsors = watch("all_sponsors") || [];
  const menuPortalTarget =
    typeof window !== "undefined" ? document.body : null;
  const menuPortalStyles = {
    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
    menu: (base: any, state: any) => ({
      ...base,
      zIndex: 9999,
      display:
        state.selectProps.options?.length === 0 && !state.inputValue
          ? "none"
          : "block",
    }),
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="xl"
      showCloseButton={false}
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <h2 className="text-xl font-semibold text-gray-900">Add New My Trial</h2>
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
            disabled={loading}
          />
        </div>
      }
    >
      <div className="px-6 py-6 overflow-visible">
        {renderMessage()}
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Trial Display ID - Required */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trial Display ID <span className="text-red-500">*</span>
              </label>
              <Controller
                name="trial_display_id"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="trial_display_id"
                    type="text"
                    value={field.value}
                    placeholder="Enter trial display ID"
                    required
                    error={!!errors.trial_display_id}
                    {...register("trial_display_id")}
                  />
                )}
              />
              {errors.trial_display_id && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.trial_display_id.message}
                </p>
              )}
            </div>

            {/* Version Name - Optional */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Version Name <span className="text-red-500">*</span>
              </label>
              <Controller
                name="trial_version"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="trial_version"
                    type="text"
                    value={field.value}
                    placeholder="Enter version name"
                    required
                    error={!!errors.trial_version}
                    {...register("trial_version")}
                  />
                )}
              />
              {errors.trial_version && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.trial_version.message}
                </p>
              )}
            </div>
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
                  placeholder="Enter trial title"
                  error={!!errors.trial_title}
                  {...register("trial_title")}
                />
              )}
            />
          </div>

          {/* Official Title - Optional */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Official Title
            </label>
            <Controller
              name="official_title"
              control={control}
              render={({ field }) => (
                <TextField
                  id="official_title"
                  type="text"
                  value={field.value || ""}
                  placeholder="Enter official title"
                  {...register("official_title")}
                />
              )}
            />
          </div>

          {/* Trial Identifiers - Optional */}
          <div className="relative z-40">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trial Identifiers
            </label>
            <Controller
              name="trial_identifiers"
              control={control}
              render={({ field }) => (
                <CreatableAutocomplete
                  isMulti
                  options={[]}
                  value={trialIdentifiers.map((value: string) => ({
                    label: value,
                    value,
                  }))}
                  onChange={(newValues) =>
                    field.onChange((newValues || []).map((v: any) => v.value))
                  }
                  placeholder="Enter trial identifiers"
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                  menuPosition="fixed"
                />
              )}
            />
          </div>

          {/* Conditions - Optional */}
          <div className="relative z-50">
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
                  menuPortalTarget={menuPortalTarget}
                  styles={menuPortalStyles}
                />
              )}
            />
          </div>

          {/* Interventions - Optional */}
          <div className="relative z-40">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interventions
            </label>
            <Controller
              name="interventions"
              control={control}
              render={({ field }) => (
                <CreatableAutocomplete
                  isMulti
                  options={[]}
                  value={interventions.map((value: string) => ({
                    label: value,
                    value,
                  }))}
                  onChange={(newValues) =>
                    field.onChange((newValues || []).map((v: any) => v.value))
                  }
                  placeholder="Enter interventions"
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                  menuPosition="fixed"
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Phase - Optional */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phase
              </label>
              <Controller
                name="phase"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="phase"
                    type="text"
                    value={field.value || ""}
                    placeholder="Enter trial phase"
                    {...register("phase")}
                  />
                )}
              />
            </div>

            {/* Study Type - Optional */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Study Type
              </label>
              <Controller
                name="study_type"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="study_type"
                    type="text"
                    value={field.value || ""}
                    placeholder="Enter study type"
                    {...register("study_type")}
                  />
                )}
              />
            </div>
          </div>

          {/* Primary Sponsors - Optional */}
          <div className="relative z-50">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Sponsors
            </label>
            <Controller
              name="primary_sponsors"
              control={control}
              render={({ field }) => (
                <CreatableAutocomplete
                  isMulti
                  options={[]}
                  value={primarySponsors.map((value: string) => ({
                    label: value,
                    value,
                  }))}
                  onChange={(newValues) =>
                    field.onChange((newValues || []).map((v: any) => v.value))
                  }
                  placeholder="Enter primary sponsors"
                  menuPortalTarget={menuPortalTarget}
                  styles={menuPortalStyles}
                />
              )}
            />
          </div>

          {/* All Sponsors - Optional */}
          <div className="relative z-40">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              All Sponsors
            </label>
            <Controller
              name="all_sponsors"
              control={control}
              render={({ field }) => (
                <CreatableAutocomplete
                  isMulti
                  options={[]}
                  value={allSponsors.map((value: string) => ({
                    label: value,
                    value,
                  }))}
                  onChange={(newValues) =>
                    field.onChange((newValues || []).map((v: any) => v.value))
                  }
                  placeholder="Enter all sponsors"
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                  menuPosition="fixed"
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Study Duration - Optional */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Study Duration
              </label>
              <Controller
                name="study_duration"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="study_duration"
                    type="text"
                    value={field.value || ""}
                    placeholder="Enter study duration"
                    {...register("study_duration")}
                  />
                )}
              />
            </div>

            {/* Target Enrollment - Optional */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Enrollment
              </label>
              <Controller
                name="target_enrollment"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="target_enrollment"
                    type="number"
                    min={1}
                    value={field.value ?? ""}
                    placeholder="Enter target enrollment"
                    {...register("target_enrollment")}
                  />
                )}
              />
            </div>
          </div>

          {/* Brief Summary - Optional */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Brief Summary
            </label>
            <Controller
              name="brief_summary"
              control={control}
              render={({ field }) => (
                <TextField
                  id="brief_summary"
                  multiple
                  rows={2}
                  value={field.value || ""}
                  placeholder="Enter brief summary"
                  {...register("brief_summary")}
                />
              )}
            />
          </div>

          {/* Detailed Description - Optional */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Description
            </label>
            <Controller
              name="detailed_description"
              control={control}
              render={({ field }) => (
                <TextField
                  id="detailed_description"
                  multiple
                  rows={5}
                  value={field.value || ""}
                  placeholder="Enter detailed description"
                  {...register("detailed_description")}
                />
              )}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
