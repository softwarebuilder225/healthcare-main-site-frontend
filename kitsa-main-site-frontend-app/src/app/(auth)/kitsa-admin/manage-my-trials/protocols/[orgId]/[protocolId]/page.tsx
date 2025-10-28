"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { SponsorTrial } from "@/types/protocols";
import Spin from "@/components/ui/Spin";
import {
  adminProtocolsDetail,
  adminEditProtocol,
} from "@/app/api/kitsa-admin/manage/protocols";
import ProtocolForm from "@/components/ui/protocols/ProtocolForm";

export default function ProtocolFeasibilityTrialPage() {
  const router = useRouter();

  const params = useParams();
  const { orgId, protocolId } = params;

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [sponsorTrial, setSponsorTrial] = useState<SponsorTrial>({
    trial_id: "",
    trial_title: "",
    protocol_version_name: "",
    conditions: [],
    trial_info: "",
    trial_documentation: [],
  });
  const [docFiles, setDocFiles] = useState<
    Array<{ id: number; name?: string }>
  >([{ id: Date.now() }]);

  useEffect(() => {
    setLoading(true);
    adminProtocolsDetail(
      parseInt(orgId as string),
      parseInt(protocolId as string)
    )
      .then((responseData: any) => {
        setSponsorTrial({
          ...responseData,
        });
      })
      .catch((err: any) => {
        showErrorToast(err?.message || "Failed to fetch existing trial");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [protocolId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const payload = {
        org_id: parseInt(orgId as string),
        protocol_id: parseInt(protocolId as string),
        trial_id: sponsorTrial.trial_id,
        trial_title: sponsorTrial.trial_title,
        protocol_version_name: sponsorTrial.protocol_version_name,
        conditions: sponsorTrial.conditions,
        trial_info: sponsorTrial.trial_info,
      };

      await adminEditProtocol(payload);
      showSuccessToast("The protocol updated successfully.");
      router.push(`/kitsa-admin/manage-my-trials/protocols`);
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
      setChanged(true);
    };

  const handleConditionsChange = (values: string[]) => {
    setSponsorTrial({
      ...sponsorTrial,
      conditions: values,
    });
    setChanged(true);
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

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Protocol Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">Edit Protocol.</p>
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
                  disabled={isSaving || !changed}
                  endIcon={isSaving ? <LoadingOutlined /> : null}
                />
              </div>
            </div>

            {/* Page Title */}
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {"Edit Protocol"}
              </h1>
            </div>

            {/* Form */}
            <ProtocolForm
              protocol={sponsorTrial}
              isAddMode={false}
              isAdmin={true}
              docFiles={docFiles}
              onAddDocFile={handleAddFileUploader}
              onChange={handleSponsorTrialChange}
              onChangeConditions={handleConditionsChange}
              onChangeDocFile={handleChangeDocFile}
              onRemoveDocFile={handleRemoveFileUploader}
            />
          </>
        )}
      </div>
    </div>
  );
}
