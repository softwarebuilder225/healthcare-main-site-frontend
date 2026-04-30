"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Chip from "@/components/ui/Chip";
import { showSuccessToast } from "@/components/ui/Toast";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { getKScribeDeliverables, KscribeDeliverableUpdate } from "@/app/api/kscribe";
import {
  getTrialDetail,
  updateTrial,
} from "@/app/api/my-trials/apb";
import type { MyTrial, DeliverableRow } from "@/types/my-trials";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";

export default function MyTrialDeliverablesPage() {
  const router = useRouter();
  const params = useParams();
  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const numericTrialId = Number(trialId);
  const numericModuleId = Number(moduleId);

  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);
  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [visibleDeliverables, setVisibleDeliverables] = useState<
    DeliverableRow[]
  >([]);

  const userData =
    typeof window !== "undefined" ? localStorage.getItem("user-data") : null;

  // ---- helpers: fetch detail, deliverables, filters ----

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const sortByDisplayOrder = (rows: DeliverableRow[]) =>
    rows.slice().sort((a, b) => {
      const ao = a.display_order ?? Number.MAX_SAFE_INTEGER;
      const bo = b.display_order ?? Number.MAX_SAFE_INTEGER;
      return ao - bo;
    });

  const fetchDeliverables = async (): Promise<DeliverableRow[]> => {
    try {
      if (!Number.isFinite(numericTrialId) || !Number.isFinite(numericModuleId)) {
        setVisibleDeliverables([]);
        return [];
      }

      const resp = await getKScribeDeliverables({
        trial_id: numericTrialId,
        module_id: numericModuleId,
      });

      const deliverables: DeliverableRow[] = (resp?.deliverables || []).map(
        (d: any) => ({
          id: d.id,
          deliverable_uq_id: String(d.id),
          name: d.deliverable_name,
          description: d.deliverable_description ?? d.description,
          stage: d.stage,
          category: d.category,
          notes: d.notes ?? null,
          tags: d.tags || [],
          status: d.status,
          created_at: d.created_at,
          updated_at: d.updated_at,
          display_order: d.sequence_order,
        })
      );

      const sorted = sortByDisplayOrder(deliverables);

      setVisibleDeliverables(sorted); // show all, no pagination

      return sorted;
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch KScribe deliverables");
      return [];
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });
      setStatusOptions(convertStatusFilterOptions(resp?.status || []));
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch status/tag options:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchTrialDetail(),
          fetchFilterOptions(),
          fetchDeliverables(),
        ]);
      } finally {
        setLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericTrialId]);

  // ---- table columns & header ----
  const columns = [
    {
      label: "Document",
      accessor: "name",
      renderCell: (row: DeliverableRow) => {
        const displayTitle = row.name;
        return (
          <Button
            variant="outline"
            size="small"
            title={displayTitle}
            onClick={() => {
              router.push(`/kscribe/${trialId}/${moduleId}/${row.id}`);
            }}
            className="whitespace-nowrap h-7 rounded-full px-3 text-xs text-foreground font-semibold shadow-none"
          />
        );
      },
      sortable: true,
    },
    {
      label: "Description",
      accessor: "description",
      hidden: true,
      renderCell: (row: DeliverableRow, value: any) => (
        <span className="text-sm text-foreground font-semibold">
          {value || (row as any).deliverable_description || row.description || ""}
        </span>
      ),
      sortable: true,
    },
    {
      label: "Regulatory Stage",
      accessor: "stage",
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-foreground font-semibold">{row.stage || ""}</span>
      ),
      sortable: true,
    },
    {
      label: "Category",
      accessor: "category",
      hidden: true,
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-foreground font-semibold">{row.category || ""}</span>
      ),
      sortable: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          key={`${row.id}-${row.status}`}
          row={row}
          api={async (payload: any) => {
            await KscribeDeliverableUpdate(numericTrialId, numericModuleId, row.id, payload);
          }}
          buildPayload={(_row: any, status: string) => ({ status })}
          availableStatus={statusOptions}
          className={"min-w-[130px]"}
          onSave={(newStatus: string) => {
            setVisibleDeliverables((prev) =>
              prev.map((d) =>
                d.id === row.id ? { ...d, status: newStatus } : d
              )
            );
          }}
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: DeliverableRow,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={async (payload: any) => {
            await KscribeDeliverableUpdate(numericTrialId, numericModuleId, row.id, payload);
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
          // Optimistically reflect saved notes in parent state too
          onSave={(newNotes: string) => {
            onEdit(newNotes);
            setVisibleDeliverables((prev) =>
              prev.map((d) => (d.id === row.id ? { ...d, notes: newNotes } : d))
            );
          }}
        />
      ),
      sortable: true,
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: DeliverableRow,
        _value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await KscribeDeliverableUpdate(numericTrialId, numericModuleId, row.id, payload);
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          value={row.tags || []}
          onSave={(newTags: string[]) => {
            console.log("Saving new tags:", newTags);
            onEdit(newTags);
            setVisibleDeliverables((prev) =>
              prev.map((d) => (d.id === row.id ? { ...d, tags: newTags } : d))
            );
            setAvailableTags((prev) => {
              const existing = new Set(prev.map((o) => o.value));
              const merged = [...prev];
              newTags.forEach((tag) => {
                if (!existing.has(tag)) merged.push({ value: tag, label: tag });
              });
              return merged;
            });
          }}
          className="min-w-[120px]"
        />
      ),
    },
  ];

  const tableButtons: any[] = [];

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: trialDetails?.trial_id || trialDetails?.trial_display_id || String(trialId),
    },
  ];

  const completedCount = visibleDeliverables.filter((d) =>
    ["complete", "completed", "done", "approved"].includes(
      String(d.status).toLowerCase()
    )
  ).length;
  const totalCount = visibleDeliverables.length;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="KScribe Design Studio"
        title={
          !trialDetails
            ? "..."
            : trialDetails.trial_title
              ? `${trialDetails.trial_id || trialDetails?.trial_display_id}: ${trialDetails.trial_title}`
              : trialDetails.trial_id || trialDetails?.trial_display_id || "..."
        }
        meta={
          trialDetails ? (
            <>
              {trialDetails.conditions &&
                Array.isArray(trialDetails.conditions) &&
                trialDetails.conditions.length > 0 && (
                  <>
                    <span className="font-medium text-foreground">Conditions:</span>
                    {trialDetails.conditions.slice(0, 5).map((condition: string, index: number) => (
                      <Chip key={index} label={condition} status="tag" className="text-xs" color="primary" />
                    ))}
                    {trialDetails.conditions.length > 5 && (
                      <span className="text-muted-foreground">
                        +{trialDetails.conditions.length - 5} more
                      </span>
                    )}
                    <span className="text-border/60 select-none">|</span>
                  </>
                )}
              {(trialDetails as any).sponsor && (
                <>
                  <span>
                    Sponsor:{" "}
                    <span className="font-medium text-foreground">
                      {(trialDetails as any).sponsor}
                    </span>
                  </span>
                  <span className="text-border/60 select-none">|</span>
                </>
              )}
              <span className="flex items-center gap-2">
                <span>
                  {completedCount}/{totalCount} sections complete
                </span>
              </span>
            </>
          ) : null
        }
      />
      <MainCard
        className="relative w-full flex-1"
        border={true}
      >
        <Table
          id="my-trial-deliverables-table"
          columns={columns}
          data={visibleDeliverables}
          loading={loading}
          filters={[]}
          buttons={tableButtons}
          onFilterChange={() => { }}
          onApplyFilters={() => { }}
          onResetFilters={() => { }}
          onRemoveFilter={() => { }}
          headerButton={{
            title: "Data Hub",
            variant: "secondary",
            size: "small",
            className: "bg-primary text-white rounded-full px-5 text-xs gap-1.5 shadow-sm hover:bg-primary/90 transition-colors",
            onClick: () => {
              router.push(`/kscribe/${trialId}/${moduleId}/dh`);
            },
          }
          }
          className="overflow-x-hidden"
        />
      </MainCard>
    </div>
  );
}
