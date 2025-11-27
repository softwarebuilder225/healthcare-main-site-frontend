import React, { useEffect, useState } from "react";
import { CloseOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import CreatableAutocomplete from "../CreatableAutocomplete";
import Checkbox from "@/components/ui/Checkbox";
import { IESource, SponsorInfo } from "@/types/ie";
import { AutocompleteOption } from "@/types/pipelines";

// Validation schema matching backend CreateIESourceForm
const sponsorSchema = Yup.object({
  name: Yup.string().required("Sponsor name is required"),
  agency_class: Yup.string().optional().nullable(),
  lead_or_collaborator: Yup.string().optional().nullable(),
});

// const basicCriterionSchema = Yup.object({
//   criteria_id: Yup.number().required(),
//   criteria_type: Yup.string()
//     .required()
//     .oneOf(["minimum_age", "maximum_age", "gender"], "Invalid criteria type"),
//   criteria_text: Yup.string().required("Criteria value is required"),
// });

const ieSourceSchema = Yup.object({
  trial_id: Yup.string()
    .required("Trial ID is required")
    .min(1, "Trial ID is required")
    .max(20, "Trial ID must not exceed 20 characters")
    .trim(),
  version_id: Yup.number().optional().nullable(),
  version_name: Yup.string().required("Version name is required").trim(),
  trial_display_name: Yup.string().optional().nullable(),
  trial_title: Yup.string().optional().nullable(),
  conditions: Yup.array().of(Yup.string()).default([]),
  sponsors: Yup.array().of(sponsorSchema).default([]),
  eligibility_criteria: Yup.string()
    .required("Eligibility criteria is required")
    .trim(),
  minimum_age: Yup.number()
    .optional()
    .nullable()
    .min(0, "Minimum age must be at least 0")
    .max(120, "Minimum age must not exceed 120"),
  maximum_age: Yup.number()
    .optional()
    .nullable()
    .min(0, "Maximum age must be at least 0")
    .max(120, "Maximum age must not exceed 120")
    .test(
      "is-greater",
      "Maximum age must be greater than minimum age",
      function (value) {
        const { minimum_age } = this.parent;
        if (value && minimum_age) {
          return value >= minimum_age;
        }
        return true;
      }
    ),
  gender: Yup.array().of(Yup.string()).default([]),
  tags: Yup.array().of(Yup.string()).default([]),
  notes: Yup.string().optional().nullable(),
  // basic_criteria: Yup.array().of(basicCriterionSchema),
});

type IESourceFormValues = Yup.Asserts<typeof ieSourceSchema>;

interface IESourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  ieSource?: IESource | null;
  onSave: (data: any) => Promise<void>;
  mode?: "add" | "edit";
  saving?: boolean;
  loading?: boolean;
}

