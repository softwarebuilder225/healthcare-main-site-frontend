"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingOutlined, ArrowLeftOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import {
  getSiteSelectionDetail,
  editSiteSelection,
} from "@/app/api/site-selection";
import { SiteSelectionTrial } from "@/types/site-agent";
import SiteSelectionForm from "@/components/ui/site-selection/SiteSelectionForm";

export default function SiteSelectionTrialPage() {
  const router = useRouter();

  const { uqId: siteSelectionId } = useParams();

  const [loading, setLoading] = useState(true);
  const [isAddMode, setIsAddMode] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [siteSelectionTrial, setSiteSelectionTrial] =
    useState<SiteSelectionTrial>({
      trial_id: "",
      trial_title: "",
      version_name: "",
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
      getSiteSelectionDetail({
        site_selection_id: parseInt(siteSelectionId as string),
      })
        .then((responseData: any) => {
          setSiteSelectionTrial({
            trial_id: responseData?.trial_id || "",
            trial_title: responseData?.trial_title || "",
            version_name: responseData?.version_name || "",
            conditions: responseData?.conditions || [],
            background_scientific: responseData?.background_scientific || "",
            trial_rationale: responseData?.trial_rationale || "",
            trial_constraints: responseData?.trial_constraints || "",
            target_demographic: responseData?.target_demographic || {},
            trial_documentation: responseData?.trial_documentation || [],
          });
        })
        .catch((err: any) => {
          showErrorToast(
            err?.message || "Failed to fetch existing site selection"
          );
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
        site_selection_id: parseInt(siteSelectionId as string),
        trial_id: siteSelectionTrial.trial_id,
        trial_title: siteSelectionTrial.trial_title,
        version_name: siteSelectionTrial.version_name,
        conditions: siteSelectionTrial.conditions,
        background_scientific: siteSelectionTrial.background_scientific,
        trial_rationale: siteSelectionTrial.trial_rationale,
        trial_constraints: siteSelectionTrial.trial_constraints || undefined,
        target_demographic: siteSelectionTrial.target_demographic || {},
      };

      if (isAddMode) {
        showErrorToast("Can't create site selection.");
      } else {
        await editSiteSelection(payload);
        showSuccessToast("Successfully updated");
      }
      router.push(`/site-selection`);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save site selection");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleSiteSelectionTrialChange =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSiteSelectionTrial((prevTrial) => ({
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
          { title: `${siteSelectionTrial.trial_id}`, to: `/site-selection/${siteSelectionId}/dashboard` },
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
                        : "Update your existing trial details"}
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
              <SiteSelectionForm
                isAddMode={isAddMode}
                isSaving={isSaving}
                siteSelection={siteSelectionTrial}
                onChange={handleSiteSelectionTrialChange}
                docFiles={docFiles}
                onAddDocFile={handleAddFileUploader}
                onChangeDocFile={handleChangeDocFile}
                onRemoveDocFile={handleRemoveFileUploader}
                onSaveChanges={handleSave}
              />
            </>
          )}
        </MainCard>
      </div>
    </div>
  );
}
