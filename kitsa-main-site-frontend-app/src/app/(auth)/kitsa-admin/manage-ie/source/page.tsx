"use client";

import React, { useEffect, useState } from "react";
import { PlusOutlined, EyeOutlined, DeleteOutlined } from "@ant-design/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  adminCreateIESource,
  adminGetIESource,
  adminFilterIESource,
  adminUpdateIESource,
  adminDeleteIESource,
  adminUpdateIESourceOrgAssignments,
} from "@/app/api/kitsa-admin/ie";

import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import { AdminOrganization } from "@/types/user";
import IESourceModal from "@/components/ui/ie/IESourceModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { IESourceItem, IESourceItemDetails } from "@/types/ie";
import IESourceStatusCell from "@/components/ui/ie/IEStatus";
import CriteriaOrganizationsModal from "@/components/ui/ie/CriteriaOrganzationsModal";
import CriteriaOrganizationsUpdateModal from "@/components/ui/ie/CriteriaOrganzationsUpdateModal";

export default function ManageIESourceDashboard() {
  const pathname = usePathname();
  const FILTERS_STORAGE_KEY = "manage-ie-source-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "trial_id",
      label: "Trial",
      chipLabel: "Trial",
      type: "text" as const,
      value: "",
    },
    {
      key: "version_name",
      label: "Version",
      chipLabel: "Version",
      type: "text" as const,
      value: "",
    },
    // {
    //   key: "split_yn",
    //   label: "Split",
    //   chipLabel: "Split",
    //   type: "checkbox" as const,
    //   value: [],
    //   horizontal: true,
    //   options: [
    //     {
    //       label: "All",
    //       value: "Male",
    //     },
    //     {
    //       label: "Female",
    //       value: "Female",
    //     },
    //     {
    //       label: "Other",
    //       value: "Other",
    //     },
    //   ],
    // },
    // {
    //   key: "query_mapped_yn",
    //   label: "Query Mapped",
    //   chipLabel: "Query Mapped",
    //   type: "checkbox" as const,
    //   value: [],
    //   horizontal: true,
    //   options: [
    //     {
    //       label: "All",
    //       value: "Male",
    //     },
    //     {
    //       label: "Female",
    //       value: "Female",
    //     },
    //     {
    //       label: "Other",
    //       value: "Other",
    //     },
    //   ],
    // },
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
      label: "Notes",
      chipLabel: "Notes",
      type: "text" as const,
      value: "",
    },
  ];

  const [availableTags, setAvailableTags] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [showOrgUpdateModal, setShowOrgUpdateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [retrievingDetails, setRetrievingDetails] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [saving, setSaving] = useState(false);
  const [forceDelete, setForceDelete] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");
  const [selectedSourceItem, setSelectedSourceItem] =
    useState<IESourceItem | null>(null);
  const [selectedCriteria, setSelectedCriteria] =
    useState<IESourceItemDetails | null>(null);
  const [criteriaDetails, setCriteriaDetails] = useState<IESourceItemDetails[]>(
    []
  );
  const [showDeleteModal, setShowDeleteModal] = useState(false);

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

  const [data, setData] = useState<IESourceItem[]>([]);
  const [deletingRows, setDeletingRows] = useState<Set<string>>(new Set());

  const handleTrialClick = async (trial_id: number) => {
    const found = criteriaDetails.find((item) => item.id === trial_id);

    setShowModal(true);

    if (found) {
      setSelectedCriteria(found);
    } else {
      setRetrievingDetails(true);
      const data = await adminGetIESource(trial_id);
      setCriteriaDetails([...criteriaDetails, data]);
      setSelectedCriteria(data);
    }
    setRetrievingDetails(false);
  };

  const columns = [
    {
      label: "Trial ID",
      accessor: "trial_id",
      renderCell: (row: IESourceItem, value: string) => (
        <Link
          href={`#`}
          onClick={() => handleTrialClick(row.id)}
          className="text-primary hover:underline cursor-pointer font-normal"
        >
          {value}
        </Link>
      ),
      sortable: true,
    },
    {
      label: "Display Name",
      accessor: "trial_display_name",
      sortable: true,
    },
    {
      label: "Version Name",
      accessor: "version_name",
      sortable: true,
    },
    {
      label: "Split",
      accessor: "split_yn",
      renderCell: (row: IESourceItem, value: boolean) => (
        <IESourceStatusCell
          value={value}
          label="Split"
          link={`/kitsa-admin/manage-ie/source/${row.id}/split`}
        />
      ),
      sortable: false,
    },
    {
      label: "Criteria Query Map",
      accessor: "query_mapped_yn",
      renderCell: (row: IESourceItem, value: boolean) => (
        <IESourceStatusCell
          value={value}
          label="Map"
          link={`/kitsa-admin/manage-ie/source/${row.id}/map`}
        />
      ),
      sortable: false,
    },
    {
      label: "Interim Criteria",
      accessor: "interim_yn",
      renderCell: (row: IESourceItem, value: boolean) => (
        <IESourceStatusCell
          value={value}
          label="Interim Criteria"
          link={`/kitsa-admin/manage-ie/source/${row.id}/interim`}
        />
      ),
      sortable: false,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: IESourceItem,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={adminUpdateIESource}
          buildPayload={(row: IESourceItem, notes) => ({
            trial_id: row.id,
            notes,
          })}
        />
      ),
      sortable: true,
      width: "200px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={adminUpdateIESource}
          buildPayload={(row: IESourceItem, tags: any) => ({
            trial_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags}
        />
      ),
    },
    {
      label: "",
      accessor: "action",
      renderCell: (row: IESourceItem) => (
        <ActionCell
          buttons={[
            {
              icon: <EyeOutlined className="text-green-500" />,
              onClick: () => {
                setSelectedSourceItem(row);
                setShowOrgModal(true);
              },
              ariaLabel: "show-organizations",
              title: "Show Organizations",
            },
            {
              icon: <PlusOutlined className="text-primary" />,
              onClick: () => {
                setSelectedSourceItem(row);
                setShowOrgUpdateModal(true);
              },
              ariaLabel: "add-organization",
              title: "Add Organization",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => {
                setSelectedSourceItem(row);
                setShowDeleteModal(true);
              },
              ariaLabel: "delete-source",
              title: "Delete the IE Source",
            },
          ]}
        />
      ),
    },
  ];

  const handleSave = async (data: any) => {
    setSaving(true);
    const mode = selectedCriteria === null ? "add" : "edit";

    try {
      if (mode === "edit") {
        await adminUpdateIESource(data);
      } else {
        await adminCreateIESource(data);
      }
      showSuccessToast(
        `Successfully ${mode === "add" ? "created" : "updated"} the IE Source.`
      );
      fetchCriteria(false);
    } catch (error: any) {
      console.error(error);
      showErrorToast(
        error?.message ||
        `Failed to ${mode === "add" ? "create" : "update"} an IE Source`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleOrgAssignmentSave = async (
    trial_id: number,
    org_ids: number[],
    force_delete: boolean = false
  ) => {
    try {
      setSaving(true);
      const { data } = await adminUpdateIESourceOrgAssignments({
        trial_id,
        org_ids,
        permanently_delete: force_delete,
      });
      console.log(data);
      fetchCriteria(false);
      setShowOrgUpdateModal(false);
    } catch (error: any) {
      console.log(error?.message || "Failed to update org assignment");
    } finally {
      setSaving(false);
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchAllOrganizations(),
          fetchCriteria(false),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  useEffect(() => {
    if (showDeleteModal) {
      setForceDelete(false);
    }
  }, [showDeleteModal]);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      await fetchCriteria(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    setFilters((prev) =>
      prev.map((f) => {
        switch (f.key) {
          case "org_id":
            return {
              ...f,
              options: organizations.map((org) => ({
                label: org.name,
                value: org.org_id,
              })),
            };
          default:
            return f;
        }
      })
    );
  }, [organizations]);

  const fetchFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module: "my_prescreenings_dashboard",
        kitsa_admin: true,
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(responseData?.tags || []),
              };
            default:
              return f;
          }
        })
      );
      setAvailableTags(convertSingleOptions(responseData?.tags || []));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchAllOrganizations = async () => {
    try {
      const { organizations } = await websiteGeneralFilterValues({
        module: "all_org_list",
      });
      setOrganizations(organizations);
      return organizations;
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch organizations");
      return [];
    }
  };

  const fetchCriteria = async (isReset: boolean) => {
    try {
      setLoading(true);

      const org_id = filters.find((f) => f.key === "org_id")?.value || "";
      const trial_id = filters.find((f) => f.key === "trial_id")?.value || "";

      const payload: any = {
        status: isReset
          ? []
          : (filters.find((f) => f.key === "status")?.value || []).map(
            (v: any) => v.value
          ),
        tags: isReset
          ? []
          : (filters.find((f) => f.key === "tags")?.value || []).map(
            (v: any) => v.value
          ),
        page: pagination.page - 1,
        limit: pagination.pageSize,
      };

      if (org_id && !isReset) {
        payload.org_id = org_id;
      }
      if (trial_id && !isReset) {
        payload.trial_id = trial_id;
      }

      const {
        data = [],
        pagination: { total_items = 0 },
      } = await adminFilterIESource(payload);

      setData(data);
      setPagination((p) => ({
        ...p,
        total: total_items,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch trials");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrial = async (trialId: number) => {
    if (!selectedSourceItem) return;
    try {
      setDeletingRows((prev) => new Set(prev).add(selectedSourceItem.trial_id));
      await adminDeleteIESource({
        trial_id: trialId,
        force: forceDelete,
      });
      fetchCriteria(false);
      showSuccessToast("Deleted successfully");
      setShowDeleteModal(false);
    } catch (err: any) {
      showErrorToast(err.message);
    } finally {
      setDeletingRows((prev) => {
        const newSet = new Set(prev);
        newSet.delete(selectedSourceItem.trial_id);
        return newSet;
      });
    }
  };

  const handleFilterChange: (newFilters: FilterField[]) => void = (
    newFilters: FilterField[]
  ) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchCriteria(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        value: f.key === "status" || f.key === "tags" ? [] : null,
        options:
          f.key === "tags"
            ? availableTags
            : f.key === "org_id"
              ? organizations.map((org) => ({
                label: org.name,
                value: org.org_id,
              }))
              : [],
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }

    await fetchCriteria(true);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" || f.type === "autocomplete" ? [] : "",
          }
          : f
      )
    );
  };

  const tabs = [
    { name: "IE Source Management", href: "/kitsa-admin/manage-ie/source" },
    { name: "PreScreening Management", href: "/kitsa-admin/manage-ie/prescreenings" },
  ];

  return (
    <>
      <PageHeader
        label="Inclusion & Exclusion"
        title="IE Source Management"
        actions={
          <Button
            title="New Trial"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={() => {
              setSelectedCriteria(null);
              setShowModal(true);
            }}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
          />
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {tabs.map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${pathname?.startsWith(tab.href)
                      ? "border-b-2 border-primary font-bold text-primary"
                      : "font-semibold text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {tab.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="flex-1 min-h-0">
          <Table
            id={"my-trials-table"}
            columns={columns}
            data={data}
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
        </div>
      </MainCard>
      {selectedSourceItem && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          loading={deletingRows.has(selectedSourceItem.trial_id)}
          title="Confirmation!"
          description={
            <div className="flex flex-col gap-4">
              <p className="text-foreground text-sm">
                Are you sure you want to delete the trial{" "}
                <span className="font-semibold text-foreground">{selectedSourceItem.trial_id}</span>?
                <br />
                <span className="text-muted-foreground text-xs mt-1 block">This action cannot be undone.</span>
              </p>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="delete-all-confirm"
                  type="checkbox"
                  className="w-4 h-4 rounded border-border text-primary focus:ring-ring cursor-pointer"
                  onChange={(event) => {
                    setForceDelete(event.target.checked);
                  }}
                />
                <span className="text-sm text-foreground">Also delete all related objects.</span>
              </label>
            </div>
          }
          onConfirm={() => handleDeleteTrial(selectedSourceItem.id)}
        />
      )}
      <IESourceModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        ieSource={selectedCriteria}
        onSave={handleSave}
        loading={retrievingDetails}
        saving={saving}
        mode={selectedCriteria === null ? "add" : "edit"}
      />
      {selectedSourceItem && (
        <>
          <CriteriaOrganizationsModal
            isOpen={showOrgModal}
            onClose={() => {
              setShowOrgModal(false);
            }}
            sourceItem={selectedSourceItem}
          />
          <CriteriaOrganizationsUpdateModal
            isOpen={showOrgUpdateModal}
            onClose={() => {
              setShowOrgUpdateModal(false);
            }}
            sourceItem={selectedSourceItem}
            organizations={organizations}
            loading={saving}
            onSave={handleOrgAssignmentSave}
          />
        </>
      )}
    </>
  );
}