export default function IESourceModal({
  isOpen,
  onClose,
  ieSource,
  onSave,
  mode = "add",
  loading = false,
  saving = false,
}: IESourceModalProps) {
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  const genderOptions = ["MALE", "FEMALE", "OTHER"];
  const agencyClassOptions: AutocompleteOption[] = [
    { label: "Industry", value: "industry" },
    { label: "Other", value: "other" },
  ];
  const leadOrCollaboratorOptions: AutocompleteOption[] = [
    { label: "Lead", value: "lead" },
    { label: "Collaborator", value: "collaborator" },
  ];

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<IESourceFormValues>({
    resolver: yupResolver(ieSourceSchema as Yup.AnyObjectSchema),
    defaultValues: {
      trial_id: "",
      version_id: null,
      version_name: "",
      trial_display_name: "",
      trial_title: "",
      conditions: [],
      sponsors: [],
      eligibility_criteria: "",
      minimum_age: undefined,
      maximum_age: undefined,
      gender: [],
      tags: [],
      notes: "",
    },
  });

  // Field array for sponsors
  const {
    fields: sponsorFields,
    append: appendSponsor,
    remove: removeSponsor,
  } = useFieldArray({
    control,
    name: "sponsors",
  });

  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Reset form to default values
  const resetFormToDefaults = () => {
    const defaultValues: IESourceFormValues = {
      trial_id: "",
      version_id: null,
      version_name: "",
      trial_display_name: "",
      trial_title: "",
      conditions: [],
      sponsors: [],
      eligibility_criteria: "",
      minimum_age: undefined,
      maximum_age: undefined,
      gender: [],
      tags: [],
      notes: "",
    };

    reset(defaultValues);
    setSelectedGenders([]);
    clearMessage();
    clearErrors();
  };

  // Populate form when ieSource changes or mode changes
  useEffect(() => {
    if (mode === "edit" && ieSource) {
      // Extract basic criteria
      interface BasicCriterion {
        criteria_id: number;
        criteria_type: "minimum_age" | "maximum_age" | "gender";
        criteria_text: string;
      }

      const minAgeCriterion: BasicCriterion | undefined =
        ieSource.basic_criteria?.find(
          (c: BasicCriterion) => c.criteria_type === "minimum_age"
        );
      const maxAgeCriterion: BasicCriterion | undefined =
        ieSource.basic_criteria?.find(
          (c: BasicCriterion) => c.criteria_type === "maximum_age"
        );
      interface GenderCriterion extends BasicCriterion {
        criteria_type: "gender";
      }

      const genderCriterion: GenderCriterion | undefined =
        ieSource.basic_criteria?.find(
          (c: BasicCriterion): c is GenderCriterion =>
            c.criteria_type === "gender"
        );

      reset({
        trial_id: ieSource.trial_id || "",
        version_id: ieSource.version_id,
        version_name: ieSource.version_name || "",
        trial_display_name: ieSource.trial_display_name || "",
        trial_title: ieSource.trial_title || "",
        conditions: ieSource.conditions || [],
        sponsors: ieSource.sponsors || [],
        eligibility_criteria: ieSource.eligibility_criteria || "",
        minimum_age:
          minAgeCriterion && minAgeCriterion.criteria_text
            ? parseInt(minAgeCriterion.criteria_text)
            : null,
        maximum_age:
          maxAgeCriterion && maxAgeCriterion.criteria_text
            ? parseInt(maxAgeCriterion.criteria_text)
            : null,
        gender:
          genderCriterion && genderCriterion.criteria_text
            ? genderCriterion.criteria_text.split(", ")
            : [],
        tags: ieSource.tags || [],
        notes: ieSource.notes || "",
      });
      setSelectedGenders(
        genderCriterion && genderCriterion.criteria_text
          ? genderCriterion.criteria_text.split(", ")
          : []
      );
    } else {
      // Reset form for add mode
      resetFormToDefaults();
    }

    // Clear messages when modal opens/closes or mode changes
    clearMessage();
    clearErrors();
  }, [ieSource, mode, reset, clearErrors]);

  const onSubmit = async (data: IESourceFormValues) => {
    clearMessage();

    try {
      // Convert form data to backend format
      const basic_criteria = [
        ...(data.minimum_age !== null && data.minimum_age !== undefined
          ? [
              {
                criteria_id: 1,
                criteria_type: "minimum_age",
                criteria_text: data.minimum_age.toString(),
              },
            ]
          : []),
        ...(data.maximum_age !== null && data.maximum_age !== undefined
          ? [
              {
                criteria_id: 2,
                criteria_type: "maximum_age",
                criteria_text: data.maximum_age.toString(),
              },
            ]
          : []),
        {
          criteria_id: 3,
          criteria_type: "gender",
          criteria_text: data.gender.join(", "),
        },
      ];

      const payload = {
        trial_id: mode === "edit" && ieSource?.id ? ieSource.id : data.trial_id,
        version_id: mode === "edit" ? data.version_id : null,
        version_name: data.version_name,
        trial_display_name: data.trial_display_name,
        trial_title: data.trial_title,
        conditions: data.conditions,
        sponsors: data.sponsors,
        eligibility_criteria: data.eligibility_criteria,
        basic_criteria: basic_criteria,
        tags: data.tags,
        notes: data.notes,
      };

      await onSave(payload);

      // Success will be handled by parent component
      if (mode === "add") {
        resetFormToDefaults();
      }
      clearErrors();
      onClose();
    } catch (error) {
      console.error(
        `Error ${mode === "add" ? "creating" : "saving"} IE source:`,
        error
      );

      let errorMessage = `Failed to ${
        mode === "add" ? "create" : "update"
      } IE source. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage = "Please check your form data and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage =
            "An IE source with this trial ID and version already exists.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  const handleClose = () => {
    if (mode === "add") {
      resetFormToDefaults();
    }
    clearErrors();
    clearMessage();
    onClose();
  };

  const handleGenderChange = (gender: string) => {
    if (!gender) return;

    const updatedGenders = selectedGenders.includes(gender)
      ? selectedGenders.filter((g) => g !== gender)
      : [...selectedGenders, gender];
    setSelectedGenders(updatedGenders);
    setValue("gender", updatedGenders, { shouldDirty: true });
  };

  const handleAddSponsor = () => {
    appendSponsor({
      name: "",
      agency_class: "",
      lead_or_collaborator: "",
    });
  };

  // Render message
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

  if (!isOpen) return null;

  const modalTitle = mode === "add" ? "Add IE Source" : "Edit IE Source";
  const submitButtonText = mode === "add" ? "Create IE Source" : "Save Changes";
  const savingText = mode === "add" ? "Creating..." : "Saving...";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-5xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            {modalTitle}
            {loading && " (Loading details...)"}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading || saving}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Display message */}
          {renderMessage()}

          <form
            onSubmit={handleSubmit(onSubmit, onFormError)}
            className="space-y-6"
          >
            {/* Trial Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                Trial Information
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <TextField
                    label="Trial ID"
                    fullWidth
                    required
                    readOnly={mode === "edit"}
                    error={!!errors.trial_id}
                    helperText={errors.trial_id?.message}
                    placeholder="e.g., NCT00001159"
                    disabled={loading || saving}
                    {...register("trial_id")}
                    onChange={(e) => {
                      clearMessage();
                      register("trial_id").onChange(e);
                    }}
                  />
                </div>

                <div>
                  <TextField
                    label="Version Name"
                    fullWidth
                    required
                    error={!!errors.version_name}
                    helperText={errors.version_name?.message}
                    placeholder="e.g., Protocol v1.2"
                    disabled={loading || saving}
                    {...register("version_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("version_name").onChange(e);
                    }}
                  />
                </div>

                <div>
                  <TextField
                    label="Trial Display Name"
                    fullWidth
                    error={!!errors.trial_display_name}
                    helperText={errors.trial_display_name?.message}
                    placeholder="Display name"
                    disabled={loading || saving}
                    {...register("trial_display_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("trial_display_name").onChange(e);
                    }}
                  />
                </div>

                <div className="col-span-1 md:col-span-3">
                  <TextField
                    label="Trial Title"
                    fullWidth
                    multiple
                    rows={2}
                    error={!!errors.trial_title}
                    helperText={errors.trial_title?.message}
                    placeholder="Full trial title"
                    disabled={loading || saving}
                    {...register("trial_title")}
                    onChange={(e) => {
                      clearMessage();
                      register("trial_title").onChange(e);
                    }}
                  />
                </div>

                <div className="col-span-1 md:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Conditions
                  </label>
                  <Controller
                    name="conditions"
                    control={control}
                    render={({ field }) => (
                      <CreatableAutocomplete
                        isMulti
                        // freeSolo
                        options={[]}
                        value={field.value.map((v) => ({ label: v, value: v }))}
                        onChange={(newValue) => {
                          const values = newValue.map(
                            (item: AutocompleteOption) => item.value
                          );
                          field.onChange(values);
                          clearMessage();
                        }}
                        placeholder="Add conditions"
                      />
                    )}
                  />
                </div>

                <div className="col-span-1 md:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags
                  </label>
                  <Controller
                    name="tags"
                    control={control}
                    render={({ field }) => (
                      <CreatableAutocomplete
                        isMulti
                        // freeSolo
                        options={[]}
                        value={field.value.map((v) => ({ label: v, value: v }))}
                        onChange={(newValue) => {
                          const values = newValue.map(
                            (item: AutocompleteOption) => item.value
                          );
                          field.onChange(values);
                          clearMessage();
                        }}
                        placeholder="Add tags"
                      />
                    )}
                  />
                </div>

                <div className="col-span-1 md:col-span-3">
                  <TextField
                    label="Notes"
                    fullWidth
                    error={!!errors.notes}
                    helperText={errors.notes?.message}
                    placeholder="Additional notes"
                    disabled={loading || saving}
                    {...register("notes")}
                    onChange={(e) => {
                      clearMessage();
                      register("notes").onChange(e);
                    }}
                  />
                </div>
              </div>
            </MainCard>

            {/* Sponsors */}
            <MainCard className="p-6" border={true}>
              <div className="flex items-center justify-between mb-6">
                <div className="text-lg font-semibold">Sponsors</div>
                <Button
                  startIcon={<PlusOutlined />}
                  title="Add Sponsor"
                  variant="secondary"
                  onClick={handleAddSponsor}
                  disabled={loading || saving}
                  type="button"
                />
              </div>

              <div className="space-y-4">
                {sponsorFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                  >
                    <div className="col-span-4">
                      <TextField
                        fullWidth
                        placeholder="Sponsor Name"
                        error={!!errors.sponsors?.[index]?.name}
                        helperText={errors.sponsors?.[index]?.name?.message}
                        disabled={loading || saving}
                        {...register(`sponsors.${index}.name`)}
                      />
                    </div>

                    <div className="col-span-3">
                      <Controller
                        name={`sponsors.${index}.agency_class`}
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            value={field.value ?? ""} // <- coerce null/undefined to ""
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? null : v); // <- map "" back to null
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={loading || saving}
                          >
                            <option value="">Select Agency Class</option>
                            {agencyClassOptions.map(
                              (option: AutocompleteOption) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              )
                            )}
                          </select>
                        )}
                      />
                    </div>

                    <div className="col-span-3">
                      <Controller
                        name={`sponsors.${index}.lead_or_collaborator`}
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? null : v);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={loading || saving}
                          >
                            <option value="">Select Type</option>
                            {leadOrCollaboratorOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        )}
                      />
                    </div>

                    <div className="col-span-2 flex items-start">
                      <button
                        type="button"
                        onClick={() => removeSponsor(index)}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                        disabled={loading || saving}
                      >
                        <DeleteOutlined className="text-lg" />
                      </button>
                    </div>
                  </div>
                ))}

                {sponsorFields.length === 0 && (
                  <div className="text-center text-gray-500 py-4">
                    No sponsors added. Click "Add Sponsor" to add one.
                  </div>
                )}
              </div>
            </MainCard>

            {/* Basic Criteria */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Basic Criteria</div>

              <div className="space-y-6">
                {/* Age Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Age Range
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <TextField
                        label="Minimum Age"
                        type="number"
                        fullWidth
                        error={!!errors.minimum_age}
                        helperText={errors.minimum_age?.message}
                        placeholder="0"
                        disabled={loading || saving}
                        min={0}
                        max={120}
                        {...register("minimum_age", {
                          setValueAs: (v) =>
                            v === "" ? null : parseInt(v, 10),
                        })}
                      />
                    </div>

                    <div>
                      <TextField
                        label="Maximum Age"
                        type="number"
                        fullWidth
                        error={!!errors.maximum_age}
                        helperText={errors.maximum_age?.message}
                        placeholder="120"
                        min={0}
                        max={120}
                        disabled={loading || saving}
                        {...register("maximum_age", {
                          setValueAs: (v) =>
                            v === "" ? null : parseInt(v, 10),
                        })}
                      />
                    </div>
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Gender
                  </label>
                  <div className="flex flex-wrap gap-4">
                    {genderOptions.map((gender) => (
                      <label
                        key={gender}
                        className="flex items-center space-x-2 cursor-pointer"
                      >
                        <Checkbox
                          checked={selectedGenders.includes(gender)}
                          onChange={() => handleGenderChange(gender)}
                          disabled={loading || saving}
                        />
                        <span className="text-sm text-gray-700">
                          {gender.charAt(0) + gender.slice(1).toLowerCase()}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </MainCard>

            {/* Eligibility Criteria */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                Eligibility Criteria
              </div>

              <TextField
                fullWidth
                multiple
                rows={8}
                required
                error={!!errors.eligibility_criteria}
                helperText={errors.eligibility_criteria?.message}
                placeholder="Enter inclusion and exclusion criteria..."
                disabled={loading || saving}
                {...register("eligibility_criteria")}
                onChange={(e) => {
                  clearMessage();
                  register("eligibility_criteria").onChange(e);
                }}
              />
            </MainCard>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading || saving}
          />
          <Button
            title={saving ? savingText : submitButtonText}
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={loading || saving || (!isDirty && mode === "edit")}
          />
        </div>
      </div>
    </div>
  );
}
