"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import {
  adminGetSiteSelectionDetails,
  adminUpdateSiteSelection,
} from "@/app/api/kitsa-admin/manage/site-selections";
import { SiteSelectionTrial } from "@/types/site-agent";
import SiteSelectionForm from "@/components/ui/site-selection/SiteSelectionForm";

export default function SiteSelectionTrialPage() {
  const router = useRouter();

  const { orgId, uqId: siteSelectionId } = useParams();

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
      adminGetSiteSelectionDetails(
        parseInt(orgId as string),
        parseInt(siteSelectionId as string)
      )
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
        org_id: parseInt(orgId as string),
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
        await adminUpdateSiteSelection(payload);
        showSuccessToast("Successfully updated");
      }
      router.push(`/kitsa-admin/manage-site-selections`);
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
          { title: "Edit Trial Information" },
        ]
      : [
          { title: "Site Selection", to: "/site-selection" },
          { title: "Add New Trial" },
        ];

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Site Selection Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">Edit Site Selection.</p>
      </div>
      <div className="flex-1 min-h-0">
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
                  title={"Update"}
                  onClick={handleSave}
                  disabled={isSaving}
                  endIcon={isSaving ? <LoadingOutlined /> : null}
                />
              </div>
            </div>

            {/* Form */}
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
      </div>
    </div>
  );
}
