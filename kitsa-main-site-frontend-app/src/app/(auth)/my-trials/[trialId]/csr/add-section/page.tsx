"use client";
import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  LoadingOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { AutocompleteOption } from "@/types/pipelines";

interface TrialCsrSectionPayload {
  trial_id: string | number;
  section_type: string;
  additional_background: string;
  // add more fields if CSR API requires them
}

export default function AddCsrSectionPage() {
  const router = useRouter();
  const params = useParams();
  const { trialId } = params;

  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [loading, setLoading] = useState(false); // reserved if you later load metadata

  // CSR section types for this page
  const csrSectionTypes: AutocompleteOption[] = [
    { value: "synopsis", label: "Synopsis" },
    { value: "introduction", label: "Introduction" },
    { value: "study_objectives", label: "Study Objectives" },
    { value: "investigational_plan", label: "Investigational Plan" },
    { value: "study_patients", label: "Study Patients" },
    { value: "efficacy_evaluation", label: "Efficacy Evaluation" },
    { value: "safety_evaluation", label: "Safety Evaluation" },
    {
      value: "discussion_and_conclusions",
      label: "Discussion and Conclusions",
    },
  ];

  const [selectedSectionType, setSelectedSectionType] =
    useState<AutocompleteOption | null>(null);

  const [sectionNotes, setSectionNotes] = useState<
    Array<{ id: number; value: string }>
  >([{ id: Date.now(), value: "" }]);

  const handleBack = () => {
    router.back();
  };

  const handleSectionTypeChange = (newValue: unknown) => {
    setSelectedSectionType(newValue as AutocompleteOption);
    setChanged(true);
  };

  const handleNoteChange = (id: number, value: string) => {
    setSectionNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, value } : note))
    );
    setChanged(true);
  };

  const handleAddNote = () => {
    setSectionNotes((prev) => [...prev, { id: Date.now(), value: "" }]);
    setChanged(true);
  };

  const handleRemoveNote = (id: number) => {
    if (sectionNotes.length > 1) {
      setSectionNotes((prev) => prev.filter((note) => note.id !== id));
      setChanged(true);
    }
  };

  const handleSave = async () => {
    if (!selectedSectionType) {
      showErrorToast("Please select a section type.");
      return;
    }

    const additionalBackground = sectionNotes
      .map((note) => note.value.trim())
      .filter((note) => note !== "")
      .join("\n");

    const payload: TrialCsrSectionPayload = {
      trial_id: trialId as string,
      section_type: selectedSectionType.value,
      additional_background: additionalBackground,
    };

    try {
      setIsSaving(true);

      // TODO: replace this with your actual CSR API call
      // e.g. await createCsrSection(payload);
      console.log("CSR section payload:", payload);

      showSuccessToast("Successfully created a new CSR section.");
      router.push(`/my-trials/${trialId}/csr`);
    } catch (err: any) {
      console.error(err?.message || "Failed to create CSR section.");
      showErrorToast(err?.message || "Failed to create CSR section.");
    } finally {
      setIsSaving(false);
    }
  };

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    { title: `CSR Dashboard (${trialId})`, to: `/my-trials/${trialId}/csr` },
    { title: "Add Section" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-6 mb-8 border border-blue-100">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Add CSR Section
                  </h1>
                  <p className="text-gray-600 text-base leading-relaxed">
                    Create a new Clinical Study Report section with notes and
                    structured content for this trial.
                  </p>
                </div>
                <div className="flex gap-3 flex-shrink-0">
                  <Button
                    title="Back"
                    variant="tertiary"
                    startIcon={<ArrowLeftOutlined />}
                    onClick={handleBack}
                    className="px-4"
                  />
                  <Button
                    variant="primary"
                    title="Save Section"
                    onClick={handleSave}
                    disabled={isSaving || !changed || !selectedSectionType}
                    endIcon={
                      isSaving ? (
                        <LoadingOutlined className="animate-spin" />
                      ) : null
                    }
                    className="px-6"
                  />
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="max-w-[83%] mx-auto">
              <div className="grid grid-cols-12 gap-6">
                {/* Section Type */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Section Type
                  </label>
                </div>
                <div className="col-span-9">
                  <Select
                    value={selectedSectionType}
                    onChange={handleSectionTypeChange}
                    options={csrSectionTypes}
                    placeholder="Select section type"
                    className="w-[280px]"
                    styles={{
                      control: (provided: any, state: any) => ({
                        ...provided,
                        backgroundColor: "#ffffff",
                        borderRadius: "8px",
                        border: state.isFocused
                          ? "2px solid #3b82f6"
                          : "1px solid #d1d5db",
                        boxShadow: state.isFocused
                          ? "0 0 0 3px rgba(59, 130, 246, 0.1)"
                          : "none",
                        minHeight: "48px",
                        transition: "all 0.2s ease-in-out",
                        cursor: "pointer",
                        "&:hover": {
                          borderColor: "#9ca3af",
                        },
                      }),
                      singleValue: (provided: any) => ({
                        ...provided,
                        color: "#374151",
                        fontSize: "14px",
                        fontWeight: "500",
                      }),
                      placeholder: (provided: any) => ({
                        ...provided,
                        color: "#6b7280",
                        fontSize: "14px",
                        fontWeight: "400",
                      }),
                      indicatorSeparator: () => ({
                        display: "none",
                      }),
                      dropdownIndicator: (provided: any, state: any) => ({
                        ...provided,
                        color: "#6b7280",
                        padding: "8px 12px",
                        transition: "all 0.2s ease-in-out",
                        "&:hover": {
                          color: "#374151",
                        },
                      }),
                      menu: (provided: any) => ({
                        ...provided,
                        borderRadius: "8px",
                        boxShadow:
                          "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                        border: "1px solid #e5e7eb",
                        overflow: "hidden",
                      }),
                      menuList: (provided: any) => ({
                        ...provided,
                        padding: "4px",
                        maxHeight: "220px",
                      }),
                      option: (provided: any, state: any) => ({
                        ...provided,
                        backgroundColor: state.isSelected
                          ? "#3b82f6"
                          : state.isFocused
                            ? "#f3f4f6"
                            : "transparent",
                        color: state.isSelected ? "#ffffff" : "#374151",
                        padding: "10px 12px",
                        borderRadius: "6px",
                        margin: "2px 0",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: state.isSelected ? "500" : "400",
                        transition: "all 0.15s ease-in-out",
                        "&:active": {
                          backgroundColor: state.isSelected
                            ? "#2563eb"
                            : "#e5e7eb",
                        },
                      }),
                      valueContainer: (provided: any) => ({
                        ...provided,
                        padding: "0 16px",
                      }),
                    }}
                  />
                </div>

                {/* Section Notes */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Section Notes
                  </label>
                </div>
                <div className="col-span-9">
                  <div className="space-y-3">
                    {sectionNotes.map((note) => (
                      <div key={note.id} className="flex gap-2 items-center">
                        <div className="flex-1">
                          <TextField
                            placeholder="Enter a note..."
                            value={note.value}
                            onChange={(e) =>
                              handleNoteChange(note.id, e.target.value)
                            }
                            variant="primary"
                            className="w-full"
                            fullWidth
                          />
                        </div>
                        <button
                          onClick={() => handleRemoveNote(note.id)}
                          disabled={sectionNotes.length === 1}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
                          aria-label="Remove note"
                        >
                          <DeleteOutlined />
                        </button>
                      </div>
                    ))}
                    <Button
                      title="Add Note"
                      variant="secondary"
                      onClick={handleAddNote}
                      startIcon={<PlusOutlined />}
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </MainCard>
    </div>
  );
}