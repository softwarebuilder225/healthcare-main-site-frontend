"use client";
import React, { useState, useEffect } from "react";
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
import {
  createMyTrialsSection,
  editMyTrialsSection,
  myTrialsDetail,
  retrieveMyTrialsSection,
} from "@/app/api/my-protocols";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { ProtocolDetails } from "@/types/protocol-agent";
import { AutocompleteOption } from "@/types/pipelines";
import { convertSingleOptions } from "@/utils";

// Define proper types for the scenario data

interface SectionInfo {
  id: number;
  info_content: string;
  info_type: string;
}

interface WorkflowInstance {
  stage_name: string;
  stage_type: string;
  status: string;
  member_ids: number[];
}

interface SectionDetailResponse {
  additional_background: string;
  notes?: string;
  section_type: string;
  status: string;
  section_info: SectionInfo;
  workflow_instances: WorkflowInstance[];
}

export default function SectionDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const { trialId, deliverableId, sectionId } = params;

  const [loading, setLoading] = useState(false);
  const [isAddMode, setIsAddMode] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [sectionDetails, setSectionDetails] =
    useState<SectionDetailResponse | null>(null);

  // Dynamic content section options for dropdown
  const [sectionTypeOptions, setSectionTypeOptions] = useState<AutocompleteOption[]>([]);
  const [isLoadingSectionTypes, setIsLoadingSectionTypes] = useState(false);

  const [selectedSectionType, setSelectedSectionType] =
    useState<AutocompleteOption | null>(null);
  const [sectionNotes, setSectionNotes] = useState<
    Array<{ id: number; value: string }>
  >([{ id: Date.now(), value: "" }]);
  const [protocolDetails, setProtocolDetails] =
    useState<ProtocolDetails | null>(null);

  useEffect(() => {
    fetchProtocolDetail();

    if (sectionId && sectionId !== "new") {
      setLoading(true);
      setIsAddMode(false);
      retrieveMyTrialsSection(
        parseInt(deliverableId as string),
        parseInt(sectionId as string)
      )
        .then((response) => {
          setSectionDetails(response);
        })
        .catch((err: any) => {
          console.error(err?.message || "Failed to fetch existing scenario");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setIsAddMode(true);
      // Fetch content sections for the dropdown in Add mode
      fetchSectionTypeOptions();
    }
  }, [sectionId, deliverableId]);

  const fetchSectionTypeOptions = async () => {
    try {
      setIsLoadingSectionTypes(true);
      const resp = await agenticPlatformGeneralFilterValues({
        module: "content_sections",
        deliverable_id: parseInt(deliverableId as string, 10),
      });

      const raw = resp?.content_section_types || [];
      const opts: AutocompleteOption[] =
        Array.isArray(raw) && raw.length > 0
          ? typeof raw[0] === "string"
            ? convertSingleOptions(raw as string[])
            : "value" in (raw[0] as any) && "label" in (raw[0] as any)
              ? (raw as AutocompleteOption[])
              : (raw as any[]).map((x) => ({
                value: String(x.value ?? x.key ?? x.id ?? x),
                label: String(x.label ?? x.name ?? x),
              }))
          : [];
      setSectionTypeOptions(opts);
    } catch (err: any) {
      console.error("Failed to fetch content section options:", err);
      showErrorToast("Failed to load section types");
    } finally {
      setIsLoadingSectionTypes(false);
    }
  };

  useEffect(() => {
    if (!sectionDetails) return;

    // Parse the additional_background string into an array of notes
    // If it's empty or null, start with one empty note
    const backgroundText = sectionDetails.additional_background || "";
    if (backgroundText.trim() === "") {
      setSectionNotes([{ id: Date.now(), value: "" }]);
    } else {
      // Split by newlines and create note objects
      const notes = backgroundText
        .split("\n")
        .filter((note) => note.trim() !== "");
      if (notes.length === 0) {
        setSectionNotes([{ id: Date.now(), value: "" }]);
      } else {
        setSectionNotes(
          notes.map((note, index) => ({
            id: Date.now() + index,
            value: note.trim(),
          }))
        );
      }
    }
  }, [sectionDetails]);

  const handleSave = async () => {
    const successMsg = isAddMode
      ? "Successfully created a new section."
      : "Successfully updated the section.";
    const failureMsg = isAddMode
      ? "Failed to creaet a new section."
      : "Failed to update the section.";

    try {
      setIsSaving(true);

      // Join the notes array into a string (filter out empty notes)
      const additionalBackground = sectionNotes
        .map((note) => note.value.trim())
        .filter((note) => note !== "")
        .join("\n");

      if (isAddMode) {
        if (!selectedSectionType) {
          console.error("Please choose the section type");
          return;
        }

        await createMyTrialsSection({
          deliverable_id: deliverableId,
          section_type: selectedSectionType.value,
          additional_background: additionalBackground,
          // workflow_assignments: {
          //   submit_member_ids: authors.map(({ value }) => parseInt(value)),
          //   review_member_ids: reviewers.map(({ value }) => parseInt(value)),
          //   approval_member_ids: approvers.map(({ value }) => parseInt(value)),
          // },
        });
      } else {
        await editMyTrialsSection({
          deliverable_id: deliverableId,
          section_id: sectionId,
          // section_type: selectedSectionType.value,
          additional_background: additionalBackground,
          // workflow_assignments: {
          //   submit_member_ids: authors.map(({ value }) => parseInt(value)),
          //   review_member_ids: reviewers.map(({ value }) => parseInt(value)),
          //   approval_member_ids: approvers.map(({ value }) => parseInt(value)),
          // },
        });
      }
      showSuccessToast(successMsg);
    } catch (err: any) {
      console.error(err?.message || failureMsg);
    } finally {
      setIsSaving(false);
      router.push(
        `/my-trials/${trialId}/deliverables/${deliverableId}/section`
      );
    }
  };

  const fetchProtocolDetail = async () => {
    try {
      const responseData = await myTrialsDetail({
        trial_id: trialId,
      });
      setProtocolDetails(responseData);
    } catch (err: any) {
      console.error(
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
    }
  };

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

  const breadcrumbLinks = !isAddMode
    ? [
      { title: "My Trials", to: "/my-trials" },
      {
        title: protocolDetails?.trial_id ?? String(trialId),
        to: `/my-trials/${trialId}`,
      },
      {
        title: "Deliverables",
        to: `/my-trials/${trialId}/deliverables`,
      },
      {
        title: `Section (${sectionId})`,
        to: `/my-trials/${trialId}/deliverables/${deliverableId}/section`,
      },
      { title: "Edit" },
    ]
    : [
      { title: "My Trials", to: "/my-trials" },
      {
        title: protocolDetails?.trial_id ?? String(trialId),
        to: `/my-trials/${trialId}`,
      },
      {
        title: "Deliverables",
        to: `/my-trials/${trialId}/deliverables`,
      },
      {
        title: "Add New Section",
      },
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
                    {isAddMode ? "Add New Section" : "Edit Section"}
                  </h1>
                  <p className="text-gray-600 text-base leading-relaxed">
                    {isAddMode
                      ? "Create a new protocol section with detailed information and assign team members"
                      : "Update your existing section details and maintain accurate workflow assignments"}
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
                    title={isAddMode ? "Save Section" : "Update Section"}
                    onClick={handleSave}
                    disabled={isSaving || !changed}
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
                {isAddMode && (
                  <>
                    <div className="flex items-center col-span-3">
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Section Type
                      </label>
                    </div>
                    <div className="col-span-9">
                      <div className="flex items-center gap-2">
                        <Select
                          value={selectedSectionType}
                          onChange={handleSectionTypeChange}
                          options={sectionTypeOptions}
                          placeholder={isLoadingSectionTypes ? "Loading section types..." : "Select section type"}
                          className="w-[250px]"
                          isDisabled={!isAddMode || isLoadingSectionTypes}
                          styles={{
                            control: (provided: any, state: any) => ({
                              ...provided,
                              backgroundColor: state.isDisabled ? "#f5f5f5" : "#ffffff",
                              borderRadius: "8px",
                              border: state.isFocused
                                ? "2px solid #3b82f6"
                                : state.isDisabled
                                  ? "1px solid #e5e7eb"
                                  : "1px solid #d1d5db",
                              boxShadow: state.isFocused
                                ? "0 0 0 3px rgba(59, 130, 246, 0.1)"
                                : "none",
                              minHeight: "48px",
                              transition: "all 0.2s ease-in-out",
                              cursor: state.isDisabled ? "not-allowed" : "pointer",
                            }),
                            indicatorSeparator: () => ({ display: "none" }),
                          }}
                        />
                        {isLoadingSectionTypes && <Spin size="small" />}
                      </div>
                    </div>
                  </>
                )}

                {/* Section Notes */}
                {/* <div className="col-span-3">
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
                </div> */}

                {/** Workflow assignments */}
                {/* <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    {`Authors`}
                  </label>
                </div>
                <div className="col-span-9">
                  <Autocomplete
                    isMulti
                    options={members}
                    value={authors}
                    onChange={setAuthors}
                    loading={loadingUsers}
                  />
                </div>

                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    {`Reviewers`}
                  </label>
                </div>
                <div className="col-span-9">
                  <Autocomplete
                    isMulti
                    options={members}
                    value={reviewers}
                    onChange={setReviewers}
                    loading={loadingUsers}
                  />
                </div>

                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    {`Approvers`}
                  </label>
                </div>
                <div className="col-span-9">
                  <Autocomplete
                    isMulti
                    options={members}
                    value={approvers}
                    onChange={setApprovers}
                    loading={loadingUsers}
                  />
                </div> */}
              </div>
            </div>
          </>
        )}
      </MainCard>
    </div>
  );
}
