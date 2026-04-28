"use client";
import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import {
  SaveOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Chip from "@/components/ui/Chip";
import TextField from "@/components/ui/TextField";
import { showSuccessToast } from "@/components/ui/Toast";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { convertSingleOptions } from "@/utils";
import { getKScribeDeliverables, getKScribeSections, KscribeDeliverableUpdate, KscribeSectionUpdate } from "@/app/api/kscribe";
import {
  getTrialDetail,
} from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import { DeliverableSection } from "@/types/my-trials";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";

export default function MyTrialDeliverableSectionsPage() {
  const router = useRouter();
  const params = useParams();

  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const deliverableId = params.deliverableId as string;

  const [myTrialDetails, setMyTrialDetails] = useState<MyTrial | null>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);
  /** Virtual section_uq_id flags that gate Generate / Validate actions for this deliverable. */
  const [genSections, setGenSections] = useState<{
    generateDocument: boolean;
    validator: boolean;
  }>({ generateDocument: false, validator: false });
  const [gdSectionId, setGdSectionId] = useState<number | null>(null);
  const [validatorSectionId, setValidatorSectionId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [isNoteUpdating, setIsNoteUpdating] = useState(false);
  const [sections, setSections] = useState<DeliverableSection[]>([]);

  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);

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
      renderCell: (row: DeliverableSection) => {
        const sectionPath = `/kscribe/${trialId}/${moduleId}/${deliverableId}/${row.id}/rw`;
        return (
          <Link
            href={sectionPath}
            className="inline-flex items-center justify-center whitespace-nowrap shadow-md border border-solid text-secondary-900 bg-white hover:bg-secondary-50 active:bg-secondary-100 border-gray-300 rounded-full shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)] transition-all duration-500 ease-in-out px-[10px] py-[3px] text-[0.825rem]"
          >
            {row.title}
          </Link>
        );
      },
      sortable: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: DeliverableSection) => (
        <StatusCell
          key={`${row.id}-${row.status}`}
          row={row}
          api={async (payload: any) => {
            await KscribeSectionUpdate(
              Number(trialId),
              Number(moduleId),
              row.deliverable_id,
              row.id,
              payload
            );
          }}
          buildPayload={(_row: DeliverableSection, status: string) => ({ status })}
          availableStatus={statusOptions}
          className={"min-w-[130px]"}
          onSave={(newStatus: string) => {
            setSections((prev) =>
              prev.map((s) => (s.id === row.id ? { ...s, status: newStatus } : s))
            );
          }}
        />
      ),
      sortable: true,
      width: "140px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: DeliverableSection,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={async (payload: any) => {
            await KscribeSectionUpdate(Number(trialId), Number(moduleId), row.deliverable_id, row.id, payload);
          }}
          buildPayload={(row: DeliverableSection, notes) => ({ notes })}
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
        row: DeliverableSection,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await KscribeSectionUpdate(Number(trialId), Number(moduleId), row.deliverable_id, row.id, payload);
          }}
          buildPayload={(row: DeliverableSection, tags: any) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
      width: "300px",
    },
    ...(isKitsaAdmin ? [{
      label: "Action",
      accessor: "action",
      renderCell: (row: DeliverableSection) => (
        <ActionCell
          buttons={[
            {
              icon: <Icon
                icon="bi:pencil-square"
                color="#1890ff"
                width="14"
                height="14"
              />,
              onClick: () => {
                router.push(
                  `/kscribe/${trialId}/${moduleId}/${deliverableId}/${row.id}/sc`
                );
              },
              ariaLabel: "edit-section",
              title: "Edit",
            },
          ]}
        />
      ),
      width: "120px",
    }] : []),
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
      const responseData = await getTrialDetail(Number(trialId));
      setMyTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchMyTrialsDeliverables = async () => {
    try {
      const responseData = await getKScribeDeliverables({
        trial_id: Number(trialId),
        module_id: Number(moduleId),
      });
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
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });
      setStatusOptions(resp?.status || []);
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch status options:", err);
    }
  };

  const fetchMyTrialsSectionDashboard: () => Promise<void> = async () => {
    try {
      const responseData = await getKScribeSections({
        trial_id: parseInt(trialId, 10),
        module_id: parseInt(moduleId, 10),
        deliverable_id: parseInt(deliverableId, 10),
      });

      const mappedSections: DeliverableSection[] = (responseData?.sections || [])
        .map((section: any) => ({
          id: section.id,
          deliverable_id: parseInt(deliverableId, 10),
          section_type: section.section_type,
          section_number: section.sequence_order?.toString() || "",
          title: section.section_name,
          status: section.status,
          tags: section.tags || [],
          notes: section.notes ?? null,
          created_at: "",
          updated_at: "",
        }));

      setSections(mappedSections);

      const hasGenerateDocument = responseData?.virtual?.some(
        (s: any) => s.section_uq_id === "kscribe_generate_document_orchestrator"
      ) ?? false;
      const hasValidator = responseData?.virtual?.some(
        (s: any) => s.section_uq_id === "kscribe_validator_orchestrator"
      ) ?? false;
      setGenSections({ generateDocument: hasGenerateDocument, validator: hasValidator });
      const gdSection = responseData?.virtual?.find(
        (s: any) => s.section_uq_id === "kscribe_generate_document_orchestrator"
      );
      setGdSectionId(gdSection?.id || null);
      const validatorSection = responseData?.virtual?.find(
        (s: any) => s.section_uq_id === "kscribe_validator_orchestrator"
      );
      setValidatorSectionId(validatorSection?.id || null);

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
      await KscribeDeliverableUpdate(Number(trialId), Number(moduleId), Number(deliverableId), { notes }); // save notes on deliverable
      showSuccessToast("Notes updated successfully");
      // Optionally refresh deliverable to reflect latest notes in breadcrumb/subheading
      await fetchMyTrialsDeliverables();
    } catch (err: any) {
      console.error(err?.message || "Failed to update notes");
    } finally {
      setIsNoteUpdating(false);
    }
  };


  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: (myTrialDetails?.trial_display_id || String(trialId)),
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: currentDeliverable?.deliverable_name || currentDeliverable?.name || "",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label={currentDeliverable?.deliverable_name || currentDeliverable?.name || "KScribe"}
        title={
          !myTrialDetails
            ? "..."
            : myTrialDetails.trial_title
              ? `${myTrialDetails.trial_id || myTrialDetails.trial_display_id || String(trialId)}: ${myTrialDetails.trial_title}`
              : myTrialDetails.trial_id || myTrialDetails.trial_display_id || String(trialId)
        }
      />
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

        {/* Trial Header Section */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          {/* Left Section - Trial Info */}
          <div className="col-span-12 sm:col-span-3 md:col-span-3 lg:col-span-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                {(myTrialDetails?.trial_id || myTrialDetails?.trial_display_id) && (
                  <Button
                    variant="primary"
                    title="Data Hub"
                    onClick={() =>
                      router.push(
                        `/kscribe/${trialId}/${moduleId}/${deliverableId}/dh`
                      )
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

          <div className="col-span-12 sm:col-span-9 md:col-span-9 lg:col-span-9 flex justify-end items-center gap-2">
            {isKitsaAdmin && (
              <Button
                variant="primary"
                title="Add Context"
                onClick={() => {
                  router.push(
                    `/kscribe/${trialId}/${moduleId}/${deliverableId}/dc`
                  );
                }}
              />
            )}
            {genSections.generateDocument && (
              <Button
                variant="primary"
                title="Generate Document"
                onClick={() => {
                  router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/${gdSectionId}/gd`);
                }}
              />
            )}
            {genSections.validator && (
              <Button
                variant="primary"
                title="Validate"
                onClick={() => {
                  router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/${validatorSectionId}/va`);
                }}
              />
            )}
            <Button
              variant="secondary"
              title="Knowledge Base"
              onClick={() => {

                router.push(
                  `/kscribe/${trialId}/${moduleId}/${deliverableId}/kb`
                );
              }}
            />
          </div>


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
                disabled={isNoteUpdating}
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
    </div>
  );
}
