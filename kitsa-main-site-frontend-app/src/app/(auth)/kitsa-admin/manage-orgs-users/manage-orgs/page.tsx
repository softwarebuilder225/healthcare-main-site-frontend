"use client";
import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Button from "@/components/ui/Button";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import {
  EditOutlined,
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import OrganizationModal from "./AddEditOrgModal";
import { DeleteConfirmModal } from "./DeleteOrgModal";
import { FilterField } from "@/types";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import {
  getOrgs,
  addOrg,
  updateOrg,
  deleteOrg,
} from "@/app/api/kitsa-admin/org";
import { websiteGeneralFilterValues } from "@/app/api/common";
import ProfileImage from "@/components/ui/ProfileImage";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/contexts/AuthContext";
import { updateOrgProfileId, updateOrgInfo } from "@/app/api/profiles/org/info";
import { dispatchActiveOrgUpdated } from "@/utils/activeOrgEvent";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

// Defined outside the parent to keep a stable component identity.
// If defined inside, every parent re-render (e.g. setTogglingIds) creates a new
// component type reference, causing React to fully remount every row — which
// triggers ProfileImage to re-fetch all images via the proxy on each toggle click.
const OrgLogoCell: React.FC<{ row: OrganizationData }> = ({ row }) => {
  const initial = (row?.name || "").trim().charAt(0).toUpperCase() || "";
  const logoSrc =
    (row as any)?.profile_photo_medium_url ||
    (row as any)?.profile_photo_thumbnail_url ||
    (row as any)?.logo_url ||
    null;
  const [imgFailed, setImgFailed] = useState(false);

  if (logoSrc && !imgFailed) {
    return (
      <ProfileImage
        src={logoSrc}
        fallbackSrc="/images/profile.png"
        alt={initial}
        className="w-10 h-10 rounded-full object-cover border"
        onLoadError={() => setImgFailed(true)}
      />
    );
  }
  return (
    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm border">
      {initial}
    </div>
  );
};

// Inline editable Profile ID cell — also defined outside for stable component identity.
const ProfileIdCell: React.FC<{
  row: OrganizationData;
  onSaved?: (nextProfileId: string) => void;
  disabled?: boolean;
}> = ({ row, onSaved, disabled }) => {
  const initial = row.profile_id || "";
  const [edit, setEdit] = useState(false);
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValue(initial);
  }, [initial]);

  const handleSave = async () => {
    if (!row?.id) return;
    try {
      setSaving(true);
      const resp = await updateOrgProfileId({
        current_profile_id: row.profile_id,
        profile_id: value.trim(),
      });
      const newPid = resp?.data?.new_profile_id ?? value.trim();
      showSuccessToast("Profile ID updated");
      onSaved?.(newPid);
      setEdit(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update Profile ID");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="relative flex items-center"
      onClick={(e) => e.stopPropagation()}
    >
      {edit ? (
        /* Float the editor above adjacent columns so it never overlaps/clips */
        <div className="absolute left-0 top-1/2 -translate-y-1/2 z-50 flex items-center gap-1 bg-card border border-border rounded-md shadow-xl p-1.5">
          <TextField
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={disabled || saving}
            className="w-[220px]"
            autoFocus
          />
          <button
            type="button"
            onClick={() => {
              setValue(initial);
              setEdit(false);
            }}
            className="p-1 flex-shrink-0 hover:bg-muted rounded"
            disabled={saving}
            aria-label="Cancel"
            title="Cancel"
          >
            <CloseCircleOutlined style={{ fontSize: 16, color: "#1890ff" }} />
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="p-1 flex-shrink-0 hover:bg-muted rounded"
            disabled={saving || !value.trim()}
            aria-label="Save"
            title="Save"
          >
            {saving ? (
              <Spin size="small" />
            ) : (
              <SaveOutlined style={{ fontSize: 16, color: "#22c55e" }} />
            )}
          </button>
        </div>
      ) : null}

      {/* Always-visible content: overflow-hidden keeps text inside the column.
          The absolute popup above is a child of the outer `relative` div (no overflow:hidden),
          so it still escapes this clip boundary when editing. */}
      <div className={`flex items-center gap-1 overflow-hidden w-full ${edit ? "invisible" : ""}`}>
        {value?.trim() ? (
          <Link
            href={`/manage-org/${value.trim()}`}
            className="text-primary hover:underline cursor-pointer min-w-0 flex-1 truncate block"
            target="_blank"
            rel="noopener noreferrer"
            title={value.trim()}
          >
            {value.trim()}
          </Link>
        ) : (
          <span className="text-muted-foreground min-w-0 flex-1 truncate">—</span>
        )}
        <button
          type="button"
          onClick={() => setEdit(true)}
          className="p-1 flex-shrink-0"
          disabled={disabled}
          aria-label="Edit"
          title="Edit Profile ID"
        >
          <EditOutlined style={{ fontSize: 16, color: "#1890ff" }} />
        </button>
      </div>
    </div>
  );
};

export default function OrganizationManagementPage() {
  const pathname = usePathname();
  const { user, fetchUserOrgData } = useAuth();
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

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

  const FILTERS_STORAGE_KEY = "organization-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "org_type",
      label: "Organization Type",
      chipLabel: "Type",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "name",
      label: "Organization Name",
      chipLabel: "Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "website",
      label: "Website",
      chipLabel: "Website",
      type: "text" as const,
      value: "",
    },
  ];

  const getInitialFilters = () => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
      }
    }
    return defaultFilters;
  };

  // Staged filters: edited by the UI, not used for fetching until Apply.
  const [filters, setFilters] = useState<FilterField[]>(getInitialFilters);

  // Applied filters: used for querying + pagination.
  const [appliedFilters, setAppliedFilters] = useState<FilterField[]>(
    getInitialFilters
  );

  // Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] =
    useState<OrganizationData | null>(null);
  const [organizationToDelete, setOrganizationToDelete] = useState<{
    id: string | number;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleEditOrganization = (orgId: number) => {
    const organization = data.find((org) => org.id === orgId);
    if (organization) {
      setSelectedOrganization(organization);
      setIsEditModalOpen(true);
    }
  };

  const handleAddOrganization = () => {
    setIsAddModalOpen(true);
  };

  const handleSaveOrganization = async (formData: OrganizationFormData) => {
    try {
      if (!selectedOrganization?.org_uq_id) {
        await addOrg(formData);
        setIsAddModalOpen(false);
        showSuccessToast("Organization added successfully!");

        if (user?.id) {
          try {
            // Refresh the active organization data after we create organization
            await fetchUserOrgData(user.id);
            dispatchActiveOrgUpdated();
          } catch (error) {
            console.error("Failed to refresh active organization:", error);
            // Don't show error toast as the main update was successful
          }
        }

      } else {
        const updatedOrgUqId = selectedOrganization.org_uq_id;
        await updateOrg(updatedOrgUqId, formData);
        setIsEditModalOpen(false);
        showSuccessToast("Organization updated successfully!");

        // If the updated organization is the active organization, refresh active-org data
        if (activeOrganization?.org_uq_id === updatedOrgUqId && user?.id) {
          try {
            // Refresh the active organization data to get updated logo_url
            await fetchUserOrgData(user.id);
            dispatchActiveOrgUpdated();
          } catch (error) {
            console.error("Failed to refresh active organization:", error);
            // Don't show error toast as the main update was successful
          }
        }
      }
      await fetchOrganizationData(false);
    } catch (error) {
      showErrorToast("Failed to save organization. Please try again.");
    }
  };

  const handleDeleteOrganization = (
    orgId: string | number,
    orgName: string
  ) => {
    setOrganizationToDelete({ id: orgId, name: orgName });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!organizationToDelete) return;

    try {
      setIsDeleting(true);

      await deleteOrg(String(organizationToDelete.id));
      showSuccessToast("Organization deleted successfully!");

      // After successful API call, refresh the data
      await fetchOrganizationData(false);

      if (user?.id) {
        try {
          // Refresh the active organization data after we delete organization
          await fetchUserOrgData(user.id);
          dispatchActiveOrgUpdated();
        } catch (error) {
          console.error("Failed to refresh active organization:", error);
          // Don't show error toast as the main update was successful
        }
      }

    } catch (err: any) {
      showErrorToast(err?.message || "Failed to delete organization");
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      setOrganizationToDelete(null);
    }
  };

  const isDeletingDisabled = useCallback((row: OrganizationData) => {
    // Disable delete button for kitsa organization type
    if (row.org_type === "kitsa") return true;
    // Disable delete button if the user is not an admin or superadmin of the active organization
    if (
      !activeOrganization?.id ||
      !["admin", "superadmin"].includes(activeOrganization.role)
    )
      return true;
    // Disable delete button if the organization is the active one
    if (row.org_uq_id === activeOrganization.org_uq_id) return true;
    return false;
  }, [activeOrganization?.id, activeOrganization?.role, activeOrganization?.org_uq_id]);

  const [data, setData] = useState<OrganizationData[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);
  const [togglingIds, setTogglingIds] = useState<Set<number>>(new Set());

  // Helper function to determine if editing should be disabled for an org
  const isEditingDisabled = useCallback((row: OrganizationData) => {
    if (!activeOrganization?.id) return true;
    return !["admin", "superadmin"].includes(activeOrganization.role);
  }, [activeOrganization?.id, activeOrganization?.role]);

  // Updated columns to match the organization data structure
  const columns = useMemo(() => [
    {
      label: "",
      accessor: "logo_url",
      sortable: false,
      width: "58px",
      cellClassName: "py-2 px-[9px] border-b border-border",
      headerCellClassName: "py-2 px-[9px] text-left text-sm text-foreground font-bold select-none",
      renderCell: (row: OrganizationData) => <OrgLogoCell row={row} />,
    },
    {
      label: "Organization Name",
      accessor: "name",
      width: "280px",
      renderCell: (row: any) => {
        return (
          <div className="flex items-center justify-between gap-2 w-full">
            {isKitsaAdmin ? (
              <Link
                href={`/kitsa-admin/manage-orgs-users/manage-orgs/${row?.id}`}
                className="text-primary hover:underline cursor-pointer font-medium"
                target="_blank"
              >
                {row?.name}
              </Link>
            ) : (
              <span className="font-medium">{row?.name}</span>
            )}
            {row?.profile_id && (
              <Button
                variant="quaternary"
                size="small"
                title="View Profile"
                className="whitespace-nowrap shadow-md flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(`/o/${row.profile_id}`, "_blank");
                }}
              />
            )}
          </div>
        );
      },
      sortable: true,
    },
    {
      label: "Org ID",
      accessor: "id",
      sortable: true,
      width: "80px",
    },
    {
      label: "Type",
      accessor: "org_type",
      sortable: true,
      renderCell: (row: OrganizationData) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.org_type === "kitsa"
            ? "bg-orange-100 text-orange-800"
            : "bg-primary/10 text-kitsa-navy"
            }`}
        >
          {row.org_type}
        </span>
      ),
    },
    {
      label: "Profile ID",
      accessor: "profile_id",
      sortable: true,
      width: "130px",
      renderCell: (row: OrganizationData) => (
        <ProfileIdCell
          row={row}
          disabled={isEditingDisabled(row)}
          onSaved={(nextPid) => {
            // update local table data without refetch
            setData((prev) =>
              prev.map((o) =>
                o.id === row.id ? { ...o, profile_id: nextPid } : o
              )
            );
            // if active org matches, refresh active org data to keep header in sync
            if (activeOrganization?.org_uq_id === row.org_uq_id && user?.id) {
              fetchUserOrgData(user.id).catch(() => { });
              dispatchActiveOrgUpdated();
            }
          }}
        />
      ),
    },
    {
      label: "Website",
      accessor: "website",
      sortable: true,
      renderCell: (row: OrganizationData) =>
        row.website ? (
          <a
            href={
              row.website.startsWith("http")
                ? row.website
                : `https://${row.website}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-kitsa-navy underline block max-w-[120px] truncate"
            title={row.website}
          >
            {row.website}
          </a>
        ) : (
          <span className="text-muted-foreground">No website</span>
        ),
      width: "120px",
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.contact?.email ? (
          <a
            href={`mailto:${row.contact.email}`}
            className="text-primary hover:text-kitsa-navy underline block max-w-[140px] truncate"
            title={row.contact.email}
          >
            {row.contact.email}
          </a>
        ) : (
          <span className="text-muted-foreground">No email</span>
        ),
      width: "140px",
    },
    // {
    //   label: "Contact Phone",
    //   accessor: "contact_phone",
    //   sortable: false,
    //   renderCell: (row: OrganizationData) =>
    //     row.contact?.phone ? (
    //       <span>{row.contact.phone}</span>
    //     ) : (
    //       <span className="text-muted-foreground">No phone</span>
    //     ),
    // },
    {
      label: "Location",
      accessor: "address",
      sortable: false,
      renderCell: (row: OrganizationData) => {
        const { address1, address2, city, state, country, postal_code } =
          row.address || {};
        const location = [address1, address2, city, state, country, postal_code]
          .filter(Boolean)
          .join(", ");
        return location || <span className="text-muted-foreground">No location</span>;
      },
    },
    {
      label: "Public Profile",
      accessor: "is_profile_visible",
      sortable: false,
      width: "120px",
      renderCell: (row: OrganizationData) => {
        const isVisible = row.is_profile_visible !== false; // default On
        const isToggling = togglingIds.has(row.id);
        return (
          <ToggleSwitch
            checked={isVisible}
            disabled={isToggling}
            onChange={async () => {
              // Optimistic update
              setData((prev) =>
                prev.map((o) =>
                  o.id === row.id ? { ...o, is_profile_visible: !isVisible } : o
                )
              );
              setTogglingIds((prev) => new Set(prev).add(row.id));
              try {
                await updateOrgInfo({ org_id: row.id, profile_id: row.profile_id, is_profile_visible: !isVisible });
                showSuccessToast(
                  `Profile set to ${!isVisible ? "Public" : "Private"} successfully`
                );
              } catch (err: any) {
                // Revert on failure
                setData((prev) =>
                  prev.map((o) =>
                    o.id === row.id ? { ...o, is_profile_visible: isVisible } : o
                  )
                );
                showErrorToast(err?.message || "Failed to update profile visibility");
              } finally {
                setTogglingIds((prev) => {
                  const next = new Set(prev);
                  next.delete(row.id);
                  return next;
                });
              }
            }}
            className="h-5 w-9"
          />
        );
      },
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: OrganizationData) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-primary" />,
              onClick: () => handleEditOrganization(row.id),
              ariaLabel: "edit-organization",
              disabled: isEditingDisabled(row),
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteOrganization(row.org_uq_id, row.name),
              ariaLabel: "delete-organization",
              disabled: isDeletingDisabled(row),
            },
          ]}
        />
      ),
    },
  ], [isKitsaAdmin, togglingIds, isEditingDisabled, isDeletingDisabled, activeOrganization?.org_uq_id, user?.id, fetchUserOrgData]);

  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  // Use refs to track the previous values to prevent unnecessary API calls
  const isInitialLoadRef = useRef(true);

  // Only depend on applied filter *values* (not options) so selecting/typing doesn't fetch until Apply.
  const appliedFilterValueKey = useMemo(
    () =>
      JSON.stringify(
        (appliedFilters || []).map((f) => ({
          key: f.key,
          value: f.value,
        }))
      ),
    [appliedFilters]
  );

  const prevFetchRef = useRef({ page: 1, pageSize: 25, filterValueKey: "" });

  // Single useEffect to handle both initial load and pagination changes
  useEffect(() => {
    const currentPage = pagination.page;
    const currentPageSize = pagination.pageSize;
    const prevPage = prevFetchRef.current.page;
    const prevPageSize = prevFetchRef.current.pageSize;
    const prevFilterKey = prevFetchRef.current.filterValueKey;

    // Check if this is initial load or if page/pageSize actually changed
    const shouldFetch =
      isInitialLoadRef.current ||
      currentPage !== prevPage ||
      currentPageSize !== prevPageSize ||
      appliedFilterValueKey !== prevFilterKey;

    if (shouldFetch) {
      fetchOrganizationData(false);

      // Update the ref with current values
      prevFetchRef.current = {
        page: currentPage,
        pageSize: currentPageSize,
        filterValueKey: appliedFilterValueKey,
      };

      // Mark initial load as complete
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
      }
    }
  }, [pagination.page, pagination.pageSize, appliedFilterValueKey]);

  // Fetch filter options (does not trigger data fetch because filterValueKey excludes options)
  useEffect(() => {
    fetchAllOrgs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      const uniqueOrgTypes = Array.from(
        new Set((response?.organizations || []).map((org: any) => org.org_type))
      );

      const orgTypeOptions = uniqueOrgTypes.map((orgType: any) => ({
        label: orgType.charAt(0).toUpperCase() + orgType.slice(1), // Capitalize first letter
        value: orgType,
      }));

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org_type":
              return {
                ...f,
                options: orgTypeOptions,
              };
            default:
              return f;
          }
        })
      );

      // Keep applied filters' options in sync too, without changing values.
      setAppliedFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org_type":
              return {
                ...f,
                options: orgTypeOptions,
              };
            default:
              return f;
          }
        })
      );
      setAllOrgs(orgTypeOptions);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch organizations.");
    }
  };

  const fetchOrganizationData = async (
    isReset: boolean,
    filtersToUse: FilterField[] = appliedFilters
  ) => {
    setLoading(true);

    try {
      // Helper function to extract filter values properly
      const getFilterValue = (key: string, defaultValue: any = "") => {
        const filter = filtersToUse.find((f) => f.key === key);
        if (!filter) return defaultValue;

        // Handle select filters - return the selected value
        if (filter.type === "select") {
          return filter.value || defaultValue;
        }

        // Handle text filters - return string value
        return filter.value || defaultValue;
      };

      const payload = isReset
        ? {
          org_type: undefined,
          name: undefined,
          website: undefined,
        }
        : {
          org_type: getFilterValue("org_type", undefined),
          name: getFilterValue("name", undefined),
          website: getFilterValue("website", undefined),
        };

      // Remove undefined values from payload
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(
          ([_, value]) => value !== undefined && value !== ""
        )
      );

      // Ensure all required parameters are valid
      const apiParams = {
        page: Math.max(0, pagination.page - 1 || 0),
        limit: Math.max(1, pagination.pageSize || 25),
        kitsa_admin: true,
        module: "organization_management",
        ...cleanPayload,
      };

      const responseData = await getOrgs(apiParams);

      // Set the organizations data from the correct response path
      const orgsData: OrganizationData[] =
        responseData?.data?.organizations || [];
      setData(orgsData);

      // Update pagination
      setPagination((p) => ({
        ...p,
        total: responseData?.data?.pagination?.total_items || orgsData.length,
      }));
    } catch (err: any) {
      console.error("Error fetching organizations:", err);

      let errorMessage =
        err.message || "Failed to load organizations. Please try again.";
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    // Apply staged -> applied; fetching happens via the effect.
    setAppliedFilters(filters);
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const handleResetFilters = async () => {
    const resetFilters = defaultFilters.map((f) => ({
      ...f,
      options: f.key === "org_type" ? allOrgs : f.options,
    }));

    setFilters(resetFilters);
    setAppliedFilters(resetFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    // Reset to page 1 when resetting filters
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value: f.type === "select" ? "" : "",
          }
          : f
      )
    );
  };

  // Handle search changes
  const handleSearch = (searchValue: string) => {
    setSearch(searchValue);
  };

  // Define the Add buttons for the table
  const isAddButtonDisabled =
    !["admin", "superadmin"].includes(activeOrganization.role) ||
    !activeOrganization?.id;

  const tabs = [
    { name: "Organization Management", href: "/kitsa-admin/manage-orgs-users/manage-orgs" },
    { name: "Users Management", href: "/kitsa-admin/manage-orgs-users/manage-users" },
  ];

  return (
    <>
      <PageHeader
        label="Organizations & Users"
        title="Organization Management"
        actions={
          <Button
            title="New Organization"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={handleAddOrganization}
            disabled={isAddButtonDisabled}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95 disabled:opacity-50"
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
            id={"organization-management-table"}
            columns={columns}
            data={data}
            loading={loading}
            searchValue={search}
            onSearch={handleSearch}
            pagination={pagination}
            filters={filters}
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
            searchPlaceholder="Search organizations..."
          />
        </div>
      </MainCard>
      {/* Edit Modal */}
      <OrganizationModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedOrganization(null);
        }}
        organization={selectedOrganization}
        onSave={handleSaveOrganization}
      />
      {/* Add Modal */}
      <OrganizationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        organization={null}
        onSave={handleSaveOrganization}
        mode="add"
      />
      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setOrganizationToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        organizationName={organizationToDelete?.name || ""}
        loading={isDeleting}
      />
    </>
  );
}
