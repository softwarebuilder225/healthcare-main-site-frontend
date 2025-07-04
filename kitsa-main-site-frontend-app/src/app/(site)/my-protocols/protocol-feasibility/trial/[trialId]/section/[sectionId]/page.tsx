"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import FileUploader from "@/components/ui/FileUploader";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import {
  protocolScenarioAdd,
  protocolScenarioDetail,
} from "@/app/api/protocol";

// Define proper types for the scenario data
interface Scenario {
  trial_id: string;
  section_type: string;
  scientific_rationale: string;
  trial_documentation: any[];
}

interface SectionType {
  id: number;
  type: string;
}

export default function SectionDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const trialId = params?.trialId as string;
  const sectionId = params?.sectionId as string;

  const [loading, setLoading] = useState(true);
  const [isAddMode, setIsAddMode] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [scenarioId, setScenarioId] = useState<string | null>(null);

  const [scenario, setScenario] = useState<Scenario>({
    trial_id: "",
    section_type: "",
    scientific_rationale: "",
    trial_documentation: [],
  });

  // Mockup For Demo
  const sectionTypes: SectionType[] = [
    { id: 1, type: "Objectives and Endpoints" },
    { id: 2, type: "Study Design" },
    { id: 3, type: "Eligibility Criteria" },
    { id: 4, type: "Study Intervention" },
    { id: 5, type: "Schedule of Activities" },
    { id: 6, type: "Statistical Considerations" },
  ];

  const [selectedSectionType, setSelectedSectionType] = useState(
    "Objectives and Endpoints"
  );
  const [additionalBackgroundInfo, setAdditionalBackgroundInfo] = useState("");
  const [docFiles, setDocFiles] = useState<
    Array<{ id: number; name?: string }>
  >([{ id: Date.now() }]);

  useEffect(() => {
    setLoading(true);
    if (sectionId && sectionId !== "new") {
      setScenarioId(sectionId);
      setIsAddMode(false);
      protocolScenarioDetail({ trial_id: trialId, scenario_id: sectionId })
        .then((responseData) => {
          setScenario({
            ...responseData,
            trial_id: trialId,
            section_type:
              responseData?.section_type || "Objectives and Endpoints",
            scientific_rationale: responseData?.scientific_rationale || "",
            trial_documentation: responseData?.trial_documentation || [],
          });
          setSelectedSectionType(
            responseData?.section_type || "Objectives and Endpoints"
          );
          setAdditionalBackgroundInfo(responseData?.scientific_rationale || "");
        })
        .catch((err: any) => {
          showErrorToast(err?.message || "Failed to fetch existing scenario");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setIsAddMode(true);
      setScenario({
        trial_id: trialId,
        section_type: "Objectives and Endpoints",
        scientific_rationale: "",
        trial_documentation: [],
      });
      setLoading(false);
    }
  }, [sectionId, trialId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const scenarioData = {
        ...scenario,
        section_type: selectedSectionType,
        scientific_rationale: additionalBackgroundInfo,
      };
      await protocolScenarioAdd(scenarioData);
      showSuccessToast("Successfully Saved");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save scenario");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleSectionTypeChange = (newValue: unknown) => {
    if (typeof newValue === "string") {
      setSelectedSectionType(newValue);
      setScenario((prev) => ({
        ...prev,
        section_type: newValue,
      }));
    }
  };

  const handleChangeDocFile = (newFile: File, id: number) => {
    const updatedFiles = docFiles.map((file) =>
      file.id === id ? { ...file, name: newFile.name } : file
    );
    setDocFiles(updatedFiles);
  };

  const handleAddFileUploader = () => {
    setDocFiles([...docFiles, { id: Date.now() }]);
  };

  const handleRemoveFileUploader = (id: number) => {
    setDocFiles(docFiles.filter((file) => file.id !== id));
  };

  const breadcrumbLinks =
    trialId && trialId !== "add"
      ? [
          { title: "My Protocols", to: "/my-protocols" },
          {
            title: `Protocol Feasibility (${trialId})`,
            to: `/my-protocols/protocol-feasibility/${trialId}`,
          },
          { title: "Edit Section" },
        ]
      : [
          { title: "My Protocols", to: "/my-protocols" },
          {
            title: `Protocol Feasibility (${trialId})`,
            to: `/my-protocols/protocol-feasibility/${trialId}`,
          },
          { title: "Add New Section" },
        ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-scroll md:overflow-hidden"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {loading ? (
          <Spin size="large" />
        ) : (
          <>
            {/* Header Actions */}
            <div className="flex justify-between items-center mb-4">
              <Button variant="tertiary" title="Back" onClick={handleBack} />
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  title={isAddMode ? "Save" : "Update"}
                  onClick={handleSave}
                  disabled={isSaving}
                  endIcon={isSaving ? <LoadingOutlined /> : null}
                />
              </div>
            </div>

            {/* Page Title */}
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {isAddMode ? "Add New Section" : "Edit Section"}
              </h1>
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
                    options={sectionTypes.map((section) => ({
                      label: section.type,
                      value: section.type,
                    }))}
                    placeholder="Select section type"
                    className="w-[250px]"
                    styles={{
                      control: (provided: any) => ({
                        ...provided,
                        backgroundColor: "#faf4e6",
                        borderRadius: "26px",
                        border: "none",
                        boxShadow: "none",
                        minHeight: "48px",
                      }),
                      singleValue: (provided: any) => ({
                        ...provided,
                        color: "#8b7355",
                        fontSize: "14px",
                      }),
                      placeholder: (provided: any) => ({
                        ...provided,
                        color: "#8b7355",
                        fontSize: "14px",
                      }),
                      indicatorSeparator: () => ({
                        display: "none",
                      }),
                      dropdownIndicator: (provided: any) => ({
                        ...provided,
                        color: "#8b7355",
                      }),
                    }}
                  />
                </div>

                {/* Additional Background Information */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Additional Background Information
                  </label>
                </div>
                <div className="col-span-9">
                  <TextField
                    multiple
                    rows={7}
                    placeholder="Please provide any additional background information about the section that you would like to consider."
                    value={additionalBackgroundInfo}
                    onChange={(e) =>
                      setAdditionalBackgroundInfo(e.target.value)
                    }
                    variant="primary"
                    className="w-full"
                  />
                </div>

                {/* Additional Relevant Documents */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Additional Relevant Documents
                  </label>
                </div>
                <div className="col-span-9">
                  <div className="space-y-2">
                    {docFiles.map((file) => (
                      <div key={file.id} className="flex gap-2 items-center">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <FileUploader
                              handleChange={(newFile) =>
                                handleChangeDocFile(newFile, file.id)
                              }
                              name={`file-${file.id}`}
                              types={["PDF", "DOC", "DOCX"]}
                              className="flex-1"
                            />
                            <span className="text-sm text-gray-600 whitespace-nowrap">
                              {file.name
                                ? `File name: ${file.name}`
                                : "no files uploaded yet"}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveFileUploader(file.id)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                        >
                          <DeleteOutlined />
                        </button>
                      </div>
                    ))}
                    <Button
                      variant="primary"
                      title="Add Another File"
                      size="small"
                      onClick={handleAddFileUploader}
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
