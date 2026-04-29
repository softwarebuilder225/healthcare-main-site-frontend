"use client";
import React, { useEffect, useState } from "react";

import { EditOutlined } from "@ant-design/icons";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import ChipItems from "@/components/ui/ChipItems";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import {
  listOrgAppAccess,
  updateOrgAppAccess,
} from "@/app/api/kitsa-admin/apps/index";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { FilterField } from "@/types";
import UpdateOrgAppAccessModal from "./UpdateOrgAppAccess";
import AppDetailModal from "./AppDetailModal";
import { OrganizationInfo } from "@/types/org";
import { convertOrgFilterOptions } from "@/utils";

export default function ManageAppsListPage() {
  const pathname = usePathname();
  const FILTERS_STORAGE_KEY = "manage-apps-org-app-table-filters";
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const defaultFilters: FilterField[] = [
    // {
    //   key: "app_uq_name_id",
    //   label: "App Unique Name ID",
    //   chipLabel: "App Unique Name ID",
    //   type: "select" as const,
    //   value: "",
    //   options: [],
    // },
    {
      key: "org_id",
      label: "Organization",
      chipLabel: "Organization",
      type: "select" as const,
      value: "",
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
      label: "Notes",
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
        } catch {}
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<any[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);
  const [allApps, setAllApps] = useState<any[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // App detail modal states
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [selectedOrgName, setSelectedOrgName] = useState<string>("");
  const [isAppDetailModalOpen, setIsAppDetailModalOpen] = useState(false);

  const columns = [
    {
      label: "Org ID",
      accessor: "org_id",
      sortable: true,
      width: "100px",
    },
    {
      label: "Org Name",
      accessor: "org_name",
      sortable: true,
      width: "200px",
    },
    {
      label: "Org Type",
      accessor: "org_type",
      sortable: true,
      width: "200px",
    },
    {
      label: "Apps",
      accessor: "apps",
      sortable: true,
      renderCell: (row: any) => (
        <div className="flex flex-col">
          {row.apps && row.apps.length > 0 && (
            <div className="mt-1">
              <ChipItems
                size="small"
                items={row.apps.map((app: any) => `${app.id}: ${app.app_name}`)}
                onChipClick={(item, index) =>
                  handleAppChipClick(
                    item,
                    index,
                    row.apps,
                    row.org_name || `Organization ${row.org_id}`
                  )
                }
              />
            </div>
          )}
          {row.org_app_count === 0 && (
            <span className="text-xs text-muted-foreground mt-1">
              No apps accessible
            </span>
          )}
        </div>
      ),
    },
    {
      label: "Actions",
      accessor: "actions",
      sortable: false,
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-[#1890ff]" />,
              onClick: () => handleEditOrg(row),
              ariaLabel: "org-app-edit",
            },
          ]}
        />
      ),
      width: "100px",
    },
  ];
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

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchOrgApps(false),
          fetchAllApps(),
          fetchAllOrgs(),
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
      await fetchOrgApps(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchAllApps = async () => {
    try {
      const apiParams = {
        module: "all_app_list",
      };
      const response = await websiteGeneralFilterValues(apiParams);
      const apps = response?.apps || response?.data?.apps || [];
      setAllApps(apps);

      // Populate select options for App Unique Name ID
      const appOptions =
        apps.map((app: any) => ({
          label: `${app.app_name} (${app.app_uq_name_id})`,
          value: app.app_uq_name_id,
        })) || [];

      setFilters((prev) =>
        prev.map((f) =>
          f.key === "app_uq_name_id"
            ? {
                ...f,
                type: "select",
                options: appOptions,
              }
            : f
        )
      );
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch apps.");
    }
  };

  const fetchAllOrgs = async () => {
    try {
      // Ensure all required parameters are valid
      if (!activeOrganization?.org_uq_id) {
        throw new Error("Active organization ID is required");
      }

      const apiParams = {
        kitsa_admin: ["admin", "superadmin"].includes(activeOrganization.role),
        module: "user_management",
      };
      const response = await websiteGeneralFilterValues(apiParams);

      // Set the organizations data from the correct response path
      const orgsData: OrganizationInfo[] = response?.organizations || [];
      setAllOrgs(orgsData);

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org_id":
              return {
                ...f,
                options: convertOrgFilterOptions(orgsData, "id"),
              };
            default:
              return f;
          }
        })
      );
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch organizations.");
    }
  };

  const fetchOrgApps = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            // app_uq_name_id: undefined,
            org_id: undefined,
            tags: undefined,
            notes: undefined,
          }
        : {
            // app_uq_name_id:
            //   filters
            //     .filter((f) => f.key === "app_uq_name_id")
            //     .map((f) => f.value)[0] || undefined,
            org_id:
              filters
                .filter((f) => f.key === "org_id")
                .map((f) => f.value)[0] || undefined,
            tags:
              filters
                .filter((f) => f.key === "tags")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || undefined,
            notes:
              filters.filter((f) => f.key === "notes").map((f) => f.value)[0] ||
              undefined,
          };

      const response = await listOrgAppAccess({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      if (response?.status === "success") {
        setData(response?.data?.orgs);
        setPagination((p) => ({
          ...p,
          total: response?.data?.pagination?.total_items || 0,
        }));
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch apps");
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
    await fetchOrgApps(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchOrgApps(true);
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
                f.type === "autocomplete" ||
                f.type === "creatableautocomplete"
                  ? []
                  : "",
            }
          : f
      )
    );
  };

  const handleEditOrg = (org: any) => {
    setSelectedOrg(org);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedOrg(null);
  };

  // Handle app chip click (for individual app details)
  const handleAppChipClick = (
    item: string,
    index: number,
    apps: any[],
    orgName: string
  ) => {
    const app = apps[index];
    if (app) {
      setSelectedApp(app);
      setSelectedOrgName(orgName);
      setIsAppDetailModalOpen(true);
    }
  };

  const closeAppDetailModal = () => {
    setIsAppDetailModalOpen(false);
    setSelectedApp(null);
    setSelectedOrgName("");
  };

  const handleSaveApps = async (selectedApps: any[]) => {
    if (!selectedOrg) return;

    setIsSaving(true);
    try {
      const response = await updateOrgAppAccess({
        target_org_id: selectedOrg.org_id,
        target_apps: selectedApps.map((app) => ({
          ...app,
          app_id: app.id,
        })),
      });

      if (response?.status === "success") {
        // Refresh the data to show updated accessible apps
        await fetchOrgApps(false);
        showSuccessToast("Organization app access updated successfully");
        handleCloseModal();
      } else {
        showErrorToast(
          response?.message || "Failed to update organization app access"
        );
      }
    } catch (error) {
      console.error("Error updating organization app access:", error);
      showErrorToast("Failed to update organization app access");
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { name: "Org Management", href: "/kitsa-admin/manage-apps/org-management" },
    { name: "Apps List", href: "/kitsa-admin/manage-apps/apps-list" },
  ];

  return (
    <>
      <PageHeader label="Application Management" title="App Organization Settings" />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {tabs.map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${
                    pathname?.startsWith(tab.href)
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
        <Table
          id={"manage-apps-org-app-table"}
          columns={columns}
          data={data}
          loading={loading}
          filters={filters}
          pagination={pagination}
          searchPlaceholder="Search..."
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>

      <UpdateOrgAppAccessModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        organization={selectedOrg}
        allApps={allApps}
        onSave={handleSaveApps}
        isSaving={isSaving}
      />

      <AppDetailModal
        isOpen={isAppDetailModalOpen}
        onClose={closeAppDetailModal}
        app={selectedApp}
        organizationName={selectedOrgName}
      />
    </>
  );
}
