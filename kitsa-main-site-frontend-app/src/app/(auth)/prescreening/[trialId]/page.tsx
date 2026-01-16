"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingOutlined, ArrowLeftOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { PreScreeningDetails } from "@/types/prescreenings";
import Spin from "@/components/ui/Spin";
import {
  getPrescreeningDetails,
  updatePrescreeningDetails,
} from "@/app/api/pre-screening";
import PreScreeningForm from "@/components/ui/prescreening/PreScreeningForm";

export default function PreScreeningEditPage({
  params,
}: {
  params: { trialId: number };
}) {
  const router = useRouter();

  const { trialId } = params;

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [preScreeningDetails, setPreScreeningDetails] =
    useState<PreScreeningDetails>({
      id: 0,
      org_id: 0,
      pre_screening_uq_id: "",
      trial_identifier: "",
      protocol_version_name: "",
      status: "",
      trial_title: "",
      conditions: [],
      notes: "",
      tags: [],
    });
  const [docFiles, setDocFiles] = useState<
    Array<{ id: number; name?: string }>
  >([{ id: Date.now() }]);

  useEffect(() => {
    setLoading(true);
    getPrescreeningDetails(trialId)
      .then(({ data }) => {
        setPreScreeningDetails(data);
      })
      .catch((err: any) => {
        showErrorToast(
          err?.message || "Failed to fetch my prescreening details"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [trialId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const payload = {
        prescreening_id: trialId,
        trial_identifier: preScreeningDetails.trial_identifier,
        protocol_version_name: preScreeningDetails.protocol_version_name,
        status: preScreeningDetails.status,
        tags: preScreeningDetails.tags,
        notes: preScreeningDetails.notes,
        trial_title: preScreeningDetails.trial_title,
        trial_display: preScreeningDetails.trial_display,
        conditions: preScreeningDetails.conditions,
        sponsors: preScreeningDetails.sponsors,
      };

      await updatePrescreeningDetails(payload);
      showSuccessToast("The prescreening updated successfully.");
      setChanged(false);
      router.push(`/prescreening`);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save prescreening");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handlePreScreeningChange =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any) => {
      setPreScreeningDetails((prevTrial) => ({
        ...prevTrial,
        [field]: e.target?.value ?? e,
      }));
      setChanged(true);
    };

  const handleConditionsChange = (values: string[]) => {
    setPreScreeningDetails({
      ...preScreeningDetails,
      conditions: values,
    });
    setChanged(true);
  };

  const handleSponsorsChange = (values: string[]) => {
    setPreScreeningDetails({
      ...preScreeningDetails,
      sponsors: values,
    });
    setChanged(true);
  };

  const handleChangeDocFile = (newFile: File, id: number) => {
    const updatedFiles = docFiles.map((file) =>
      file.id === id ? { ...file, name: newFile.name } : file
    );
    setDocFiles(updatedFiles);
    setChanged(true);
  };

  const handleAddFileUploader = () => {
    setDocFiles([...docFiles, { id: Date.now() }]);
  };

  const handleRemoveFileUploader = (id: number) => {
    setDocFiles(docFiles.filter((file) => file.id !== id));
    setChanged(true);
  };

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Edit Prescreening
              </h1>
              <p className="text-gray-600">
                Update your existing prescreening details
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
                title="Update Prescreening"
                onClick={handleSave}
                disabled={isSaving || !changed}
                endIcon={isSaving ? <LoadingOutlined /> : null}
                className="px-6"
              />
            </div>
          </div>
        </div>

        {/* Form */}
        <PreScreeningForm
          data={preScreeningDetails}
          isAddMode={false}
          isAdmin={false}
          docFiles={docFiles}
          onChange={handlePreScreeningChange}
          onChangeConditions={handleConditionsChange}
          onChangeSponsors={handleSponsorsChange}
          onAddDocFile={handleAddFileUploader}
          onChangeDocFile={handleChangeDocFile}
          onRemoveDocFile={handleRemoveFileUploader}
        />
      </>
    </div>
  );
}
