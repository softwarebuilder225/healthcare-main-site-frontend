"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DeleteOutlined,
  SaveOutlined,
  LoadingOutlined,
  EditOutlined,
  SettingOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import ActionButtons from "@/components/ui/ActionButtons";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Chip from "@/components/ui/Chip";
import TextField from "@/components/ui/TextField";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  myProtocolsUpdate,
  filterProtocolSections,
  myProtocolsDetail,
  updateProtocolSection,
  deleteProtocolSection,
} from "@/app/api/my-protocols";
import { convertSingleOptions } from "@/utils";
import { ProtocolDetails, ProtocolSection } from "@/types/protocol-agent";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";

export default function ProtocolFeasibilityPage() {
  const router = useRouter();
  const params = useParams();
  const protocolId = params.protocolId as string;

  const FILTERS_STORAGE_KEY = "protocol-feasibility-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "section_type",
      label: "Section Type",
      chipLabel: "Section Types",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "notes",
      label: "Search Notes",
      chipLabel: "Notes",
      type: "text" as const,
      value: "",
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
      }
    }
    return defaultFilters;
  });

  const [protocolDetails, setProtocolDetails] =
    useState<ProtocolDetails | null>(null);
  const [notes, setNotes] = useState("");
  const [isNoteUpdating, setIsNoteUpdating] = useState(false);
  const [sections, setSections] = useState<ProtocolSection[]>([]);
  const [selectedSection, setSelectedSection] =
    useState<ProtocolSection | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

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
                `/my-protocols/${protocolId}/section/${row.id}/analysis`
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
          api={updateProtocolSection}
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
          api={updateProtocolSection}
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
      renderCell: (row: ProtocolSection) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-[#1890ff]" />,
              onClick: () => {
                router.push(`/my-protocols/${protocolId}/section/${row.id}`);
              },
              ariaLabel: "section-edit",
            },
            {
              icon: <SettingOutlined className="text-[#1890ff]" />,
              onClick: () => {
                router.push(
                  `/my-protocols/${protocolId}/section/${row.id}/workflow`
                );
              },
              ariaLabel: "workflow-edit",
            },
            {
              icon: <DeleteOutlined className="text-[#EF4444]" />,
              onClick: () => {
                setSelectedSection(row);
                setShowDeleteModal(true);
              },
              ariaLabel: "section-delete",
            },
          ]}
        />
      ),
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchProtocolSponsorTrialDetail(),
          fetchFilterValues(),
          fetchSectionDashboard(false),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchSectionDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchProtocolSponsorTrialDetail = async () => {
    try {
      const responseData = await myProtocolsDetail({
        protocol_id: protocolId,
      });
      setProtocolDetails(responseData);
      setNotes(responseData?.notes || "");
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
    }
  };

  const fetchFilterValues = async () => {
    try {
      const {
        tags = [],
        status = [],
        section_types = [],
      } = await agenticPlatformGeneralFilterValues({
        module: "sections_dashboard",
        protocol_id: parseInt(protocolId),
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(tags),
              };
            case "section_type":
              return {
                ...f,
                options: section_types,
              };
            case "status":
              return {
                ...f,
                options: status,
              };
            default:
              return f;
          }
        })
      );
      setStatusOptions(status);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchSectionDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
          tags: [],
          status: [],
          section_type: [],
          notes: "",
        }
        : {
          section_type:
            filters
              .filter((f) => f.key === "section_type")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          status:
            filters
              .filter((f) => f.key === "status")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          tags:
            filters
              .filter((f) => f.key === "tags")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          notes:
            filters.filter((f) => f.key === "notes").map((f) => f.value)[0] ||
            "",
        };

      const responseData = await filterProtocolSections({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        protocol_id: protocolId,
        ...payload,
      });

      setSections(responseData?.sections || []);
      setPagination((p) => ({
        ...p,
        total: responseData.pagination.total_items,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch my protocols");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchSectionDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSectionDashboard(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" ||
                f.type === "select" ||
                f.type === "autocomplete"
                ? []
                : "",
          }
          : f
      )
    );
  };

  const handleChangeNotes = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setNotes(e.target.value);
  };

  const handleUpdateNotes = async () => {
    setIsNoteUpdating(true);
    try {
      const responseData = await myProtocolsUpdate({
        protocol_id: protocolId,
        notes: notes,
      });
      showSuccessToast("Notes updated successfully");
    } catch (err: any) {
      showErrorToast(err.message || "Failed to update notes");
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
    deleteProtocolSection(parseInt(protocolId), selectedSection.id)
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
        showErrorToast(error?.message || "Failed to delete section.");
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
      link.download = `${protocolId}_Protocol_Template.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showSuccessToast("Protocol file downloaded successfully");
    } catch (error: any) {
      showErrorToast("Failed to download protocol file: " + error.message);
    }
  };

  const menuItems = useMemo(
    () => [
      {
        id: "add-new-section-button",
        label: "Add Section",
        buttonType: "primary" as const,
        onClick: () => router.push(`/my-protocols/${protocolId}/section/new`),
      },
      {
        id: "edit-trial-button",
        label: "Edit Trial",
        buttonType: "primary" as const,
        onClick: () => router.push(`/my-protocols/${protocolId}`),
      },
    ],
    [protocolId, protocolDetails, router]
  );

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: "Section Dashboard",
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
            !protocolDetails
              ? undefined
              : protocolDetails.trial_title
                ? `${protocolDetails.trial_id}: ${protocolDetails.trial_title}`
                : protocolDetails.trial_id
          }
        />

        {/* Trial Header Section */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          {/* Left Section - Trial Info */}
          <div className="col-span-12 md:col-span-8 lg:col-span-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                {isKitsaAdmin && protocolDetails?.trial_id && (
                  <Button
                    variant="primary"
                    title="Generate Protocol"
                    onClick={() =>
                      handleGoTrialDetail(protocolDetails.trial_id)
                    }
                  />
                )}
                {protocolDetails?.tags?.map((tag: string, index: number) => (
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
            <div className="col-span-12 md:col-span-4 lg:col-span-4 flex justify-end items-center gap-2">
              <Button
                variant="secondary"
                title="Knowledge Base"
                onClick={() => {
                  router.push(`/my-protocols/${protocolId}/knowledge_base`);
                }}
              />
              <ActionButtons
                menuItems={menuItems}
                defaultSelected="add-new-section-button"
              />
            </div>
          )}

          {/* Divider */}
          <div className="col-span-12">
            <hr className="border-gray-300 my-3" />
          </div>

          {/* Conditions Section */}
          <div className="col-span-12 lg:col-span-9">
            {protocolDetails?.conditions &&
              Array.isArray(protocolDetails?.conditions) && (
                <div className="flex items-start gap-2">
                  <div className="flex-shrink-0">
                    <h6 className="text-sm font-medium text-gray-900 whitespace-nowrap">
                      Conditions:
                    </h6>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-1">
                      {protocolDetails.conditions
                        .slice(0, 15)
                        .map((condition: string, index: number) => (
                          <Chip
                            key={index}
                            label={condition}
                            status="tag"
                            className="text-xs"
                          />
                        ))}
                      {protocolDetails.conditions.length > 15 && (
                        <span className="text-xs text-gray-500">
                          +{protocolDetails.conditions.length - 15} more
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
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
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
