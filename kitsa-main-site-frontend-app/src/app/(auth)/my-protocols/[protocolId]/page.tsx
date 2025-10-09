"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingOutlined, ArrowLeftOutlined } from "@ant-design/icons";

import { SponsorTrial } from "@/types/protocols";
import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { myProtocolsDetail, myProtocolsEdit } from "@/app/api/my-protocols";
import ProtocolForm from "@/components/ui/protocols/ProtocolForm";

export default function ProtocolEditPage() {
  const router = useRouter();

  const params = useParams();
  const { protocolId } = params;

  const [loading, setLoading] = useState(true);
  const [isAddMode, setIsAddMode] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [targetDemographicItems, setTargetDemographicItems] = useState<
    string[]
  >([]);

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
    if (protocolId && protocolId !== "add") {
      setIsAddMode(false);
      myProtocolsDetail({
        protocol_id: protocolId,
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
  }, [protocolId]);

  useEffect(() => {
    if (!sponsorTrial.target_demographic) return;

    setTargetDemographicItems(sponsorTrial.target_demographic?.value || []);
  }, [sponsorTrial.target_demographic]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const payload = {
        protocol_id: parseInt(protocolId as string),
        trial_id: sponsorTrial.trial_id,
        trial_title: sponsorTrial.trial_title,
        protocol_version_name: sponsorTrial.protocol_version_name,
        conditions: sponsorTrial.conditions,
        background_scientific: sponsorTrial.background_scientific,
        trial_rationale: sponsorTrial.trial_rationale,
        trial_constraints: sponsorTrial.trial_constraints,
        target_demographic: { value: targetDemographicItems },
      };

      if (isAddMode) {
        showErrorToast("Can't create protocol.");
      } else {
        await myProtocolsEdit(payload);
        showSuccessToast("Successfully updated");
      }
      router.push(`/my-protocols`);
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

  const handleChangeTargetDemographicRecord = (idx: number, value: string) => {
    setTargetDemographicItems(
      targetDemographicItems.map((item, index) =>
        index === idx ? value : item
      )
    );
    setChanged(true);
  };

  const handleAddTargetDemographicRecord = () => {
    setTargetDemographicItems([...targetDemographicItems, ""]);
    setChanged(true);
  };

  const handleRemoveTargetDemographicRecord = (idx: number) => {
    setTargetDemographicItems((prevItems) =>
      prevItems.filter((_, index) => index !== idx)
    );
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

  const breadcrumbLinks =
    protocolId && protocolId !== "add"
      ? [
          { title: "My Protocols", to: "/my-protocols" },
          { title: "Edit Protocol" },
        ]
      : [
          { title: "My Protocols", to: "/my-protocols" },
          { title: "Add New Protocol" },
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
                      {isAddMode ? "Add New Protocol" : "Edit Protocol"}
                    </h1>
                    <p className="text-gray-600">
                      {isAddMode
                        ? "Create a new clinical trial protocol with detailed information"
                        : "Update your existing protocol details"}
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
                      title={isAddMode ? "Save Protocol" : "Update Protocol"}
                      onClick={handleSave}
                      disabled={isSaving || !changed}
                      endIcon={isSaving ? <LoadingOutlined /> : null}
                      className="px-6"
                    />
                  </div>
                </div>
              </div>

              {/* Form Sections */}
              <ProtocolForm
                protocol={sponsorTrial}
                isAddMode={isAddMode}
                docFiles={docFiles}
                target_demographic={targetDemographicItems}
                onAddDocFile={handleAddFileUploader}
                onAddTargetDemographicRecord={handleAddTargetDemographicRecord}
                onChangeTargetDemographicRecord={
                  handleChangeTargetDemographicRecord
                }
                onRemoveTargetDemographicRecord={
                  handleRemoveTargetDemographicRecord
                }
                onChange={handleSponsorTrialChange}
                onChangeConditions={handleConditionsChange}
                onChangeDocFile={handleChangeDocFile}
                onRemoveDocFile={handleRemoveFileUploader}
              />
            </>
          )}
        </MainCard>
      </div>
    </div>
  );
}
