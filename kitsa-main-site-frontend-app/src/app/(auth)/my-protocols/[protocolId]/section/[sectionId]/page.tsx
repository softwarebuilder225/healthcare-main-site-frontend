"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import FileUploader from "@/components/ui/FileUploader";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
// import { UserOrg } from "@/types/auth";
// TODO: need to replace this API by the endpoint to list protocol members instead of org members.
// import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import {
  createProtocolSection,
  editProtocolSection,
  myProtocolsDetail,
  retrieveProtocolSection,
} from "@/app/api/my-protocols";
import { ProtocolDetails } from "@/types/protocol-agent";
import { AutocompleteOption } from "@/types/pipelines";
// import Autocomplete from "@/components/ui/Autocomplete";

// Define proper types for the scenario data

interface SectionInfo {
  id: number;
  info_content: string;
  info_type: string;
}

interface WorkflowInstance {
  stage_name: string;
  stage_type: string;
  status: string;
  member_ids: number[];
}

interface SectionDetailResponse {
  additional_background: string;
  notes?: string;
  section_type: string;
  status: string;
  section_info: SectionInfo;
  workflow_instances: WorkflowInstance[];
}

export default function SectionDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const { protocolId, sectionId } = params;

  const [loading, setLoading] = useState(false);
  // const [loadingUsers, setLoadingUsers] = useState(false);
  const [isAddMode, setIsAddMode] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  // const [members, setMembers] = useState<AutocompleteOption[]>([]);
  // const [authors, setAuthors] = useState<AutocompleteOption[]>([]);
  // const [reviewers, setReviewers] = useState<AutocompleteOption[]>([]);
  // const [approvers, setApprovers] = useState<AutocompleteOption[]>([]);
  const [sectionDetails, setSectionDetails] =
    useState<SectionDetailResponse | null>(null);

  // Mockup For Demo
  const sectionTypes: AutocompleteOption[] = [
    { value: "objectives_endpoints", label: "Objectives and Endpoints" },
    { value: "study_design", label: "Study Design" },
    { value: "eligibility_criteria", label: "Eligibility Criteria" },
    { value: "study_intervention", label: "Study Intervention" },
    { value: "schedule_activities", label: "Schedule of Activities" },
    {
      value: "statistical_considerations",
      label: "Statistical Considerations",
    },
  ];

  const [selectedSectionType, setSelectedSectionType] =
    useState<AutocompleteOption | null>(null);
  const [additionalBackgroundInfo, setAdditionalBackgroundInfo] = useState("");
  const [docFiles, setDocFiles] = useState<
    Array<{ id: number; name?: string }>
  >([{ id: Date.now() }]);
  const [protocolDetails, setProtocolDetails] =
    useState<ProtocolDetails | null>(null);

  useEffect(() => {
    fetchProtocolDetail();
    if (sectionId && sectionId !== "new") {
      setLoading(true);
      setIsAddMode(false);
      retrieveProtocolSection(
        parseInt(protocolId as string),
        parseInt(sectionId as string)
      )
        .then((response) => {
          setSectionDetails(response);
        })
        .catch((err: any) => {
          showErrorToast(err?.message || "Failed to fetch existing scenario");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setIsAddMode(true);
    }
  }, [sectionId, protocolId]);

  useEffect(() => {
    if (!sectionDetails) return;

    setAdditionalBackgroundInfo(sectionDetails.additional_background || "");
  }, [sectionDetails]);

  // useEffect(() => {
  //   const activeOrganization: UserOrg | null = localStorage.getItem(
  //     "active-org"
  //   )
  //     ? JSON.parse(localStorage.getItem("active-org") || "{}")
  //     : null;
  //   setLoadingUsers(true);
  //   getOrgUsers({
  //     page: 0,
  //     limit: 100,
  //     org_uq_id: activeOrganization ? activeOrganization.org_uq_id : undefined,
  //     kitsa_admin: true,
  //   })
  //     .then(({ data }) => {
  //       const { users = [] } = data;

  //       setMembers(
  //         users.map((user: any) => ({
  //           label: `${user.name}(${user.role})`,
  //           value: user.user_id.toString(),
  //         }))
  //       );
  //     })
  //     .finally(() => {
  //       setLoadingUsers(false);
  //     });
  // }, []);

  // useEffect(() => {
  //   if (!sectionDetails) return;

  //   setSelectedSectionType(
  //     sectionTypes.find(({ value }) => value === sectionDetails.section_type) ||
  //       null
  //   );
  //   setAdditionalBackgroundInfo(sectionDetails.additional_background);

  //   const [editStage, reviewStage, approveStage] =
  //     sectionDetails.workflow_instances;

  //   if (editStage) {
  //     setAuthors(
  //       members.filter(
  //         ({ value }) => editStage.member_ids.indexOf(parseInt(value)) > -1
  //       )
  //     );
  //   }
  //   if (reviewStage) {
  //     setReviewers(
  //       members.filter(
  //         ({ value }) => reviewStage.member_ids.indexOf(parseInt(value)) > -1
  //       )
  //     );
  //   }
  //   if (approveStage) {
  //     setApprovers(
  //       members.filter(
  //         ({ value }) => approveStage.member_ids.indexOf(parseInt(value)) > -1
  //       )
  //     );
  //   }
  // }, [members, sectionDetails]);

  const handleSave = async () => {
    const successMsg = isAddMode
      ? "Successfully created a new section."
      : "Successfully updated the section.";
    const failureMsg = isAddMode
      ? "Failed to creaet a new section."
      : "Failed to update the section.";

    try {
      setIsSaving(true);
      if (isAddMode) {
        if (!selectedSectionType) {
          showErrorToast("Please choose the section type");
          return;
        }

        await createProtocolSection({
          protocol_id: protocolId,
          section_type: selectedSectionType.value,
          additional_background: additionalBackgroundInfo,
          // workflow_assignments: {
          //   submit_member_ids: authors.map(({ value }) => parseInt(value)),
          //   review_member_ids: reviewers.map(({ value }) => parseInt(value)),
          //   approval_member_ids: approvers.map(({ value }) => parseInt(value)),
          // },
        });
      } else {
        await editProtocolSection({
          protocol_id: protocolId,
          section_id: sectionId,
          // section_type: selectedSectionType.value,
          additional_background: additionalBackgroundInfo,
          // workflow_assignments: {
          //   submit_member_ids: authors.map(({ value }) => parseInt(value)),
          //   review_member_ids: reviewers.map(({ value }) => parseInt(value)),
          //   approval_member_ids: approvers.map(({ value }) => parseInt(value)),
          // },
        });
      }
      showSuccessToast(successMsg);
    } catch (err: any) {
      showErrorToast(err?.message || failureMsg);
    } finally {
      setIsSaving(false);
      router.push(`/my-protocols/${protocolId}/section`);
    }
  };

  const fetchProtocolDetail = async () => {
    try {
      const responseData = await myProtocolsDetail({
        protocol_id: protocolId,
      });
      setProtocolDetails(responseData);
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleSectionTypeChange = (newValue: unknown) => {
    setSelectedSectionType(newValue as AutocompleteOption);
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

  const breadcrumbLinks = !isAddMode
    ? [
        { title: "My Protocols", to: "/my-protocols" },
        {
          title: `Section Dashboard (${
            protocolDetails ? protocolDetails.trial_id : protocolId
          })`,
          to: `/my-protocols/${protocolId}/section`,
        },
        { title: "Edit Section" },
      ]
    : [
        { title: "My Protocols", to: "/my-protocols" },
        {
          title: `Section Dashboard (${
            protocolDetails ? protocolDetails.trial_id : protocolId
          })`,
          to: `/my-protocols/${protocolId}/section`,
        },
        { title: "Add New Section" },
      ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-6 mb-8 border border-blue-100">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {isAddMode ? "Add New Section" : "Edit Section"}
                  </h1>
                  <p className="text-gray-600 text-base leading-relaxed">
                    {isAddMode
                      ? "Create a new protocol section with detailed information and assign team members"
                      : "Update your existing section details and maintain accurate workflow assignments"}
                  </p>
                </div>
                <div className="flex gap-3 flex-shrink-0">
                  <Button
                    title="Back"
                    variant="tertiary"
                    startIcon={<ArrowLeftOutlined />}
                    onClick={handleBack}
                    className="px-4"
                  />
                  <Button
                    variant="primary"
                    title={isAddMode ? "Save Section" : "Update Section"}
                    onClick={handleSave}
                    disabled={isSaving || !changed}
                    endIcon={
                      isSaving ? (
                        <LoadingOutlined className="animate-spin" />
                      ) : null
                    }
                    className="px-6"
                  />
                </div>
              </div>
            </div>

            {/* Remove the old header elements */}
            {/* Old code to remove:
            <div className="flex justify-between items-center mb-4">
              <Button
                variant="quaternary"
                size="small"
                title="Back"
                onClick={handleBack}
              />
              <div className="flex gap-2">
                <Button
                  variant="quaternary"
                  size="small"
                  title={isAddMode ? "Save" : "Update"}
                  onClick={handleSave}
                  disabled={isSaving}
                  endIcon={isSaving ? <LoadingOutlined /> : null}
                />
              </div>
            </div>

            <div className="flex justify-between items-center mb-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {isAddMode ? "Add New Section" : "Edit Section"}
              </h1>
            </div>
            */}

            {/* Form */}
            <div className="max-w-[83%] mx-auto">
              <div className="grid grid-cols-12 gap-6">
                {/* Section Type */}
                {isAddMode && (
                  <>
                    <div className="col-span-3">
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Section Type
                      </label>
                    </div>
                    <div className="col-span-9">
                      <Select
                        value={selectedSectionType}
                        onChange={handleSectionTypeChange}
                        options={sectionTypes}
                        placeholder="Select section type"
                        className="w-[250px]"
                        isDisabled={!isAddMode}
                        styles={{
                          control: (provided: any, state: any) => ({
                            ...provided,
                            backgroundColor: state.isDisabled
                              ? "#f5f5f5"
                              : "#ffffff",
                            borderRadius: "8px",
                            border: state.isFocused
                              ? "2px solid #3b82f6"
                              : state.isDisabled
                              ? "1px solid #e5e7eb"
                              : "1px solid #d1d5db",
                            boxShadow: state.isFocused
                              ? "0 0 0 3px rgba(59, 130, 246, 0.1)"
                              : "none",
                            minHeight: "48px",
                            transition: "all 0.2s ease-in-out",
                            cursor: state.isDisabled
                              ? "not-allowed"
                              : "pointer",
                            "&:hover": {
                              borderColor: state.isDisabled
                                ? "#e5e7eb"
                                : "#9ca3af",
                            },
                          }),
                          singleValue: (provided: any, state: any) => ({
                            ...provided,
                            color: state.isDisabled ? "#9ca3af" : "#374151",
                            fontSize: "14px",
                            fontWeight: "500",
                          }),
                          placeholder: (provided: any) => ({
                            ...provided,
                            color: "#6b7280",
                            fontSize: "14px",
                            fontWeight: "400",
                          }),
                          indicatorSeparator: () => ({
                            display: "none",
                          }),
                          dropdownIndicator: (provided: any, state: any) => ({
                            ...provided,
                            color: state.isDisabled ? "#d1d5db" : "#6b7280",
                            padding: "8px 12px",
                            transition: "all 0.2s ease-in-out",
                            "&:hover": {
                              color: state.isDisabled ? "#d1d5db" : "#374151",
                            },
                          }),
                          menu: (provided: any) => ({
                            ...provided,
                            borderRadius: "8px",
                            boxShadow:
                              "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                            border: "1px solid #e5e7eb",
                            overflow: "hidden",
                          }),
                          menuList: (provided: any) => ({
                            ...provided,
                            padding: "4px",
                            maxHeight: "200px",
                          }),
                          option: (provided: any, state: any) => ({
                            ...provided,
                            backgroundColor: state.isSelected
                              ? "#3b82f6"
                              : state.isFocused
                              ? "#f3f4f6"
                              : "transparent",
                            color: state.isSelected ? "#ffffff" : "#374151",
                            padding: "10px 12px",
                            borderRadius: "6px",
                            margin: "2px 0",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: state.isSelected ? "500" : "400",
                            transition: "all 0.15s ease-in-out",
                            "&:active": {
                              backgroundColor: state.isSelected
                                ? "#2563eb"
                                : "#e5e7eb",
                            },
                          }),
                          valueContainer: (provided: any) => ({
                            ...provided,
                            padding: "0 16px",
                          }),
                        }}
                      />
                    </div>
                  </>
                )}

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
                    value={additionalBackgroundInfo || ""}
                    onChange={(e) => {
                      setAdditionalBackgroundInfo(e.target.value);
                      setChanged(true);
                    }}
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
                      title="Add Another File"
                      size="small"
                      onClick={handleAddFileUploader}
                    />
                  </div>
                </div>

                {/** Workflow assignments */}
                {/* <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    {`Authors`}
                  </label>
                </div>
                <div className="col-span-9">
                  <Autocomplete
                    isMulti
                    options={members}
                    value={authors}
                    onChange={setAuthors}
                    loading={loadingUsers}
                  />
                </div>

                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    {`Reviewers`}
                  </label>
                </div>
                <div className="col-span-9">
                  <Autocomplete
                    isMulti
                    options={members}
                    value={reviewers}
                    onChange={setReviewers}
                    loading={loadingUsers}
                  />
                </div>

                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    {`Approvers`}
                  </label>
                </div>
                <div className="col-span-9">
                  <Autocomplete
                    isMulti
                    options={members}
                    value={approvers}
                    onChange={setApprovers}
                    loading={loadingUsers}
                  />
                </div> */}
              </div>
            </div>
          </>
        )}
      </MainCard>
    </div>
  );
}
