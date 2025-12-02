"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DeleteOutlined,
  SaveOutlined,
  LoadingOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Chip from "@/components/ui/Chip";
import TextField from "@/components/ui/TextField";
import { showSuccessToast } from "@/components/ui/Toast";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  listMyTrialsSections,
  myTrialsDetail,
  updateMyTrialsSection,
  deleteMyTrialsSection,
  retrieveMyTrialsSection,
} from "@/app/api/my-protocols";
import { getTrialDeliverables, updateDeliverable } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import { ProtocolSection } from "@/types/protocol-agent";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";

export default function ProtocolFeasibilityPage() {
  const router = useRouter();
  const params = useParams();

  const trialId = params.trialId as string;
  const deliverableId = params.deliverableId as string;

  const [myTrialDetails, setMyTrialDetails] =
    useState<MyTrial | null>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);
  const [notes, setNotes] = useState("");
  const [isNoteUpdating, setIsNoteUpdating] = useState(false);
  const [sections, setSections] = useState<ProtocolSection[]>([]);
  const [selectedSection, setSelectedSection] =
    useState<ProtocolSection | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);
  const [knowledgeBaseId, setKnowledgeBaseId] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);

  const userData = localStorage.getItem("user-data");

  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return false;
    }
  }, [userData]);

  const columns = [
    {
      label: "Section",
      accessor: "title",
      renderCell: (row: any) => {
        const sectionName = row.scenario_name;

        return (
          <Button
            variant="tertiary"
            title={row.title}
            onClick={() => {
              localStorage.setItem(
                "protocol-feasibility-section-name",
                sectionName
              );
              router.push(
                `/my-trials/${trialId}/deliverables/${deliverableId}/section/${row.id}/analysis`
              );
            }}
            className="text-black text-[0.75rem] py-[0.25rem]"
          />
        );
      },
      sortable: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: ProtocolSection) => {
        return (
          <StatusCell availableStatus={statusOptions} row={row} readonly />
        );
      },
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: ProtocolSection,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={updateMyTrialsSection}
          buildPayload={(row: ProtocolSection, notes) => ({
            protocol_id: row.protocol_id,
            section_id: row.id,
            notes,
          })}
        />
      ),
      sortable: true,
      width: "500px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: ProtocolSection,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={updateMyTrialsSection}
          buildPayload={(row: ProtocolSection, tags: any) => ({
            protocol_id: row.protocol_id,
            section_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
      width: "300px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: ProtocolSection) => {
        const buttons = [
          {
            icon: (
              <Icon
                icon="bi:pencil-square"
                color="#1890ff"
                width="14"
                height="14"
              />
            ),
            onClick: () => {
              router.push(
                `/my-trials/${trialId}/deliverables/${deliverableId}/section/${row.id}`
              );
            },
            ariaLabel: "section-edit",
            title: "Edit Trial",
          },
          {
            icon: <TeamOutlined className="text-[#1890ff]" />,
            onClick: () => {
              router.push(
                `/my-trials/${trialId}/deliverables/${deliverableId}/section/${row.id}/workflow`
              );
            },
            ariaLabel: "workflow-edit",
            title: "Manage Workflow",
          },
        ];

        // Only show Delete button for Kitsa Admin
        if (isKitsaAdmin) {
          buttons.push({
            icon: <DeleteOutlined className="text-[#EF4444]" />,
            onClick: () => {
              setSelectedSection(row);
              setShowDeleteModal(true);
            },
            ariaLabel: "section-delete",
            title: "Delete Section",
          });
        }

        return <ActionCell buttons={buttons} />;
      },
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchMyTrialsDetail(),
          fetchMyTrialsDeliverables(),
          fetchStatusOptions(),
          fetchMyTrialsSectionDashboard(),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  const fetchMyTrialsDetail = async () => {
    try {
      const responseData = await myTrialsDetail({
        trial_id: trialId,
      });
      setMyTrialDetails(responseData);
    } catch (err: any) {
      console.error(
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
    }
  };

  const fetchMyTrialsDeliverables = async () => {
    try {
      const responseData = await getTrialDeliverables(Number(trialId));
      const deliverable =
        responseData?.deliverables.find(
          (d: any) => d.id === Number(deliverableId)
        ) || {};
      setCurrentDeliverable(deliverable);
      // Set notes from the current deliverable
      setNotes(deliverable?.notes || "");
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial deliverables");
    }
  };

  const fetchStatusOptions = async () => {
    try {
      const { status = [] } = await agenticPlatformGeneralFilterValues({
        module: "sections_dashboard",
        deliverable_id: parseInt(deliverableId),
      });
      setStatusOptions(status);
    } catch (err: any) {
      console.error("Failed to fetch status options:", err);
    }
  };

  const fetchMyTrialsSectionDashboard = async () => {
    try {
      const responseData = await listMyTrialsSections(parseInt(deliverableId));

      setSections(responseData?.content || []);

      // Extract knowledgeBaseId from virtual array
      const knowledgeBaseSection = responseData?.virtual?.find(
        (section: ProtocolSection) => section.section_type === "knowledge_base"
      );
      if (knowledgeBaseSection) {
        setKnowledgeBaseId(knowledgeBaseSection.id);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch sections");
    }
  };

  const handleChangeNotes = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setNotes(e.target.value);
  };

  const handleUpdateNotes = async () => {
    setIsNoteUpdating(true);
    try {
      await updateDeliverable(Number(deliverableId), { notes }); // save notes on deliverable
      showSuccessToast("Notes updated successfully");
      // Optionally refresh deliverable to reflect latest notes in breadcrumb/subheading
      await fetchMyTrialsDeliverables();
    } catch (err: any) {
      console.error(err?.message || "Failed to update notes");
    } finally {
      setIsNoteUpdating(false);
    }
  };

  const handleGoTrialDetail = (trialId: string) => {
    router.push(`/trial-finder/details/${trialId}`);
  };

  const handleDeleteSection = async () => {
    if (!selectedSection) return;

    setIsDeleting(true);
    deleteMyTrialsSection(parseInt(deliverableId), selectedSection.id)
      .then(
        ({
          deleted_section_id: sectionId,
          deleted_section_title: sectionTitle,
        }) => {
          setSections((prev) =>
            prev.filter((section: ProtocolSection) => section.id !== sectionId)
          );
          showSuccessToast(`Successfully deleted the ${sectionTitle} section.`);
        }
      )
      .catch((error) => {
        console.error(error?.message || "Failed to delete section.");
      })
      .finally(() => {
        setIsDeleting(false);
        setShowDeleteModal(false);
      });
  };

  const downloadProtocolFile = async () => {
    try {
      const response = await fetch("/data/Protocol_Template.docx");
      if (!response.ok) {
        throw new Error("Failed to fetch the protocol file");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${trialId}_My_Trials_Template.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showSuccessToast("Protocol file downloaded successfully");
    } catch (error: any) {
      console.error("Failed to download protocol file: " + error.message);
    }
  };

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: myTrialDetails?.trial_id ?? trialId,
      to: `/my-trials/${trialId}`,
    },
    {
      title: "Deliverables",
      to: `/my-trials/${trialId}/deliverables`,
    },
    {
      title: "Section",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !myTrialDetails
              ? undefined
              : myTrialDetails.trial_title
                ? `${myTrialDetails.trial_id}: ${myTrialDetails.trial_title}`
                : myTrialDetails.trial_id
          }
          subheading={currentDeliverable?.name || ""}
        />

        {/* Trial Header Section */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          {/* Left Section - Trial Info */}
          <div className="col-span-12 sm:col-span-4 md:col-span-5 lg:col-span-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                {isKitsaAdmin && myTrialDetails?.trial_id && (
                  <Button
                    variant="primary"
                    title="Generate"
                    onClick={() =>
                      handleGoTrialDetail(myTrialDetails.trial_id)
                    }
                  />
                )}
                {myTrialDetails?.tags?.map((tag: string, index: number) => (
                  <Chip
                    key={index}
                    label={tag}
                    status="tag"
                    className="text-xs"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Section - Actions */}
          {isKitsaAdmin && (
            <div className="col-span-12 sm:col-span-8 md:col-span-7 lg:col-span-6 flex justify-end items-center gap-2">
              <Button
                variant="primary"
                title="Add Context"
                onClick={() => {
                  router.push(
                    `/my-trials/${trialId}/deliverables/${deliverableId}/trial-contexts`
                  );
                }}
              />

              <Button
                variant="primary"
                title="Add Section"
                onClick={() => {
                  router.push(
                    `/my-trials/${trialId}/deliverables/${deliverableId}/section/new`
                  );
                }}
              />

              <Button
                variant="secondary"
                title="Knowledge Base"
                onClick={() => {
                  if (knowledgeBaseId) {
                    router.push(
                      `/my-protocols/${trialId}/knowledge_base/${knowledgeBaseId}`
                    );
                  } else {
                    console.error("Knowledge Base section not found");
                  }
                }}
                disabled={!knowledgeBaseId}
              />
            </div>
          )}

          {/* Divider */}
          <div className="col-span-12">
            <hr className="border-gray-300 my-3" />
          </div>

          {/* Conditions Section */}
          <div className="col-span-12 lg:col-span-9">
            {myTrialDetails?.conditions &&
              Array.isArray(myTrialDetails?.conditions) && (
                <div className="flex items-start gap-2">
                  <div className="flex-shrink-0">
                    <h6 className="text-sm font-medium text-gray-900 whitespace-nowrap">
                      Conditions:
                    </h6>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-1">
                      {myTrialDetails.conditions
                        .slice(0, 15)
                        .map((condition: string, index: number) => (
                          <Chip
                            key={index}
                            label={condition}
                            status="tag"
                            className="text-xs"
                          />
                        ))}
                      {myTrialDetails.conditions.length > 15 && (
                        <span className="text-xs text-gray-500">
                          +{myTrialDetails.conditions.length - 15} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
          </div>

          {/* Notes Section */}
          <div className="col-span-12 lg:col-span-3 flex justify-end">
            <div className="flex items-center gap-2 w-full max-w-[400px]">
              <div className="flex-1">
                <TextField
                  multiple
                  rows={2}
                  placeholder="Notes"
                  value={notes}
                  onChange={handleChangeNotes}
                  variant="primary"
                  className="w-full"
                />
              </div>
              <button
                onClick={handleUpdateNotes}
                disabled={!notes.trim()}
                className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="save-notes"
              >
                {isNoteUpdating ? <LoadingOutlined /> : <SaveOutlined />}
              </button>
            </div>
          </div>
        </div>

        <Table
          id={"protocol-feasibility-table"}
          columns={columns}
          data={sections}
          loading={loading}
          filters={[]}
          onFilterChange={() => { }}
          onApplyFilters={() => { }}
          onResetFilters={() => { }}
          onRemoveFilter={() => { }}
        />
      </MainCard>
      {selectedSection && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm to delete"
          description={`Are you sure to delete the ${selectedSection.title} section?`}
          loading={isDeleting}
          onConfirm={handleDeleteSection}
        />
      )}
    </div>
  );
}
