import React, { useEffect, useState } from "react";
import { CloseOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Modal from "@/components/ui/Modal";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Autocomplete from "@/components/ui/Autocomplete";
import { AdminOrganization } from "@/types/user";
import { AutocompleteOption } from "@/types/pipelines";

// Validation schema for my-trials
const myTrialSchema = Yup.object({
  org_id: Yup.number().required("Organization is required").min(1),
  trial_id: Yup.string().required("Trial ID is required"),
  my_trials_version_name: Yup.string().required("Version name is required"),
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
    clearErrors,
  } = useForm<MyTrialFormValues>({
    resolver: yupResolver(myTrialSchema),
    defaultValues: {
      org_id: 0,
      trial_id: "",
      my_trials_version_name: "",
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
      reset({ org_id: 0, trial_id: "", my_trials_version_name: "" });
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
      await onSave(data);
      reset({ org_id: 0, trial_id: "", my_trials_version_name: "" });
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
    reset({ org_id: 0, trial_id: "", my_trials_version_name: "" });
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

  const submitButtonText = "Add";
  const loadingText = "Adding...";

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
            title={loading ? loadingText : submitButtonText}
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
            <div className="mt-8 relative z-50">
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
            <div className="pb-10 relative">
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
          </div>
        </MainCard>
      </div>
    </Modal>
  );
}