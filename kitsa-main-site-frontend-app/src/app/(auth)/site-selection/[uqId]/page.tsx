"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DeleteOutlined, LoadingOutlined, ArrowLeftOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import FileUploader from "@/components/ui/FileUploader";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { myProtocolsDetail, myProtocolsEdit } from "@/app/api/my-protocols";

interface SponsorTrial {
  trial_id: string;
  trial_title?: string;
  protocol_version_name?: string;
  conditions: string[];
  background_scientific?: string;
  trial_rationale?: string;
  trial_constraints?: string | null | undefined;
  target_demographic?: object;
  trial_documentation: any[];
}

export default function SiteSelectionTrialPage() {
  const router = useRouter();

  const { uqId: siteSelectionId } = useParams();

  const [loading, setLoading] = useState(true);
  const [isAddMode, setIsAddMode] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [sponsorTrial, setSponsorTrial] = useState<SponsorTrial>({
    trial_id: "",
    trial_title: "",
    protocol_version_name: "",
    conditions: [],
    background_scientific: "",
    trial_rationale: "",
    trial_constraints: "",
    target_demographic: {},
    trial_documentation: [],
  });
  const [docFiles, setDocFiles] = useState<
    Array<{ id: number; name?: string }>
  >([{ id: Date.now() }]);

  useEffect(() => {
    setLoading(true);
    if (siteSelectionId && siteSelectionId !== "add") {
      setIsAddMode(false);
      myProtocolsDetail({
        protocol_id: siteSelectionId,
      })
        .then((responseData: any) => {
          setSponsorTrial({
            ...responseData,
            target_demographic: responseData?.target_demographic,
          });
        })
        .catch((err: any) => {
          showErrorToast(err?.message || "Failed to fetch existing trial");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setIsAddMode(true);
      setLoading(false);
    }
  }, [siteSelectionId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const payload = {
        protocol_id: parseInt(siteSelectionId as string),
        trial_id: sponsorTrial.trial_id,
        trial_title: sponsorTrial.trial_title,
        protocol_version_name: sponsorTrial.protocol_version_name,
        conditions: sponsorTrial.conditions,
        background_scientific: sponsorTrial.background_scientific,
        trial_rationale: sponsorTrial.trial_rationale,
        trial_constraints: sponsorTrial.trial_constraints,
        target_demographic: {},
      };

      if (isAddMode) {
        showErrorToast("Can't create protocol.");
      } else {
        await myProtocolsEdit(payload);
        showSuccessToast("Successfully updated");
      }
      router.push(`/site-selection`);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save trial");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleSponsorTrialChange =
    (field: string) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setSponsorTrial((prevTrial) => ({
          ...prevTrial,
          [field]: e.target?.value ?? e,
        }));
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
    siteSelectionId && siteSelectionId !== "add"
      ? [
        { title: "Site Selection", to: "/site-selection" },
        { title: "Edit Trial Information" },
      ]
      : [
        { title: "Site Selection", to: "/site-selection" },
        { title: "Add New Trial" },
      ];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 md:px-8 md:py-8 font-roboto">
      <div className="max-w-7xl mx-auto">
        <MainCard
          className="relative w-full p-6 md:p-8 shadow-sm bg-white rounded-lg"
          border={true}
        >
          {/* Breadcrumbs */}
          <div className="mb-6">
            <Breadcrumbs links={breadcrumbLinks} />
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Spin size="large" />
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                      {isAddMode ? "Add New Trial" : "Edit Trial Information"}
                    </h1>
                    <p className="text-gray-600">
                      {isAddMode
                        ? "Create a new clinical trial with detailed information"
                        : "Update your existing trial details"
                      }
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      title="Back"
                      variant="tertiary"
                      startIcon={<ArrowLeftOutlined />}
                      onClick={handleBack}
                    />
                    <Button
                      variant="primary"
                      title={isAddMode ? "Save Trial" : "Update Trial"}
                      onClick={handleSave}
                      disabled={isSaving}
                      endIcon={isSaving ? <LoadingOutlined /> : null}
                      className="px-6"
                    />
                  </div>
                </div>
              </div>

              {/* Form Sections */}
              <div className="max-w-[83%] mx-auto">
                <div className="grid grid-cols-12 gap-6">
                  {/* Protocol ID */}
                  <div className="col-span-3">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Trial ID <span className="text-red-500">*</span>
                    </label>
                  </div>
                  <div className="col-span-9">
                    <TextField
                      placeholder="Enter your Protocol ID here"
                      value={sponsorTrial.trial_id}
                      onChange={handleSponsorTrialChange("trial_id")}
                      disabled={!isAddMode}
                      variant="primary"
                    />
                  </div>

                  {/* Protocol Title */}
                  <div className="col-span-3">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Protocol Title
                    </label>
                  </div>
                  <div className="col-span-9">
                    <TextField
                      placeholder="Enter your Protocol Title here"
                      value={sponsorTrial.trial_title || ""}
                      onChange={handleSponsorTrialChange("trial_title")}
                      variant="primary"
                      className="w-full"
                    />
                  </div>

                  {/* Protocol Version Name */}
                  <div className="col-span-3">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Protocol Version Name
                    </label>
                  </div>
                  <div className="col-span-9">
                    <TextField
                      placeholder="Enter your Protocol Version Name here"
                      value={sponsorTrial.protocol_version_name}
                      onChange={handleSponsorTrialChange("protocol_version_name")}
                      variant="primary"
                      className="w-full"
                    />
                  </div>

                  {/* Upload Protocol */}
                  <div className="col-span-3">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Upload Protocol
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
                        title="Add New Row"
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
    </div>
  );
}
