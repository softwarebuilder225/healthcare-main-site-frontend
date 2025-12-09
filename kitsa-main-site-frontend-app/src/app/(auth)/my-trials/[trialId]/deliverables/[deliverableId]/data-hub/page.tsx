"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DeleteOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Spin from "@/components/ui/Spin";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Button from "@/components/ui/Button";
import Autocomplete from "@/components/ui/Autocomplete";

import { getTrialDetail, getTrialDeliverables } from "@/app/api/my-trials/apb";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { convertSingleOptions } from "@/utils";

import type { MyTrial } from "@/types/my-trials";
import type { AutocompleteOption } from "@/types/pipelines";

import UploadDocumentsModal, {
  UploadFormEntry,
} from "./UploadModal";

type DeliverableOption = { id: number; name: string };

type HubRow = {
  id: number;
  date: string;
  title: string;
  category: string;
  notes: string;
  tags: string[];
  associatedDeliverables?: Array<{ id: number; name: string; label?: string; value?: any }>;
};

export default function MyTrialDocumentHubPage() {
  const params = useParams();
  const router = useRouter();

  const trialId = params.trialId as string;

  // deliverableId may be absent or literally the string "undefined"/"null" in bad routes
  const deliverableIdParam = (params as any)?.deliverableId as string | undefined;
  const isDeliverableIdMissing =
    !deliverableIdParam ||
    deliverableIdParam.trim() === "" ||
    deliverableIdParam.trim().toLowerCase() === "undefined" ||
    deliverableIdParam.trim().toLowerCase() === "null";

  const deliverableId = isDeliverableIdMissing ? undefined : Number(deliverableIdParam);

  const numericTrialId = Number(trialId);

  const [trialDetails, setTrialDetails] =
    useState<(MyTrial & { id?: number }) | null>(null);
  const [loading, setLoading] = useState(false);

  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [activeTab, setActiveTab] = useState<"deliverable" | "all">("all");
  const [deliverableName, setDeliverableName] = useState<string>("");

  // Replace mock: start with empty and fetch from API
  const [hubRows, setHubRows] = useState<HubRow[]>([]);
  // Options for Associated Deliverables selector
  const [deliverableOptions, setDeliverableOptions] = useState<DeliverableOption[]>([]);

  const [rowToDelete, setRowToDelete] = useState<HubRow | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadModalMode, setUploadModalMode] = useState<"add" | "edit">("add");
  const [editingRow, setEditingRow] = useState<HubRow | null>(null);

  // pagination
  const [hubPagination, setHubPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setHubPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) => setHubPagination((p) => ({ ...p, pageSize })),
  });

  useEffect(() => {
    setHubPagination((p) => ({ ...p, total: hubRows.length }));
  }, [hubRows.length]);

  // Fetch deliverables and map to options; mock uploaded files for Data Hub rows
  const fetchVisibleDeliverables = async () => {
    try {
      const resp = await getTrialDeliverables(numericTrialId);
      const deliverables = resp?.deliverables || [];

      const options: DeliverableOption[] = deliverables.map((d: any) => ({
        id: Number(d.id),
        name: d.name || `Deliverable #${d.id}`,
      }));
      setDeliverableOptions(options);

      // helper: get option by id for preselection with react-select shape
      const pick = (id: number) => {
        const opt = options.find((o) => o.id === id);
        return opt ? { ...opt, label: opt.name, value: opt.id } : undefined;
      };

      // MOCK: Uploaded files data for Data Hub table (not deliverables list)
      const today = new Date();
      const fmt = (d: Date) => d.toISOString().slice(0, 10);

      const mockRows: HubRow[] = [
        {
          id: 10001,
          date: fmt(new Date(today.getTime() - 86400000 * 2)),
          title: "Informed Consent Form v2.pdf",
          category: "Consent",
          notes: "Updated version uploaded by CRA.",
          tags: ["consent", "v2"],
          // associate with Protocol (119) and Protocol Synopsis (130)
          associatedDeliverables: [pick(119), pick(130)].filter(Boolean) as any[],
        },
        {
          id: 10002,
          date: fmt(new Date(today.getTime() - 86400000 * 5)),
          title: "IB_Amendment_2025-09.docx",
          category: "IB",
          notes: "Pending review by Medical Monitor.",
          tags: ["ib", "amendment"],
          // associate with Investigator's Brochure (135)
          associatedDeliverables: [pick(135)].filter(Boolean) as any[],
        },
        {
          id: 10003,
          date: fmt(new Date(today.getTime() - 86400000 * 1)),
          title: "SAE_Report_Site03_#5487.xlsx",
          category: "Safety",
          notes: "",
          tags: ["safety", "sae"],
          // associate with Minutes Reconciliation (147)
          associatedDeliverables: [pick(147)].filter(Boolean) as any[],
        },
        {
          id: 10004,
          date: fmt(new Date(today.getTime() - 86400000 * 12)),
          title: "Protocol_Deviation_Log.csv",
          category: "Protocol",
          notes: "Imported from EDC.",
          tags: ["deviation", "protocol"],
          // associate with Protocol (119) and IND Content Readiness Map (124)
          associatedDeliverables: [pick(119), pick(124)].filter(Boolean) as any[],
        },
        {
          id: 10005,
          date: fmt(new Date(today.getTime() - 86400000 * 7)),
          title: "DSUR_2025_Summary.pdf",
          category: "Regulatory",
          notes: "Submitted to authority.",
          tags: ["regulatory", "dsur"],
          // associate with IND Annual Report (118)
          associatedDeliverables: [pick(118)].filter(Boolean) as any[],
        },
      ];

      setHubRows(mockRows);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial deliverables");
      setDeliverableOptions([]);
      // Fall back to minimal mock when API fails
      setHubRows([
        {
          id: 10006,
          date: new Date().toISOString().slice(0, 10),
          title: "Fallback_File.pdf",
          category: "General",
          notes: "",
          tags: [],
          associatedDeliverables: [],
        },
      ]);
    }
  };

  const pagedHubRows = useMemo(() => {
    const start = (hubPagination.page - 1) * hubPagination.pageSize;
    const end = start + hubPagination.pageSize;
    return hubRows.slice(start, end);
  }, [hubRows, hubPagination.page, hubPagination.pageSize]);

  // Filter rows for the dynamic deliverable tab (use full rows; no pagination slicing)
  const deliverableRows = useMemo(() => {
    if (deliverableId === undefined || Number.isNaN(deliverableId)) return [];
    // Show only uploaded files that are associated with the current deliverableId
    return hubRows.filter((row) =>
      (row.associatedDeliverables || []).some(
        (opt) => Number(opt?.value ?? opt?.id) === deliverableId
      )
    );
  }, [hubRows, deliverableId]);

  // init
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchTrialDetail(), fetchFilterOptions(), fetchVisibleDeliverables()]);
      } catch (error) {
        console.error("Error initializing data:", error);
      } finally {
        setLoading(false);
      }
    };
    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  // Set tabs and resolve deliverable name via backend when deliverableId is valid
  useEffect(() => {
    if (deliverableId !== undefined && !Number.isNaN(deliverableId)) {
      setActiveTab("deliverable");
      (async () => {
        try {
          const responseData = await getTrialDeliverables(Number(trialId));
          const deliverable =
            responseData?.deliverables?.find((d: any) => d.id === deliverableId);
          setDeliverableName(deliverable?.name || `Deliverable #${deliverableId}`);
        } catch {
          setDeliverableName(`Deliverable #${deliverableId}`);
        }
      })();
    } else {
      setActiveTab("all");
      setDeliverableName("");
    }
  }, [deliverableId, trialId]);

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch tag options:", err);
    }
  };

  const handleUploadModalSave = (entries: UploadFormEntry[]) => {
    if (uploadModalMode === "edit") {
      const entry = entries[0];
      if (!entry) return;
      // Update hubRows with edited fields (title is readonly)
      setHubRows((prev) =>
        prev.map((r) =>
          r.id === entry.id
            ? {
              ...r,
              category: entry.category,
              tags: entry.tags || [],
              notes: entry.notes || "",
            }
            : r
        )
      );
      return;
    }

    // add mode
    const today = new Date().toISOString().slice(0, 10);
    const newRows: HubRow[] = entries.map((entry) => ({
      id: Date.now() + Math.random(),
      date: today,
      title: entry.title.trim(),
      category: entry.category.trim(),
      notes: "",
      tags: [],
      associatedDeliverables: [],
    }));
    setHubRows((prev) => [...newRows, ...prev]);
  };

  const deleteHubRow = (row: HubRow) => {
    setHubRows((prev) => prev.filter((f) => f.id !== row.id));
  };

  const handleConfirmDelete = async () => {
    if (!rowToDelete) return;
    setIsDeleting(true);
    try {
      deleteHubRow(rowToDelete);
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setRowToDelete(null);
    }
  };

  const hubColumns = [
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: HubRow) => (
        <button
          type="button"
          className="text-sm text-[#1677ff] hover:underline font-medium"
          onClick={() => {
            window.open(`/my-trials/${trialId}/deliverables/${row.id}/section`, "_blank");
          }}
        >
          {row.title}
        </button>
      ),
      width: "320px",
    },
    {
      label: "Associated Deliverables",
      accessor: "associatedDeliverables",
      sortable: false,
      renderCell: (row: HubRow, value: any, onEdit: (val: any) => void) => (
        <div className="min-w-[280px]">
          <Autocomplete
            fullWidth
            isMulti
            options={deliverableOptions}
            value={row.associatedDeliverables || []}
            placeholder="Select deliverables"
            onChange={(selected: any) => {
              const next = Array.isArray(selected) ? selected : selected ? [selected] : [];
              setHubRows((prev) =>
                prev.map((r) =>
                  r.id === row.id ? { ...r, associatedDeliverables: next } : r
                )
              );
              if (onEdit) onEdit(next);
            }}
            menuPortalTarget={typeof window !== "undefined" ? document.body : null}
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
      ),
      width: "320px",
    },
    {
      label: "Category",
      accessor: "category",
      sortable: true,
      renderCell: (row: HubRow) => (
        <span className="text-sm text-gray-800">{row.category}</span>
      ),
      width: "240px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: HubRow,
        _value: any,
        onEdit: (val: string[]) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            setHubRows((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, tags: payload.tags || [] } : f
              )
            );
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          onSave={(val: string[]) => {
            setHubRows((prev) =>
              prev.map((f) => (f.id === row.id ? { ...f, tags: val } : f))
            );
            onEdit(val);
          }}
          value={row.tags || []}
        />
      ),
      width: "260px",
    },
    {
      label: "Notes",
      accessor: "notes",
      sortable: true,
      editable: true,
      renderCell: (row: HubRow, value: any) => (
        <NoteCell
          row={row}
          value={value}
          api={async (_payload: any) => {
            setHubRows((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, notes: value || "" } : f
              )
            );
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
        />
      ),
      width: "300px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: HubRow) => {
        const buttons = [
          {
            icon: <Icon icon="bi:pencil-square" color="#1890ff" width="14" height="14" />,
            onClick: () => {
              // Open edit modal with this row’s data
              setEditingRow(row);
              setUploadModalMode("edit");
              setUploadModalOpen(true);
            },
            ariaLabel: "edit-document",
            title: "Edit",
          },
          {
            icon: <DeleteOutlined className="text-[#EF4444]" />,
            onClick: () => {
              setRowToDelete(row);
              setShowDeleteModal(true);
            },
            ariaLabel: "delete-document",
            title: "Delete",
          },
        ];
        return <ActionCell buttons={buttons} />;
      },
      width: "140px",
    },
  ];

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: trialDetails?.trial_id ?? String(trialId),
      to: `/my-trials/${trialId}/deliverables`,
    },
    { title: "Data Hub" },
  ];

  // Tabs UI
  const showDeliverableTab = deliverableId !== undefined && !Number.isNaN(deliverableId);
  const tabs = showDeliverableTab
    ? [
      { key: "deliverable", label: deliverableName || "Deliverable", count: deliverableRows.length },
      { key: "all", label: "All Data", count: hubRows.length },
    ]
    : [{ key: "all", label: "All Data", count: hubRows.length }];

  const handleTabClick = (key: "deliverable" | "all") => {
    setActiveTab(key);
    if (key === "deliverable" && deliverableId !== undefined && !Number.isNaN(deliverableId)) {
      router.push(`/my-trials/${trialId}/deliverables/${deliverableId}/data-hub`);
    }
    if (key === "all") {
      router.push(`/my-trials/${trialId}/deliverables/${undefined}/data-hub`);
    }
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible" border={true}>
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !trialDetails
              ? undefined
              : trialDetails.trial_title
                ? `${trialDetails.trial_id}: ${trialDetails.trial_title}`
                : trialDetails.trial_id
          }
          subheading="Data Hub"
        />

        {/* Tabs header */}
        <div className="">
          <nav className="flex space-x-8 overflow-x-auto" aria-label="Tabs">
            {tabs.map((t) => {
              const isActive = activeTab === (t.key as "deliverable" | "all");
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleTabClick(t.key as "deliverable" | "all")}
                  className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${isActive
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-[#212121] hover:text-gray-700 hover:border-gray-300"
                    }`}
                >
                  {t.label}
                  {typeof t.count === "number" && (
                    <span
                      className={`ml-2 text-xs ${isActive ? "text-blue-500" : "text-gray-400"
                        }`}
                    >
                      ({t.count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {loading ? (
          <div className="min-h-[200px] flex items-center justify-center">
            <Spin size="medium" color="#1677ff" />
          </div>
        ) : (
          <div className="space-y-6">
            {activeTab === "all" && (
              <div className="flex justify-end">
                <Button
                  variant="secondary"
                  title="Upload File"
                  onClick={() =>
                    setUploadModalOpen(true)
                  }
                />
              </div>
            )}
            {/* Tab content */}
            <section className="border border-gray-200 rounded-lg p-4">
              {activeTab === "all" && (
                <Table
                  id="document-hub-table-all"
                  columns={hubColumns}
                  data={pagedHubRows}
                  loading={false}
                  filters={[]}
                  onFilterChange={() => { }}
                  onApplyFilters={() => { }}
                  onResetFilters={() => { }}
                  onRemoveFilter={() => { }}
                  pagination={hubPagination}
                  // Optional top-right header button slot
                  headerButton={{
                    title: "Data Hub",
                    variant: "secondary",
                    onClick: () => {
                      router.push(`/my-trials/${trialId}/deliverables/data-hub`);
                    },
                  }}
                />
              )}

              {activeTab === "deliverable" && (
                <div className="space-y-2">
                  <Table
                    id="document-hub-table-deliverable"
                    columns={hubColumns}
                    data={deliverableRows} // NOT using pagedDeliverableRows
                    loading={false}
                    filters={[]}
                    onFilterChange={() => { }}
                    onApplyFilters={() => { }}
                    onResetFilters={() => { }}
                    onRemoveFilter={() => { }}
                    pagination={{
                      ...hubPagination,
                      total: deliverableRows.length,
                    }}
                  />
                </div>
              )}
            </section>
          </div>
        )}
      </MainCard>

      <UploadDocumentsModal
        isOpen={uploadModalOpen}
        onClose={() => {
          setUploadModalOpen(false);
          setEditingRow(null);
          setUploadModalMode("add");
        }}
        onSave={handleUploadModalSave}
        mode={uploadModalMode}
        initialRow={
          editingRow
            ? {
              id: editingRow.id,
              title: editingRow.title,
              category: editingRow.category,
              tags: editingRow.tags || [],
              notes: editingRow.notes || "",
            }
            : null
        }
        tagOptions={availableTags.map((t) => String(t.value))}
      />

      {rowToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setRowToDelete(null);
            }
          }}
          onConfirm={handleConfirmDelete}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{rowToDelete.title}</b> document?
            </>
          }
          loading={isDeleting}
          confirmText="Delete"
          cancelText="Cancel"
        />
      )}
    </div>
  );
}