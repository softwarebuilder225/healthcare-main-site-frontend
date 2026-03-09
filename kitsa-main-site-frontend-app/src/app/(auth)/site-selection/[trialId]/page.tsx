"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import {
  getSiteSelectionDetail,
  editSiteSelection,
} from "@/app/api/site-selection";
import { SiteSelectionTrial } from "@/types/site-agent";
import SiteSelectionForm from "@/components/ui/site-selection/SiteSelectionForm";

export default function SiteSelectionEditTrialPage() {
  const router = useRouter();
  const { trialId: siteSelectionId } = useParams();

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [siteSelectionTrial, setSiteSelectionTrial] =
    useState<SiteSelectionTrial>({
      trial_id: "",
      trial_title: "",
      version_name: "",
      conditions: [],
      trial_info: "",
      trial_documentation: [],
    });
  const [docFiles, setDocFiles] = useState<Array<{ id: number; name?: string }>>(
    [{ id: Date.now() }]
  );

  useEffect(() => {
    setLoading(true);
    getSiteSelectionDetail({
      site_selection_id: parseInt(siteSelectionId as string),
    })
      .then((responseData: any) => {
        setSiteSelectionTrial({
          trial_id: responseData?.trial_id || "",
          trial_title: responseData?.trial_title || "",
          version_name: responseData?.version_name || "",
          conditions: responseData?.conditions || [],
          trial_info: responseData?.trial_info || "",
          trial_documentation: responseData?.trial_documentation || [],
        });
      })
      .catch((err: any) => {
        console.error(err?.message || "Failed to fetch site selection details");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [siteSelectionId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await editSiteSelection({
        site_selection_id: parseInt(siteSelectionId as string),
        trial_id: siteSelectionTrial.trial_id,
        trial_title: siteSelectionTrial.trial_title,
        protocol_version_name: siteSelectionTrial.version_name,
        conditions: siteSelectionTrial.conditions,
        trial_info: siteSelectionTrial.trial_info,
      });
      showSuccessToast("Trial updated successfully");
      router.back();
    } catch (err: any) {
      console.error(err?.message || "Failed to update trial");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSiteSelectionTrialChange =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSiteSelectionTrial((prev) => ({
        ...prev,
        [field]: e.target?.value ?? e,
      }));
    };

  const handleChangeDocFile = (newFile: File, id: number) => {
    setDocFiles((prev) =>
      prev.map((file) => (file.id === id ? { ...file, name: newFile.name } : file))
    );
  };

  const handleAddFileUploader = () => {
    setDocFiles((prev) => [...prev, { id: Date.now() }]);
  };

  const handleRemoveFileUploader = (id: number) => {
    setDocFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: siteSelectionTrial.trial_id || "...",
      to: `/site-selection/${siteSelectionId}/dashboard`,
    },
    { title: "Edit Trial Information" },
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
                      Edit Trial Information
                    </h1>
                    <p className="text-gray-600">
                      Update your existing trial details
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      title="Cancel"
                      variant="tertiary"
                      onClick={() => router.back()}
                    />
                    <Button
                      variant="primary"
                      title="Update Trial"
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
                isAddMode={false}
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
