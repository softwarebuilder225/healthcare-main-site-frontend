"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import FileUploader from "@/components/ui/FileUploader";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import {
  myProtocolsAdd,
  myProtocolsDetail,
  myProtocolsEdit,
} from "@/app/api/my-protocols";

interface SponsorTrial {
  trial_id: string;
  trial_title: string;
  protocol_version_name: string;
  conditions: string[];
  background_scientific: string;
  trial_rationale: string;
  trial_constraints: string;
  target_demographic: object;
  trial_documentation: any[];
}

export default function ProtocolFeasibilityTrialPage() {
  const router = useRouter();

  const params = useParams();
  const protocolUqId = params?.trialId as string;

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
  const [targetDemographicData, setTargetDemographicData] = useState<object>(
    sponsorTrial.target_demographic || {}
  );

  useEffect(() => {
    setLoading(true);
    if (protocolUqId && protocolUqId !== "add") {
      setIsAddMode(false);
      myProtocolsDetail({
        protocol_uq_id: protocolUqId,
      })
        .then((responseData: any) => {
          setSponsorTrial({
            ...responseData,
            target_demographic: responseData?.target_demographic,
            // target_demographic: responseData?.target_demographic
            //   ? responseData?.target_demographic
            //       .split(",")
            //       .map((item: string, index: number) => ({
            //         id: index + 1,
            //         targetDemographic: item.trim(),
            //       }))
            //   : [],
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [protocolUqId]);

  useEffect(() => {
    setTargetDemographicData(sponsorTrial.target_demographic || []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sponsorTrial.target_demographic]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const payload = {
        // target_demographic: sponsorTrial.target_demographic
        //   .map((item) => item.targetDemographic)
        //   .join(","),
        protocol_uq_id: protocolUqId,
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
        await myProtocolsAdd(payload);
        showSuccessToast("Successfully saved");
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
    router.push(`/my-protocols`);
  };

  const handleSponsorTrialChange =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSponsorTrial((prevTrial) => ({
        ...prevTrial,
        [field]: e.target?.value ?? e,
      }));
    };

  const handleConditionsChange = (values: string[]) => {
    setSponsorTrial({
      ...sponsorTrial,
      conditions: values,
    });
  };

  const handleTargetDemographicChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    id: number
  ) => {
    // const updatedData = targetDemographicData.map((item) =>
    //   item.id === id ? { ...item, targetDemographic: e.target.value } : item
    // );
    // setTargetDemographicData(updatedData);
    // setSponsorTrial({
    //   ...sponsorTrial,
    //   target_demographic: updatedData,
    // });
  };

  const handleAddTargetDemographicForm = () => {
    // setTargetDemographicData([
    //   ...targetDemographicData,
    //   { id: Date.now(), targetDemographic: "" },
    // ]);
  };

  const handleRemoveTargetDemographicForm = (id: number) => {
    // const updatedData = targetDemographicData.filter((item) => item.id !== id);
    // setTargetDemographicData(updatedData);
    // setSponsorTrial({
    //   ...sponsorTrial,
    //   target_demographic: updatedData,
    // });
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
    protocolUqId && protocolUqId !== "add"
      ? [
          { title: "My Protocols", to: "/my-protocols" },
          {
            title: `Protocol Feasibility (${sponsorTrial.trial_id})`,
            to: `/my-protocols/protocol-feasibility/${sponsorTrial.trial_id}`,
          },
          { title: "Edit Trial" },
        ]
      : [
          { title: "My Protocols", to: "/my-protocols" },
          { title: "Add New Trial" },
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
                {isAddMode ? "Add New Trial" : "Edit Trial"}
              </h1>
            </div>

            {/* Form */}
            <div className="max-w-[83%] mx-auto">
              <div className="grid grid-cols-12 gap-6">
                {/* Trial ID */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Trial ID <span className="text-red-500">*</span>
                  </label>
                </div>
                <div className="col-span-9">
                  <TextField
                    placeholder="Enter your Trial ID here"
                    value={sponsorTrial.trial_id}
                    onChange={handleSponsorTrialChange("trial_id")}
                    disabled={!isAddMode}
                    variant="primary"
                  />
                </div>

                {/* Trial Title */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Trial Title
                  </label>
                </div>
                <div className="col-span-9">
                  <TextField
                    placeholder="Enter your Trial Title here"
                    value={sponsorTrial.trial_title}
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

                {/* Conditions */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Conditions
                  </label>
                </div>
                <div className="col-span-9">
                  <CreatableAutocomplete
                    isMulti
                    options={[]}
                    value={(sponsorTrial.conditions || []).map(
                      (condition: string) => ({
                        label: condition,
                        value: condition,
                      })
                    )}
                    onChange={(newValues) =>
                      handleConditionsChange(
                        (newValues || []).map((v: any) => v.value)
                      )
                    }
                    placeholder="Enter conditions"
                    className="w-full"
                  />
                </div>

                {/* Background Scientific Information */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Background Scientific Information
                  </label>
                </div>
                <div className="col-span-9">
                  <TextField
                    multiple
                    rows={7}
                    placeholder="Please provide any scientific background information about the drug, molecule or medical device. This will help provide context while generating Protocol Sections"
                    value={sponsorTrial.background_scientific || ""}
                    onChange={handleSponsorTrialChange("background_scientific")}
                    variant="primary"
                    className="w-full"
                  />
                </div>

                {/* Trial Rationale */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Trial Rationale
                  </label>
                </div>
                <div className="col-span-9">
                  <TextField
                    multiple
                    rows={3}
                    placeholder="Key Trial Rationale - Why are you conducting this trial?"
                    value={sponsorTrial.trial_rationale || ""}
                    onChange={handleSponsorTrialChange("trial_rationale")}
                    variant="primary"
                    className="w-full"
                  />
                </div>

                {/* Trial Constraints */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Trial Constraints
                  </label>
                </div>
                <div className="col-span-9">
                  <TextField
                    multiple
                    rows={3}
                    placeholder="Trial Constraints"
                    value={sponsorTrial.trial_constraints || ""}
                    onChange={handleSponsorTrialChange("trial_constraints")}
                    variant="primary"
                    className="w-full"
                  />
                </div>

                {/* Target Demographic */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Target Demographic
                  </label>
                  <p className="text-sm text-[#8c8c8c] italic">
                    Specify the target population based on medical
                    relevance(e.g., diagnostics, conditions), not eligibility
                    (age, race, gender).
                  </p>
                </div>
                <div className="col-span-9">
                  <div className="space-y-2">
                    {/* {targetDemographicData?.map((item) => (
                      <div key={item.id} className="flex gap-2 items-center">
                        <div className="flex-1">
                          <TextField
                            value={item.targetDemographic}
                            onChange={(e) =>
                              handleTargetDemographicChange(e, item.id)
                            }
                            placeholder="Target Demographic"
                            variant="primary"
                            className="w-full"
                          />
                        </div>
                        <button
                          onClick={() =>
                            handleRemoveTargetDemographicForm(item.id)
                          }
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                        >
                          <DeleteOutlined />
                        </button>
                      </div>
                    ))} */}
                    <Button
                      variant="primary"
                      title="Add New Row"
                      size="small"
                      onClick={handleAddTargetDemographicForm}
                    />
                  </div>
                </div>

                {/* Upload Trial Documents */}
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Upload Trial Documents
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
  );
}
