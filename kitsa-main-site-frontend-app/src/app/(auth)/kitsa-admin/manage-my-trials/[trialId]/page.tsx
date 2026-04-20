"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingOutlined, ArrowLeftOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { MyTrial, MyTrialsDashboardFilterValues } from "@/types/my-trials";
import Spin from "@/components/ui/Spin";
import { adminGetTrialDetail, adminEditTrial } from "@/app/api/kitsa-admin/manage/my-trials";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import MyTrialsForm from "@/components/ui/my-trials/MyTrialsForm";

export default function KitsaManagementEditMyTrialPage() {
  const router = useRouter();

  const params = useParams();
  const { trialId } = params;

  const [trialLoading, setTrialLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(true);
  const loading = trialLoading || filterLoading;
  const [filterValues, setFilterValues] = useState<MyTrialsDashboardFilterValues | null>(
    null
  );
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [myTrial, setMyTrial] = useState<MyTrial>({
    trial_id: "",
    trial_title: "",
    my_trials_version_name: "",
    conditions: [],
    trial_info: "",
    status: "",
    tags: [],
    notes: "",
    trial_documentation: [],
    trial_identifiers: [],
    official_title: "",
    interventions: [],
    phase: "",
    study_type: "",
    primary_sponsors: [],
    all_sponsors: [],
    study_duration: "",
    target_enrollment: "",
    brief_summary: "",
    detailed_description: "",
  });
  const [docFiles, setDocFiles] = useState<
    Array<{ id: number; name?: string }>
  >([{ id: Date.now() }]);

  useEffect(() => {
    agenticPlatformGeneralFilterValues({ module: "my_trials_dashboard" })
      .then((data) => {
        if (data) {
          setFilterValues(data);
        }
      })
      .catch(console.error)
      .finally(() => {
        setFilterLoading(false);
      });
  }, []);

  useEffect(() => {
    setTrialLoading(true);
    adminGetTrialDetail(parseInt(trialId as string))
      .then((responseData: any) => {
        setMyTrial({
          trial_id: responseData.trial_display_id || "",
          trial_title: responseData.trial_title || "",
          my_trials_version_name: responseData.trial_version || "",
          conditions: responseData.conditions || [],
          trial_info: "",
          status: responseData.status || "",
          tags: responseData.tags || [],
          notes: responseData.notes || "",
          trial_documentation: [],
          trial_identifiers: responseData.trial_identifiers || [],
          official_title: responseData.official_title || "",
          interventions: responseData.interventions || [],
          phase: responseData.phase || "",
          study_type: responseData.study_type || "",
          primary_sponsors: responseData.primary_sponsors || [],
          all_sponsors: responseData.all_sponsors || [],
          study_duration: responseData.study_duration || "",
          target_enrollment: responseData.target_enrollment ?? "",
          brief_summary: responseData.brief_summary || "",
          detailed_description: responseData.detailed_description || "",
        });
      })
      .catch((err: any) => {
        showErrorToast(err?.message || "Failed to fetch existing trial");
      })
      .finally(() => {
        setTrialLoading(false);
      });
  }, [trialId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const payload = {
        status: myTrial.status,
        tags: myTrial.tags,
        notes: myTrial.notes,
        trial_display_id: myTrial.trial_id,
        trial_title: myTrial.trial_title,
        conditions: myTrial.conditions,
        trial_identifiers: myTrial.trial_identifiers,
        official_title: myTrial.official_title,
        interventions: myTrial.interventions,
        phase: myTrial.phase,
        study_type: myTrial.study_type,
        primary_sponsors: myTrial.primary_sponsors,
        all_sponsors: myTrial.all_sponsors,
        study_duration: myTrial.study_duration,
        target_enrollment:
          myTrial.target_enrollment === "" ||
            myTrial.target_enrollment === undefined
            ? undefined
            : Number(myTrial.target_enrollment),
        brief_summary: myTrial.brief_summary,
        detailed_description: myTrial.detailed_description,
      };

      await adminEditTrial(parseInt(trialId as string), payload);
      showSuccessToast("The trial updated successfully.");
      setChanged(false);
      router.push(`/kitsa-admin/manage-my-trials`);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save trial");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleMyTrialChange =
    (field: string) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any) => {
        setMyTrial((prevTrial) => ({
          ...prevTrial,
          [field]: e.target?.value ?? e,
        }));
        setChanged(true);
      };

  const handleConditionsChange = (values: string[]) => {
    setMyTrial({
      ...myTrial,
      conditions: values,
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

  return (
    <div className="flex-1 min-h-0">
      {loading ? (
        <Spin size="large" />
      ) : (
        <>
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Edit My Trial
                </h1>
                <p className="text-gray-600">
                  Update your existing trial details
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
                  title={isSaving ? "Saving..." : "Save"}
                  onClick={handleSave}
                  disabled={isSaving || !changed}
                  endIcon={isSaving ? <LoadingOutlined /> : null}
                  className="px-6"
                />
              </div>
            </div>
          </div>

          {/* Form */}
          <MyTrialsForm
            trial={myTrial}
            isAddMode={false}
            isAdmin={true}
            initialFilterValues={filterValues}
            docFiles={docFiles}
            onChange={handleMyTrialChange}
            onChangeConditions={handleConditionsChange}
            onAddDocFile={handleAddFileUploader}
            onChangeDocFile={handleChangeDocFile}
            onRemoveDocFile={handleRemoveFileUploader}
          />
        </>
      )}
    </div>
  );
}
