"use client";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import countryList from "react-select-country-list";
import { formatDate } from "date-fns";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import { DownloadOutlined } from "@ant-design/icons";
import TagCell from "@/components/ui/table/cell/TagCell";
import InlineTagsCell from "@/components/ui/table/cell/InlineTagsCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import OrgMultiSelect from "@/components/ui/OrgMultiSelect";
import UserMultiSelect from "@/components/ui/UserMultiSelect";

import { DeleteSiteModal } from "./DeleteSiteModal";
import { RenameSiteModal } from "./RenameSiteModal";
import { UpdateCoordsModal } from "./UpdateCoordsModal";
import { UpdateLocationModal } from "./UpdateLocationModal";
import { MergeSitesModal } from "./MergeSitesModal";
import { AddSitesToOrgModal } from "./AddSitesToOrgModal";
import { AddBulkTagsModal } from "./AddBulkTagsModal";
import { RemoveBulkTagsModal } from "./RemoveBulkTagsModal";
import { AddBulkSiteGroupsModal } from "./AddBulkSiteGroupsModal";
import { RemoveBulkSiteGroupsModal } from "./RemoveBulkSiteGroupsModal";
import { AddBulkAffiliatedGroupsModal } from "./AddBulkAffiliatedGroupsModal";
import { RemoveBulkAffiliatedGroupsModal } from "./RemoveBulkAffiliatedGroupsModal";
import { RemoveSitesFromOrgModal } from "./RemoveSitesFromOrgModal";
import { AddBulkTeamMembersModal } from "./AddBulkTeamMembersModal";
import { RemoveBulkTeamMembersModal } from "./RemoveBulkTeamMembersModal";
import CreateSiteModal from "../../claim-request-site/register-site/NewRegisterSiteModal";

import {
  siteCurationDashboard,
  downloadSiteCurationExcel,
  submitSitesForCoordinatesUpdate,
  submitSitesForDeletion,
  submitSitesForLocationUpdate,
  submitSitesForRename,
  submitSitesForMerge,
  updateSiteBadges,
  updateOrgSiteAssociation,
  updateSiteTagsNotes,
  updateSiteTags,
  updateTeamMembers,
  bulkAddOrgToSites,
  bulkRemoveOrgFromSites,
  bulkAddTags,
  bulkRemoveTags,
  bulkAddTeamMembers,
  bulkRemoveTeamMembers,
  bulkAddSiteTags,
  bulkRemoveSiteTags,
  bulkAddAffiliatedGroups,
  bulkRemoveAffiliatedGroups,
  updateAffiliatedGroups,
} from "@/app/api/kitsa-admin/site-curation/index";
import { createSite } from "@/app/api/kitsa-admin/claim-request-site/register-site";
import { CreateSiteForm } from "@/types/managed_sites/site_register";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import { websiteGeneralFilterValues } from "@/app/api/common";

import { OrganizationInfo } from "@/types/org";
import {
  convertOrgFilterOptions,
  convertSingleOptions,
  convertUserFilterOptions,
} from "@/utils";

const verifiedStatus = [
  {
    label: "Verified",
    value: "verified",
  },
  {
    label: "Unverified",
    value: "unverified",
  },
];

const ExpandedRow = ({
  row,
  allOrgs,
  kitsaUsers,
  handleAfterUpdateOrgSiteAssociation,
  handleAfterUpdateEHRStatus,
  handleAfterUpdateVerifiedStatus,
  handleAfterUpdateNotes,
  handleAfterUpdateTeamMembers,
  handleAfterSaveAffiliatedGroups,
  availableAffiliatedGroups,
  onMergeAffiliatedGroupOption,
}: {
  row: any;
  allOrgs: OrganizationInfo[];
  kitsaUsers: any[];
  handleAfterUpdateOrgSiteAssociation: (siteId: number, orgs: any[]) => void;
  handleAfterUpdateEHRStatus: (updatedStatus: string, siteId: number) => void;
  handleAfterUpdateVerifiedStatus: (
    updatedStatus: string,
    siteId: number
  ) => void;
  handleAfterUpdateNotes: (updatedNotes: string, siteId: number) => void;
  handleAfterUpdateTeamMembers: (users: any[], siteId: number) => void;
  handleAfterSaveAffiliatedGroups: (updatedGroups: string[], siteId: number) => void;
  availableAffiliatedGroups: string[];
  onMergeAffiliatedGroupOption: (tag: string) => void;
}) => {
  const updatedRow = {
    ...row,
    is_ehr_connected: row?.is_ehr_connected ? "yes" : "no",
    is_verified: row?.is_verified ? "verified" : "unverified",
  };

  const labelClass =
    "text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";
  const valueClass =
    "text-[13px] leading-snug truncate text-foreground font-medium";
  const notSetClass =
    "text-[13px] leading-snug truncate text-muted-foreground/60 italic font-normal";

  return (
    <div className="border-t border-border/70 bg-card px-5 py-4 [&_[data-edit-trigger]]:opacity-0 [&_[data-edit-trigger]]:transition-opacity [&:hover_[data-edit-trigger]]:opacity-100">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
          Site Detail
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-3 lg:grid-cols-6">
        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>Site ID</span>
          {updatedRow.site_id != null && updatedRow.site_id !== "" ? (
            <div className={valueClass}>{updatedRow.site_id}</div>
          ) : (
            <div className={notSetClass}>Not set</div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>Profile ID</span>
          {updatedRow.profile_id ? (
            <div className={valueClass}>
              <span className="font-mono text-[12px]">
                {updatedRow.profile_id}
              </span>
            </div>
          ) : (
            <div className={notSetClass}>Not set</div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>Team Members</span>
          <UserMultiSelect
            row={row}
            api={updateTeamMembers}
            buildPayload={(row: any, userIds: number[]) => ({
              kitsa_id: row.kitsa_id,
              role: "CURATION_TEAM_MEMBER",
              user_ids: userIds,
            })}
            users={kitsaUsers}
            value={(row.team_members || []).map((u: any) => ({
              label: u?.user_name || u?.user_email,
              value: u?.user_id,
            }))}
            onSave={(users: any[]) => {
              handleAfterUpdateTeamMembers(users, row.site_id);
            }}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>Organization</span>
          <OrgMultiSelect
            row={row}
            api={updateOrgSiteAssociation}
            buildPayload={(row: any, orgIds: number[]) => ({
              site_id: row.site_id,
              org_ids: orgIds,
            })}
            allOrgs={allOrgs}
            value={row.organizations.map((item: any) => ({
              label: item.org_name,
              value: item.org_id,
            }))}
            maxVisible={10}
            className="min-w-[200px]"
            onSave={(orgs: any[]) => {
              handleAfterUpdateOrgSiteAssociation(row.site_id, orgs);
            }}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>Affiliated Groups</span>
          <TagCell
            row={row}
            api={updateAffiliatedGroups}
            buildPayload={(row: any, groups: string[]) => ({
              kitsa_id: row.kitsa_id,
              affiliated_groups: groups,
            })}
            tagOptions={availableAffiliatedGroups}
            onSave={(updatedGroups: string[]) => {
              handleAfterSaveAffiliatedGroups(updatedGroups, row.site_id);
              updatedGroups.forEach((g) => onMergeAffiliatedGroupOption(g));
            }}
            value={row.affiliated_groups || []}
            editTooltip="Edit Affiliated Groups"
            saveTooltip="Save Affiliated Groups"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>Verified Status</span>
          <StatusCell
            row={updatedRow}
            api={updateSiteBadges}
            buildPayload={(row, status) => ({
              profile_id: row.profile_id,
              is_verified: status === "verified" ? true : false,
            })}
            availableStatus={verifiedStatus}
            valueKey="is_verified"
            className="min-w-[120px]"
            onSave={(updatedStatus: string) => {
              handleAfterUpdateVerifiedStatus(
                updatedStatus,
                updatedRow.site_id
              );
            }}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>EHR Connected</span>
          <StatusCell
            row={updatedRow}
            api={updateSiteBadges}
            buildPayload={(row, status) => ({
              profile_id: row.profile_id,
              is_ehr_connected: status === "yes" ? true : false,
            })}
            availableStatus={[
              { label: "Yes", value: "yes" },
              { label: "No", value: "no" },
            ]}
            valueKey="is_ehr_connected"
            className="min-w-[120px]"
            onSave={(updatedStatus: string) => {
              handleAfterUpdateEHRStatus(updatedStatus, updatedRow.site_id);
            }}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span className={labelClass}>Notes</span>
          <NoteCell
            row={updatedRow}
            value={updatedRow.notes}
            api={updateSiteTagsNotes}
            buildPayload={(row, notes) => ({
              kitsa_id: row.kitsa_id,
              notes: notes,
            })}
            onSave={(updatedNotes: string) => {
              handleAfterUpdateNotes(updatedNotes, updatedRow.site_id);
            }}
          />
        </div>
      </div>
    </div>
  );
};

export interface MainTabHandle {
  openCreateSite: () => void;
}

const MainTab = forwardRef<MainTabHandle>(function MainTab(_props, ref) {
  const FILTERS_STORAGE_KEY = "site-curation-main-table-filters";

  const countryOptions = useMemo(() => countryList().getData(), []);

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const defaultFilters: FilterField[] = [
    {
      key: "site_name",
      label: "Site Name",
      chipLabel: "Site Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "profile_id",
      label: "Profile ID",
      chipLabel: "Profile ID",
      type: "text" as const,
      value: "",
    },
    {
      key: "conditions",
      label: "Conditions",
      chipLabel: "Conditions",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "org_id",
      label: "Organization",
      chipLabel: "Organization",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "team_members",
      label: "Team Members",
      chipLabel: "Team Members",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "state",
      label: "State",
      chipLabel: "State",
      type: "searchableautocomplete" as const,
      value: [],
      searchableOptions: [],
      charLimit: 2,
    },
    {
      key: "city",
      label: "City",
      chipLabel: "City",
      type: "searchableautocomplete" as const,
      value: [],
      searchableOptions: [],
      charLimit: 3,
    },
    {
      key: "zip",
      label: "Zip",
      chipLabel: "Zip",
      type: "searchableautocomplete" as const,
      value: [],
      searchableOptions: [],
      charLimit: 3,
    },
    {
      key: "country",
      label: "Country",
      chipLabel: "Country",
      type: "searchableautocomplete" as const,
      value: [],
      searchableOptions: [],
      charLimit: 2,
    },
    {
      key: "action_type",
      label: "Action Type",
      chipLabel: "Action Type",
      type: "autocomplete" as const,
      value: [
        {
          label: "Created",
          value: "CREATED",
        },
        {
          label: "Updated",
          value: "UPDATED",
        },
      ],
      options: [
        {
          label: "Created",
          value: "CREATED",
        },
        {
          label: "Deleted",
          value: "DELETED",
        },
        {
          label: "Merged",
          value: "MERGED",
        },
        {
          label: "Updated",
          value: "UPDATED",
        },
      ],
    },
    {
      key: "site_tags",
      label: "Site Groups",
      chipLabel: "Site Groups",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "affiliated_groups",
      label: "Affiliated Groups",
      chipLabel: "Affiliated Groups",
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
      not: false,
      showNot: true,
    },
    {
      key: "notes",
      label: "Search Notes",
      chipLabel: "Search Notes",
      type: "text" as const,
      value: "",
    },
    {
      key: "site_id",
      label: "Site ID",
      chipLabel: "Site ID",
      type: "text" as const,
      value: "",
    },
    {
      key: "kitsa_id",
      label: "Kitsa ID",
      chipLabel: "Kitsa ID",
      type: "text" as const,
      value: "",
    },

    {
      key: "is_verified",
      label: "Verified",
      chipLabel: "Verified",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Yes",
          value: "true",
        },
        {
          label: "No",
          value: "false",
        },
      ],
    },
    {
      key: "is_ehr_connected",
      label: "EHR Connected",
      chipLabel: "EHR Connected",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Yes",
          value: "true",
        },
        {
          label: "No",
          value: "false",
        },
      ],
    },
    {
      key: "is_parent",
      label: "Parent",
      chipLabel: "Parent",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Yes",
          value: "true",
        },
        {
          label: "No",
          value: "false",
        },
      ],
    },
    {
      key: "last_updated_at",
      label: "Last Updated At",
      chipLabel: "Last Updated At",
      type: "datetimerange" as const,
      value: { start_date_time: "", end_date_time: "" },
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

  const [data, setData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);
  const [kitsaUsers, setKitsaUsers] = useState<any[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [availableStates, setAvailableStates] = useState<string[]>([]);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [availableZips, setAvailableZips] = useState<string[]>([]);
  const [availableCountries, setAvailableCountries] = useState<string[]>([]);
  const [availableSiteGroups, setAvailableSiteGroups] = useState<string[]>([]);
  const [availableTeamMembers, setAvailableTeamMembers] = useState<any[]>([]);
  const [availableAffiliatedGroups, setAvailableAffiliatedGroups] = useState<string[]>([]);

  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});

  const handleAfterSaveSiteTag = (updatedTags: string[], siteId: number) => {
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId ? { ...site, site_tags: updatedTags } : site
      )
    );
  };

  const handleAfterSaveTag = (updatedTags: string[], siteId: number) => {
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId ? { ...site, tags: updatedTags } : site
      )
    );
  };

  const handleAfterSaveAffiliatedGroups = (
    updatedGroups: string[],
    siteId: number
  ) => {
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId
          ? { ...site, affiliated_groups: updatedGroups }
          : site
      )
    );
  };

  const handleAfterUpdateNotes = (updatedNotes: string, siteId: number) => {
    console.log("updatedStatus.....", updatedNotes);
    console.log("siteId....", siteId);
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId ? { ...site, notes: updatedNotes } : site
      )
    );
  };

  const handleAfterUpdateEHRStatus = (
    updatedStatus: string,
    siteId: number
  ) => {
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId
          ? {
            ...site,
            is_ehr_connected: updatedStatus === "yes" ? true : false,
          }
          : site
      )
    );
  };

  const handleAfterUpdateTeamMembers = (users: any[], siteId: number) => {
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId
          ? {
            ...site,
            team_members: users.map((u: any) => ({
              user_id: u.user_id ?? u.value,
              user_name: u.user_name ?? u.name ?? u.label,
              user_email: u.user_email ?? u.email ?? "",
              role: "CURATION_TEAM_MEMBER",
            })),
          }
          : site
      )
    );
  };

  const handleAfterUpdateVerifiedStatus = (
    updatedStatus: string,
    siteId: number
  ) => {
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId
          ? {
            ...site,
            // corrected to match "verified"/"unverified" values
            is_verified: updatedStatus === "verified" ? true : false,
          }
          : site
      )
    );
  };

  const columns = [
    {
      label: "Last Updated",
      accessor: "updated_at",
      sortable: true,
      renderCell: (row: any) => (
        <span className="text-[13px] leading-tight text-foreground/90">
          {formatDate(row?.updated_at, "dd MMM yyyy hh:mm a")}
        </span>
      ),
      width: "170px",
    },
    {
      label: "Kitsa ID",
      accessor: "kitsa_id",
      renderCell: (row: any) => (
        <Link
          href={`/manage-sites/${row?.profile_id}`}
          className="cursor-pointer font-mono text-[13px] font-medium text-primary hover:underline"
          target="_blank"
        >
          {row?.kitsa_id}
        </Link>
      ),
      sortable: true,
      width: "120px",
    },
    {
      label: "Action Type",
      accessor: "action_type",
      renderCell: (row: any) => {
        const action = String(row?.action_type ?? "").toUpperCase();
        const palette: Record<string, string> = {
          CREATED: "bg-emerald-50 text-emerald-700",
          UPDATED: "bg-blue-50 text-blue-700",
          MERGED: "bg-violet-50 text-violet-700",
          DELETED: "bg-rose-50 text-rose-700",
        };
        const tone = palette[action] ?? "bg-zinc-100 text-zinc-600";
        return (
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide ${tone}`}
          >
            {action}
          </span>
        );
      },
      sortable: true,
      sortValue: (row: any) => {
        return row.action_type;
      },
      width: "120px"
    },
    {
      label: "Site Name",
      accessor: "site_name",
      renderCell: (row: any) => (
        <div className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-foreground">
          {row?.site_name}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Location",
      accessor: "location",
      renderCell: (row: any) => (
        <div className="line-clamp-2 text-[13px] leading-snug text-foreground/80">
          {row?.address || ""}{" "}
          {[row?.city, row?.state, row?.zip].filter(Boolean).join(", ")}{" "}
          {row?.country || ""}
        </div>
      ),
    },
    {
      label: "Parent",
      accessor: "is_parent",
      renderCell: (row: any) =>
        row?.is_parent ? (
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            Yes
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 ring-1 ring-inset ring-zinc-200">
            No
          </span>
        ),
      sortable: true,
      width: "100px",
    },
    {
      label: "Site Groups",
      accessor: "site_tags",
      renderCell: (row: any) => (
        <InlineTagsCell
          row={row}
          value={row.site_tags || []}
          api={updateSiteTags}
          buildPayload={(row: any, tags: string[]) => ({
            kitsa_id: row.kitsa_id,
            site_tags: tags,
          })}
          tagOptions={
            filters
              .find((f) => f.key === "site_tags")
              ?.options?.map((o) => o.value) || []
          }
          onSave={(updatedTags: string[]) => {
            handleAfterSaveSiteTag(updatedTags, row.site_id);
            setFilters((prev) =>
              prev.map((f) => {
                if (f.key !== "site_tags") return f;
                const existing = new Set(
                  f.options?.map((o: any) => o.value) || []
                );
                const merged = [...(f.options || [])];
                updatedTags.forEach((tag) => {
                  if (!existing.has(tag)) merged.push({ value: tag, label: tag });
                });
                return { ...f, options: merged };
              })
            );
          }}
          addLabel="Add group"
          editTooltip="Edit Site Groups"
          saveTooltip="Save Site Groups"
        />
      ),
      width: "180px",
    },
    {
      label: "Tags",
      accessor: "tags",
      renderCell: (row: any) => (
        <InlineTagsCell
          row={row}
          value={row.tags || []}
          api={updateSiteTagsNotes}
          buildPayload={(row: any, tags: string[]) => ({
            kitsa_id: row.kitsa_id,
            tags: tags,
          })}
          tagOptions={
            filters
              .find((f) => f.key === "tags")
              ?.options?.map((o) => o.value) || []
          }
          onSave={(updatedTags: string[]) => {
            handleAfterSaveTag(updatedTags, row.site_id);
            setFilters((prev) =>
              prev.map((f) => {
                if (f.key !== "tags") return f;
                const existing = new Set(
                  f.options?.map((o: any) => o.value) || []
                );
                const merged = [...(f.options || [])];
                updatedTags.forEach((tag) => {
                  if (!existing.has(tag)) merged.push({ value: tag, label: tag });
                });
                return { ...f, options: merged };
              })
            );
          }}
          addLabel="Add tag"
          editTooltip="Edit Tags"
          saveTooltip="Save Tags"
        />
      ),
      width: "180px",
    },
    // {
    //   label: "Notes",
    //   accessor: "notes",
    //   editable: true,
    //   renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
    //     <NoteCell
    //       row={row}
    //       value={value}
    //       api={updateSiteTagsNotes}
    //       buildPayload={(row, notes) => ({
    //         kitsa_id: row.kitsa_id,
    //         notes: notes,
    //       })}
    //     />
    //   ),
    //   sortable: true,
    //   width: "250px",
    // },
  ];
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  // Modal state for delete site
  const [isDeleteSiteModalOpen, setIsDeleteSiteModalOpen] = useState(false);
  const [siteToDelete, setSiteToDelete] = useState<{
    sites: Array<{ kitsaId: string; siteName?: string; siteId?: number }>;
  } | null>(null);
  const [deleteSiteLoading, setDeleteSiteLoading] = useState(false);

  // Modal state for rename site
  const [isRenameSiteModalOpen, setIsRenameSiteModalOpen] = useState(false);
  const [siteToRename, setSiteToRename] = useState<{
    siteName: string;
    kitsaId: string;
    siteId: number;
  } | null>(null);
  const [renameSiteLoading, setRenameSiteLoading] = useState(false);

  // Modal state for update coordinates
  const [isUpdateCoordsModalOpen, setIsUpdateCoordsModalOpen] = useState(false);
  const [siteToUpdateCoords, setSiteToUpdateCoords] = useState<{
    latitude: string;
    longitude: string;
    kitsaId: string;
    siteId: number;
  } | null>(null);
  const [updateCoordsLoading, setUpdateCoordsLoading] = useState(false);

  // Modal state for update location
  const [isUpdateLocationModalOpen, setIsUpdateLocationModalOpen] =
    useState(false);
  const [siteToUpdateLocation, setSiteToUpdateLocation] = useState<{
    address: string;
    address2: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    kitsaId: string;
    siteId: number;
  } | null>(null);
  const [updateLocationLoading, setUpdateLocationLoading] = useState(false);

  // Modal state for merge sites
  const [isMergeSitesModalOpen, setIsMergeSitesModalOpen] = useState(false);
  const [sitesToMerge, setSitesToMerge] = useState<{
    sites: any[];
  } | null>(null);
  const [mergeSitesLoading, setMergeSitesLoading] = useState(false);

  // Modal state for add sites to org
  const [isAddSitesToOrgModalOpen, setIsAddSitesToOrgModalOpen] =
    useState(false);
  const [sitesToAddToOrg, setSitesToAddToOrg] = useState<{
    sites: any[];
  } | null>(null);
  const [addSitesToOrgLoading, setAddSitesToOrgLoading] = useState(false);

  // Modal state for add bulk tags
  const [isAddBulkTagsModalOpen, setIsAddBulkTagsModalOpen] = useState(false);
  const [sitesToAddBulkTags, setSitesToAddBulkTags] = useState<{
    sites: any[];
  } | null>(null);
  const [addBulkTagsLoading, setAddBulkTagsLoading] = useState(false);

  // Modal state for add site groups
  const [isAddBulkSiteGroupsModalOpen, setIsAddBulkSiteGroupsModalOpen] =
    useState(false);
  const [sitesToAddBulkSiteGroups, setSitesToAddBulkSiteGroups] = useState<{
    sites: any[];
  } | null>(null);
  const [addBulkSiteGroupsLoading, setAddBulkSiteGroupsLoading] =
    useState(false);

  // Modal state for remove sites from org
  const [isRemoveSitesFromOrgModalOpen, setIsRemoveSitesFromOrgModalOpen] =
    useState(false);
  const [sitesToRemoveFromOrg, setSitesToRemoveFromOrg] = useState<{
    sites: any[];
  } | null>(null);
  const [removeSitesFromOrgLoading, setRemoveSitesFromOrgLoading] =
    useState(false);

  // Modal state for remove bulk tags
  const [isRemoveBulkTagsModalOpen, setIsRemoveBulkTagsModalOpen] =
    useState(false);
  const [sitesToRemoveBulkTags, setSitesToRemoveBulkTags] = useState<{
    sites: any[];
  } | null>(null);
  const [removeBulkTagsLoading, setRemoveBulkTagsLoading] = useState(false);

  // Modal state for remove site groups
  const [isRemoveBulkSiteGroupsModalOpen, setIsRemoveBulkSiteGroupsModalOpen] =
    useState(false);
  const [sitesToRemoveBulkSiteGroups, setSitesToRemoveBulkSiteGroups] =
    useState<{
      sites: any[];
    } | null>(null);
  const [removeBulkSiteGroupsLoading, setRemoveBulkSiteGroupsLoading] =
    useState(false);

  // Modal state for bulk add/remove affiliated groups
  const [isAddBulkAffiliatedGroupsModalOpen, setIsAddBulkAffiliatedGroupsModalOpen] =
    useState(false);
  const [sitesToAddBulkAffiliatedGroups, setSitesToAddBulkAffiliatedGroups] = useState<{
    sites: any[];
  } | null>(null);
  const [addBulkAffiliatedGroupsLoading, setAddBulkAffiliatedGroupsLoading] =
    useState(false);

  const [isRemoveBulkAffiliatedGroupsModalOpen, setIsRemoveBulkAffiliatedGroupsModalOpen] =
    useState(false);
  const [sitesToRemoveBulkAffiliatedGroups, setSitesToRemoveBulkAffiliatedGroups] =
    useState<{ sites: any[] } | null>(null);
  const [removeBulkAffiliatedGroupsLoading, setRemoveBulkAffiliatedGroupsLoading] =
    useState(false);

  // Modal state for bulk add/remove team members
  const [isAddBulkTeamMembersModalOpen, setIsAddBulkTeamMembersModalOpen] =
    useState(false);
  const [sitesToAddBulkTeamMembers, setSitesToAddBulkTeamMembers] = useState<{
    sites: any[];
  } | null>(null);
  const [addBulkTeamMembersLoading, setAddBulkTeamMembersLoading] =
    useState(false);

  const [
    isRemoveBulkTeamMembersModalOpen,
    setIsRemoveBulkTeamMembersModalOpen,
  ] = useState(false);
  const [sitesToRemoveBulkTeamMembers, setSitesToRemoveBulkTeamMembers] =
    useState<{ sites: any[] } | null>(null);
  const [removeBulkTeamMembersLoading, setRemoveBulkTeamMembersLoading] =
    useState(false);

  // Modal state for new site registration
  const [isNewSiteModalOpen, setIsNewSiteModalOpen] = useState(false);
  const [newSiteLoading, setNewSiteLoading] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      openCreateSite: () => setIsNewSiteModalOpen(true),
    }),
    []
  );

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchSiteCurations(false),
          fetchOrgUsers(),
          fetchFilterValues(),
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

  useEffect(() => {
    setSelectedRows({});
  }, [filteredData.length]);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchSiteCurations(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchSiteCurations = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
          action_type: ["CREATED", "UPDATED"],
          site_tags: undefined,
          affiliated_groups: undefined,
          team_member_user_ids: undefined,
          tags: undefined,
          tags_not_flag: false,
          conditions: undefined,
          notes: undefined,
          site_name: undefined,
          state: undefined,
          city: undefined,
          zip: undefined,
          country: undefined,
          org_id: undefined,
          site_id: undefined,
          kitsa_id: undefined,
          profile_id: undefined,
          is_verified: undefined,
          is_ehr_connected: undefined,
          is_parent: undefined,
          last_updated_datetime_start: undefined,
          last_updated_datetime_end: undefined,
        }
        : {
          action_type: filters
            .filter((f) => f.key === "action_type")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || ["CREATED", "UPDATED"],
          tags:
            filters
              .filter((f) => f.key === "tags")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          site_tags:
            filters
              .filter((f) => f.key === "site_tags")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          affiliated_groups:
            filters
              .filter((f) => f.key === "affiliated_groups")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          team_member_user_ids:
            filters
              .filter((f) => f.key === "team_members")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          tags_not_flag:
            filters.filter((f) => f.key === "tags").map((f) => f.not)[0] ||
            false,
          conditions:
            filters
              .filter((f) => f.key === "conditions")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          notes:
            filters.filter((f) => f.key === "notes").map((f) => f.value)[0] ||
            undefined,
          site_name:
            filters
              .filter((f) => f.key === "site_name")
              .map((f) => f.value)[0] || undefined,
          state:
            filters
              .filter((f) => f.key === "state")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          city:
            filters
              .filter((f) => f.key === "city")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          zip:
            filters
              .filter((f) => f.key === "zip")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          country:
            filters
              .filter((f) => f.key === "country")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          org_id:
            filters
              .filter((f) => f.key === "org_id")
              .map((f) => f.value)[0] || undefined,
          site_id:
            filters
              .filter((f) => f.key === "site_id")
              .map((f) => f.value)[0] || undefined,
          kitsa_id:
            filters
              .filter((f) => f.key === "kitsa_id")
              .map((f) => f.value)[0] || undefined,
          profile_id:
            filters
              .filter((f) => f.key === "profile_id")
              .map((f) => f.value)[0] || undefined,
          is_verified: (() => {
            const value = filters
              .filter((f) => f.key === "is_verified")
              .map((f) => f.value)[0];
            return value === "true"
              ? true
              : value === "false"
                ? false
                : undefined;
          })(),
          is_ehr_connected: (() => {
            const value = filters
              .filter((f) => f.key === "is_ehr_connected")
              .map((f) => f.value)[0];
            return value === "true"
              ? true
              : value === "false"
                ? false
                : undefined;
          })(),
          is_parent: (() => {
            const value = filters
              .filter((f) => f.key === "is_parent")
              .map((f) => f.value)[0];
            return value === "true"
              ? true
              : value === "false"
                ? false
                : undefined;
          })(),
          last_updated_datetime_start: (() => {
            const value = filters
              .filter((f) => f.key === "last_updated_at")
              .map((f) => f.value)[0];
            return value && value.start_date_time
              ? value.start_date_time
              : undefined;
          })(),
          last_updated_datetime_end: (() => {
            const value = filters
              .filter((f) => f.key === "last_updated_at")
              .map((f) => f.value)[0];
            return value && value.end_date_time
              ? value.end_date_time
              : undefined;
          })(),
        };

      const response = await siteCurationDashboard({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      if (response?.status === "success") {
        setData(response?.data?.masters || []);
        setPagination((p) => ({
          ...p,
          total: response?.data?.pagination?.total_items || 0,
        }));
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch site curations");
    }
  };

  const fetchOrgUsers = async () => {
    try {
      const { data } = await getOrgUsers({
        page: 0,
        limit: 100,
      });
      const { organizations = [] } = data;
      const curOrg = organizations.find(
        (org: any) => org?.org_id === activeOrganization?.id
      );
      setKitsaUsers(curOrg?.users || []);
      console.log("curOrg?.users...", curOrg?.users);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch kitsa users.");
    }
  };

  const fetchFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module: "site_curation_dashboard",
      });

      const orgsData: OrganizationInfo[] = responseData?.organizations || [];
      setAllOrgs(orgsData);
      setAvailableTags(responseData?.tags);
      setAvailableStates(responseData?.states);
      setAvailableCities(responseData?.cities);
      setAvailableZips(responseData?.zips);
      setAvailableCountries(responseData?.countries);
      setAvailableSiteGroups(responseData?.site_tags);
      setAvailableTeamMembers(responseData?.team_members);
      setAvailableAffiliatedGroups(responseData?.affiliated_groups || []);

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org_id":
              return {
                ...f,
                options: convertOrgFilterOptions(orgsData, "id"),
              };
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(responseData?.tags || []),
              };
            case "site_tags":
              return {
                ...f,
                options: convertSingleOptions(responseData?.site_tags || []),
              };
            case "affiliated_groups":
              return {
                ...f,
                options: convertSingleOptions(responseData?.affiliated_groups || []),
              };
            case "team_members":
              return {
                ...f,
                options: convertUserFilterOptions(
                  responseData?.team_members || []
                ),
              };
            case "state":
              return {
                ...f,
                searchableOptions: responseData?.states || [],
              };
            case "city":
              return {
                ...f,
                searchableOptions: responseData?.cities || [],
              };
            case "zip":
              return {
                ...f,
                searchableOptions: responseData?.zips || [],
              };
            case "country":
              return {
                ...f,
                searchableOptions: responseData?.countries || [],
              };
            default:
              return f;
          }
        })
      );
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch filter values");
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
    await fetchSiteCurations(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => {
        if (f.key === "zip") {
          return {
            ...f,
            searchableOptions: availableZips || [],
          };
        }
        if (f.key === "state") {
          return {
            ...f,
            searchableOptions: availableStates || [],
          };
        }
        if (f.key === "city") {
          return {
            ...f,
            searchableOptions: availableCities || [],
          };
        }
        if (f.key === "country") {
          return {
            ...f,
            searchableOptions: availableCountries || [],
          };
        }
        return {
          ...f,
          options:
            f.key === "org_id"
              ? convertOrgFilterOptions(allOrgs, "id")
              : f.key === "tags"
                ? convertSingleOptions(availableTags || [])
                : f.key === "site_tags"
                  ? convertSingleOptions(availableSiteGroups || [])
                  : f.key === "affiliated_groups"
                    ? convertSingleOptions(availableAffiliatedGroups || [])
                    : f.key === "team_members"
                      ? convertUserFilterOptions(availableTeamMembers || [])
                      : f.options,
        };
      })
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSiteCurations(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    const updatedFilters = filters.map((f) =>
      f.key === key
        ? {
          ...f,
          value:
            f.type === "range"
              ? [null, null]
              : f.type === "datetimerange"
                ? { start_date_time: "", end_date_time: "" }
                : f.type === "checkbox" ||
                  f.type === "autocomplete" ||
                  f.type === "creatableautocomplete" ||
                  f.type === "searchableautocomplete"
                  ? []
                  : f.type === "number"
                    ? 0
                    : "",
          not: false,
        }
        : f
    );
    setFilters(updatedFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(updatedFilters));
    }
  };

  const handleRowSelectionChange = (
    newSelectedRows: Record<number, boolean>
  ) => {
    const cleanedSelectedRows = Object.fromEntries(
      Object.entries(newSelectedRows).filter(([_, value]) => value === true)
    );
    setSelectedRows(cleanedSelectedRows);
  };

  const handleDownloadResult = async () => {
    setActionLoading(true);
    setLoadingActionId("download-result");
    try {
      const payload = {
        action_type: filters
          .filter((f) => f.key === "action_type")
          .map((f) => f.value)[0]
          ?.map((v: any) => v.value) || ["CREATED", "UPDATED"],
        site_tags:
          filters
            .filter((f) => f.key === "site_tags")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        affiliated_groups:
          filters
            .filter((f) => f.key === "affiliated_groups")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        team_member_user_ids:
          filters
            .filter((f) => f.key === "team_members")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        tags:
          filters
            .filter((f) => f.key === "tags")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        tags_not_flag:
          filters.filter((f) => f.key === "tags").map((f) => f.not)[0] || false,
        conditions:
          filters
            .filter((f) => f.key === "conditions")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        notes:
          filters.filter((f) => f.key === "notes").map((f) => f.value)[0] ||
          undefined,
        site_name:
          filters.filter((f) => f.key === "site_name").map((f) => f.value)[0] ||
          undefined,
        state:
          filters
            .filter((f) => f.key === "state")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        city:
          filters
            .filter((f) => f.key === "city")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        zip:
          filters
            .filter((f) => f.key === "zip")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        country:
          filters
            .filter((f) => f.key === "country")
            .map((f) => f.value)[0]
            ?.map((v: any) => v.value) || undefined,
        org_id:
          filters.filter((f) => f.key === "org_id").map((f) => f.value)[0] ||
          undefined,
        site_id:
          filters.filter((f) => f.key === "site_id").map((f) => f.value)[0] ||
          undefined,
        kitsa_id:
          filters.filter((f) => f.key === "kitsa_id").map((f) => f.value)[0] ||
          undefined,
        profile_id:
          filters
            .filter((f) => f.key === "profile_id")
            .map((f) => f.value)[0] || undefined,
        is_verified: (() => {
          const value = filters
            .filter((f) => f.key === "is_verified")
            .map((f) => f.value)[0];
          return value === "true"
            ? true
            : value === "false"
              ? false
              : undefined;
        })(),
        is_ehr_connected: (() => {
          const value = filters
            .filter((f) => f.key === "is_ehr_connected")
            .map((f) => f.value)[0];
          return value === "true"
            ? true
            : value === "false"
              ? false
              : undefined;
        })(),
        is_parent: (() => {
          const value = filters
            .filter((f) => f.key === "is_parent")
            .map((f) => f.value)[0];
          return value === "true"
            ? true
            : value === "false"
              ? false
              : undefined;
        })(),
        last_updated_datetime_start: (() => {
          const value = filters
            .filter((f) => f.key === "last_updated_at")
            .map((f) => f.value)[0];
          return value && value.start_date_time
            ? value.start_date_time
            : undefined;
        })(),
        last_updated_datetime_end: (() => {
          const value = filters
            .filter((f) => f.key === "last_updated_at")
            .map((f) => f.value)[0];
          return value && value.end_date_time ? value.end_date_time : undefined;
        })(),
        download_results: true,
      };

      const response = await downloadSiteCurationExcel({
        page: 0,
        limit: 1,
        ...payload,
      });

      if (response?.success) {
        // showSuccessToast("Download started successfully");
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to download the results");
      showSuccessToast("Failed to download the results");
    } finally {
      setActionLoading(false);
      setLoadingActionId(null);
    }
  };

  const handleCloseDeleteSiteModal = () => {
    setIsDeleteSiteModalOpen(false);
    setSiteToDelete(null);
  };

  const handleDeleteSite = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length === 0) return;

    // Get the actual site objects for all selected sites
    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSiteToDelete({
      sites: selectedSites.map((site) => ({
        kitsaId: site.kitsa_id,
        siteName: site.site_name,
        siteId: site.site_id,
      })),
    });
    setIsDeleteSiteModalOpen(true);
  };

  const handleConfirmDeleteSite = async (reason: string) => {
    if (!siteToDelete) return;

    setDeleteSiteLoading(true);
    try {
      const response = await submitSitesForDeletion({
        site_ids: siteToDelete.sites.map((site) => site.siteId),
        reason: reason,
      });
      if (response?.status === "success") {
        // setData((prevData) =>
        //   prevData.filter((site) => site.kitsa_id !== siteToDelete.kitsaId)
        // );
        // setFilteredData((prevData) =>
        //   prevData.filter((site) => site.kitsa_id !== siteToDelete.kitsaId)
        // );
        showSuccessToast(
          response?.message || "Successfully submitted site for deletion"
        );
        handleCloseDeleteSiteModal();
        setSelectedRows({});
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to submit sites for deletion");
    } finally {
      setDeleteSiteLoading(false);
    }
  };

  const handleCloseRenameSiteModal = () => {
    setIsRenameSiteModalOpen(false);
    setSiteToRename(null);
  };

  const handleRenameSite = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length === 0) return;

    const site = filteredData.find(
      (site) => site.id === Number(selectedSiteIds[0])
    );

    setSiteToRename({
      siteName: site.site_name,
      kitsaId: site.kitsa_id,
      siteId: site.site_id,
    });
    setIsRenameSiteModalOpen(true);
  };

  const handleConfirmRenameSite = async (
    newSiteName: string,
    reason: string
  ) => {
    if (!siteToRename) return;

    setRenameSiteLoading(true);
    try {
      const response = await submitSitesForRename({
        site_renames: [
          {
            site_id: siteToRename.siteId,
            new_name: newSiteName,
          },
        ],
        reason: reason,
      });
      if (response?.status === "success") {
        // setData((prevData) =>
        //   prevData.map((site) =>
        //     site.kitsa_id === siteToRename.kitsaId
        //       ? { ...site, site_name: newSiteName }
        //       : site
        //   )
        // );
        showSuccessToast(
          response?.message || "Successfully submitted site for rename"
        );
        handleCloseRenameSiteModal();
        setSelectedRows({});
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to submit sites for rename");
    } finally {
      setRenameSiteLoading(false);
    }
  };

  const handleCloseUpdateCoordsModal = () => {
    setIsUpdateCoordsModalOpen(false);
    setSiteToUpdateCoords(null);
  };

  const handleUpdateCoords = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length === 0) return;

    const site = filteredData.find(
      (site) => site.id === Number(selectedSiteIds[0])
    );

    setSiteToUpdateCoords({
      latitude: site.latitude,
      longitude: site.longitude,
      kitsaId: site.kitsa_id,
      siteId: site.site_id,
    });
    setIsUpdateCoordsModalOpen(true);
  };

  const handleConfirmUpdateCoords = async (
    latitude: string,
    longitude: string,
    reason: string
  ) => {
    if (!siteToUpdateCoords) return;

    setUpdateCoordsLoading(true);
    try {
      const response = await submitSitesForCoordinatesUpdate({
        site_coordinates: [
          {
            site_id: siteToUpdateCoords.siteId,
            latitude: latitude,
            longitude: longitude,
          },
        ],
        reason: reason,
      });
      if (response?.status === "success") {
        // setData((prevData) =>
        //   prevData.map((site) =>
        //     site.kitsa_id === siteToUpdateCoords.kitsaId
        //       ? { ...site, latitude: latitude, longitude: longitude }
        //       : site
        //   )
        // );
        showSuccessToast(
          response?.message ||
          "Successfully submitted site for coordinates update"
        );
        handleCloseUpdateCoordsModal();
        setSelectedRows({});
      }
    } catch (err: any) {
      throw new Error(
        err.message || "Failed to submit sites for coordinates update"
      );
    } finally {
      setUpdateCoordsLoading(false);
    }
  };

  const handleCloseUpdateLocationModal = () => {
    setIsUpdateLocationModalOpen(false);
    setSiteToUpdateLocation(null);
  };

  const handleUpdateLocation = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length === 0) return;

    const site = filteredData.find(
      (site) => site.id === Number(selectedSiteIds[0])
    );

    setSiteToUpdateLocation({
      address: site.address,
      address2: site.address2,
      city: site.city,
      state: site.state,
      zip: site.zip,
      country: site.country,
      kitsaId: site.kitsa_id,
      siteId: site.site_id,
    });
    setIsUpdateLocationModalOpen(true);
  };

  const handleConfirmUpdateLocation = async (
    address: string,
    address2: string,
    city: string,
    state: string,
    zip: string,
    country: string,
    latitude: number,
    longitude: number,
    reason: string
  ) => {
    if (!siteToUpdateLocation) return;

    setUpdateLocationLoading(true);
    try {
      const response = await submitSitesForLocationUpdate({
        site_locations: [
          {
            site_id: siteToUpdateLocation.siteId,
            address: address,
            address2: address2,
            city: city,
            state: state,
            zip: zip,
            country: country,
            latitude: latitude,
            longitude: longitude,
            coordinate_source: "geocoded",
          },
        ],
        reason: reason,
      });
      if (response?.status === "success") {
        // setData((prevData) =>
        //   prevData.map((site) =>
        //     site.kitsa_id === siteToUpdateLocation.kitsaId
        //       ? {
        //           ...site,
        //           address: address,
        //           address2: address2,
        //           city: city,
        //           state: state,
        //           zip: zip,
        //           country: country,
        //         }
        //       : site
        //   )
        // );
        showSuccessToast(
          response?.message || "Successfully submitted site for location update"
        );
        handleCloseUpdateLocationModal();
        setSelectedRows({});
      }
    } catch (err: any) {
      throw new Error(
        err.message || "Failed to submit sites for location update"
      );
    } finally {
      setUpdateLocationLoading(false);
    }
  };

  const handleCloseMergeSitesModal = () => {
    setIsMergeSitesModalOpen(false);
    setSitesToMerge(null);
  };

  const handleMergeSites = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    // Get the actual site objects instead of just IDs
    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToMerge({
      sites: selectedSites, // Pass the full site objects
    });
    setIsMergeSitesModalOpen(true);
  };

  const handleConfirmMergeSites = async (
    parentSiteId: number,
    reason: string
  ) => {
    if (!sitesToMerge) return;

    setMergeSitesLoading(true);
    try {
      const response = await submitSitesForMerge({
        parent_site_id: parentSiteId,
        child_site_ids: sitesToMerge.sites
          .filter((site) => site.site_id !== parentSiteId)
          .map((site) => site.site_id),
        reason: reason,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully submitted sites for merge"
        );
        handleCloseMergeSitesModal();
        setSelectedRows({});
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to submit sites for merge");
    } finally {
      setMergeSitesLoading(false);
    }
  };

  const handleCloseAddSitesToOrgModal = () => {
    setIsAddSitesToOrgModalOpen(false);
    setSitesToAddToOrg(null);
  };

  const handleAddSitesToOrg = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    // Get the actual site objects instead of just IDs
    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToAddToOrg({
      sites: selectedSites, // Pass the full site objects
    });
    setIsAddSitesToOrgModalOpen(true);
  };

  const handleAddTeamMembers = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToAddBulkTeamMembers({
      sites: selectedSites,
    });
    setIsAddBulkTeamMembersModalOpen(true);
  };

  const handleRemoveSitesFromOrg = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToRemoveFromOrg({
      sites: selectedSites,
    });
    setIsRemoveSitesFromOrgModalOpen(true);
  };

  const handleRemoveTeamMembers = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToRemoveBulkTeamMembers({
      sites: selectedSites,
    });
    setIsRemoveBulkTeamMembersModalOpen(true);
  };

  const handleConfirmAddSitesToOrg = async (
    orgId: number,
    siteIds: number[]
  ) => {
    if (!sitesToAddToOrg) return;

    setAddSitesToOrgLoading(true);
    try {
      const response = await bulkAddOrgToSites({
        site_ids: siteIds,
        org_id: orgId,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully added sites to organization"
        );
        handleCloseAddSitesToOrgModal();
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to add sites to organization");
    } finally {
      setAddSitesToOrgLoading(false);
    }
  };

  const handleCloseRemoveSitesFromOrgModal = () => {
    setIsRemoveSitesFromOrgModalOpen(false);
    setSitesToRemoveFromOrg(null);
  };

  const handleConfirmRemoveSitesFromOrg = async (
    orgId: number,
    siteIds: number[]
  ) => {
    if (!sitesToRemoveFromOrg) return;

    setRemoveSitesFromOrgLoading(true);
    try {
      const response = await bulkRemoveOrgFromSites({
        site_ids: siteIds,
        org_id: orgId,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully removed sites from organization"
        );
        handleCloseRemoveSitesFromOrgModal();
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(
        err.message || "Failed to remove sites from organization"
      );
    } finally {
      setRemoveSitesFromOrgLoading(false);
    }
  };

  const handleConfirmAddTeamMembers = async (
    userIds: number[],
    kitsaIds: string[]
  ) => {
    if (!sitesToAddBulkTeamMembers) return;

    setAddBulkTeamMembersLoading(true);
    try {
      const response = await bulkAddTeamMembers({
        kitsa_ids: kitsaIds,
        user_ids: userIds,
        role: "CURATION_TEAM_MEMBER",
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully added team members to sites"
        );
        setIsAddBulkTeamMembersModalOpen(false);
        setSitesToAddBulkTeamMembers(null);
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to add team members to sites");
    } finally {
      setAddBulkTeamMembersLoading(false);
    }
  };

  const handleCloseAddBulkTagsModal = () => {
    setIsAddBulkTagsModalOpen(false);
    setSitesToAddBulkTags(null);
  };

  const handleAddBulkTags = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    // Get the actual site objects instead of just IDs
    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToAddBulkTags({
      sites: selectedSites, // Pass the full site objects
    });
    setIsAddBulkTagsModalOpen(true);
  };

  const handleAddSiteGroups = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToAddBulkSiteGroups({
      sites: selectedSites,
    });
    setIsAddBulkSiteGroupsModalOpen(true);
  };

  const handleConfirmAddBulkTags = async (
    tags: string[],
    kitsaIds: string[]
  ) => {
    if (!sitesToAddBulkTags) return;

    setAddBulkTagsLoading(true);
    try {
      const response = await bulkAddTags({
        kitsa_ids: kitsaIds,
        tags: tags,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully added bulk tags to sites"
        );
        handleCloseAddBulkTagsModal();
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to add bulk tags to sites");
    } finally {
      setAddBulkTagsLoading(false);
    }
  };

  const handleConfirmAddSiteGroups = async (
    siteTags: string[],
    kitsaIds: string[]
  ) => {
    if (!sitesToAddBulkSiteGroups) return;

    setAddBulkSiteGroupsLoading(true);
    try {
      const response = await bulkAddSiteTags({
        kitsa_ids: kitsaIds,
        site_tags: siteTags,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully added site groups to sites"
        );
        setIsAddBulkSiteGroupsModalOpen(false);
        setSitesToAddBulkSiteGroups(null);
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to add site groups to sites");
    } finally {
      setAddBulkSiteGroupsLoading(false);
    }
  };

  const handleCloseRemoveBulkTagsModal = () => {
    setIsRemoveBulkTagsModalOpen(false);
    setSitesToRemoveBulkTags(null);
  };

  const handleRemoveBulkTags = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToRemoveBulkTags({
      sites: selectedSites,
    });
    setIsRemoveBulkTagsModalOpen(true);
  };

  const handleRemoveSiteGroups = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToRemoveBulkSiteGroups({
      sites: selectedSites,
    });
    setIsRemoveBulkSiteGroupsModalOpen(true);
  };

  const handleConfirmRemoveBulkTags = async (
    tags: string[],
    kitsaIds: string[]
  ) => {
    if (!sitesToRemoveBulkTags) return;

    setRemoveBulkTagsLoading(true);
    try {
      const response = await bulkRemoveTags({
        kitsa_ids: kitsaIds,
        tags: tags,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully removed bulk tags from sites"
        );
        handleCloseRemoveBulkTagsModal();
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to remove bulk tags from sites");
    } finally {
      setRemoveBulkTagsLoading(false);
    }
  };

  const handleConfirmRemoveSiteGroups = async (
    siteTags: string[],
    kitsaIds: string[]
  ) => {
    if (!sitesToRemoveBulkSiteGroups) return;

    setRemoveBulkSiteGroupsLoading(true);
    try {
      const response = await bulkRemoveSiteTags({
        kitsa_ids: kitsaIds,
        site_tags: siteTags,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully removed site groups from sites"
        );
        setIsRemoveBulkSiteGroupsModalOpen(false);
        setSitesToRemoveBulkSiteGroups(null);
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to remove site groups from sites");
    } finally {
      setRemoveBulkSiteGroupsLoading(false);
    }
  };

  const handleAddAffiliatedGroups = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToAddBulkAffiliatedGroups({ sites: selectedSites });
    setIsAddBulkAffiliatedGroupsModalOpen(true);
  };

  const handleRemoveAffiliatedGroups = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length < 2) return;

    const selectedSites = selectedSiteIds.map((key) =>
      filteredData.find((site) => site.id === Number(key))
    );

    setSitesToRemoveBulkAffiliatedGroups({ sites: selectedSites });
    setIsRemoveBulkAffiliatedGroupsModalOpen(true);
  };

  const handleConfirmAddAffiliatedGroups = async (
    affiliatedGroups: string[],
    kitsaIds: string[]
  ) => {
    if (!sitesToAddBulkAffiliatedGroups) return;

    setAddBulkAffiliatedGroupsLoading(true);
    try {
      const response = await bulkAddAffiliatedGroups({
        kitsa_ids: kitsaIds,
        affiliated_groups: affiliatedGroups,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully added affiliated groups to sites"
        );
        setIsAddBulkAffiliatedGroupsModalOpen(false);
        setSitesToAddBulkAffiliatedGroups(null);
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to add affiliated groups to sites");
    } finally {
      setAddBulkAffiliatedGroupsLoading(false);
    }
  };

  const handleConfirmRemoveAffiliatedGroups = async (
    affiliatedGroups: string[],
    kitsaIds: string[]
  ) => {
    if (!sitesToRemoveBulkAffiliatedGroups) return;

    setRemoveBulkAffiliatedGroupsLoading(true);
    try {
      const response = await bulkRemoveAffiliatedGroups({
        kitsa_ids: kitsaIds,
        affiliated_groups: affiliatedGroups,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully removed affiliated groups from sites"
        );
        setIsRemoveBulkAffiliatedGroupsModalOpen(false);
        setSitesToRemoveBulkAffiliatedGroups(null);
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to remove affiliated groups from sites");
    } finally {
      setRemoveBulkAffiliatedGroupsLoading(false);
    }
  };

  const handleConfirmRemoveTeamMembers = async (
    userIds: number[],
    kitsaIds: string[]
  ) => {
    if (!sitesToRemoveBulkTeamMembers) return;

    setRemoveBulkTeamMembersLoading(true);
    try {
      const response = await bulkRemoveTeamMembers({
        kitsa_ids: kitsaIds,
        user_ids: userIds,
        role: "CURATION_TEAM_MEMBER",
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully removed team members from sites"
        );
        setIsRemoveBulkTeamMembersModalOpen(false);
        setSitesToRemoveBulkTeamMembers(null);
        setSelectedRows({});

        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      throw new Error(
        err.message || "Failed to remove team members from sites"
      );
    } finally {
      setRemoveBulkTeamMembersLoading(false);
    }
  };

  const handleAfterUpdateOrgSiteAssociation = (siteId: number, orgs: any[]) => {
    setData((prevData) =>
      prevData.map((site) =>
        site.site_id === siteId ? { ...site, organizations: orgs } : site
      )
    );
  };

  const handleCloseNewSiteModal = () => {
    setIsNewSiteModalOpen(false);
  };

  const handleCreateSite = async (data: CreateSiteForm) => {
    setNewSiteLoading(true);
    try {
      const responseData = await createSite(data);
      if (responseData) {
        setIsNewSiteModalOpen(false);
        setLoading(true);
        await fetchSiteCurations(false);
        setLoading(false);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to create new site");
      throw err;
    } finally {
      setNewSiteLoading(false);
    }
  };

  const menuItems = [
    {
      id: "download-result",
      label: "Download",
      buttonType: "primary" as const,
      customIcon: <DownloadOutlined />,
      onClick: handleDownloadResult,
    },
    {
      id: "delete-site",
      label: "Delete Site",
      buttonType: "primary" as const,
      onClick: handleDeleteSite,
      disabled: Object.keys(selectedRows).length < 1,
    },
    {
      id: "rename-site",
      label: "Rename Site",
      buttonType: "primary" as const,
      onClick: handleRenameSite,
      disabled: Object.keys(selectedRows).length !== 1,
    },
    {
      id: "update-location",
      label: "Update Location",
      buttonType: "primary" as const,
      onClick: handleUpdateLocation,
      disabled: Object.keys(selectedRows).length !== 1,
    },
    {
      id: "update-coordinates",
      label: "Update Coordinates",
      buttonType: "primary" as const,
      onClick: handleUpdateCoords,
      disabled: Object.keys(selectedRows).length !== 1,
    },
    {
      id: "merge-sites",
      label: "Merge Sites",
      buttonType: "primary" as const,
      onClick: handleMergeSites,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "add-sites-to-org",
      label: "Add Sites to Organization",
      buttonType: "primary" as const,
      onClick: handleAddSitesToOrg,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "remove-sites-to-org",
      label: "Remove Sites from Organization",
      buttonType: "primary" as const,
      onClick: handleRemoveSitesFromOrg,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "add-tags",
      label: "Add Tags",
      buttonType: "primary" as const,
      onClick: handleAddBulkTags,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "remove-tags",
      label: "Remove Tags",
      buttonType: "primary" as const,
      onClick: handleRemoveBulkTags,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "add-site-groups",
      label: "Add Site Groups",
      buttonType: "primary" as const,
      onClick: handleAddSiteGroups,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "remove-site-groups",
      label: "Remove Site Groups",
      buttonType: "primary" as const,
      onClick: handleRemoveSiteGroups,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "add-affiliated-groups",
      label: "Add Affiliated Groups",
      buttonType: "primary" as const,
      onClick: handleAddAffiliatedGroups,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "remove-affiliated-groups",
      label: "Remove Affiliated Groups",
      buttonType: "primary" as const,
      onClick: handleRemoveAffiliatedGroups,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "add-team-members",
      label: "Add Team Members",
      buttonType: "primary" as const,
      onClick: handleAddTeamMembers,
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "remove-team-members",
      label: "Remove Team Members",
      buttonType: "primary" as const,
      onClick: handleRemoveTeamMembers,
      disabled: Object.keys(selectedRows).length < 2,
    },
  ];

  // Define the buttons for the table
  const tableButtons = [
    {
      type: "ActionButton",
      title: "Actions",
      menuItems: menuItems,
      defaultSelected: "edit-site",
      isLoading: actionLoading,
      loadingButtonId: loadingActionId,
      minWidth: "250px",
    },
  ];

  return (
    <>
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="flex-1 min-h-0">
          <Table
            id={"site-curation-main-table"}
          columns={columns}
          data={data}
          loading={loading}
          filters={filters}
          buttons={tableButtons}
          pagination={pagination}
          searchPlaceholder="Search..."
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          expandableRows={true}
          renderExpandedRow={(row) => (
            <ExpandedRow
              row={row}
              allOrgs={allOrgs}
              kitsaUsers={kitsaUsers}
              handleAfterUpdateOrgSiteAssociation={
                handleAfterUpdateOrgSiteAssociation
              }
              handleAfterUpdateEHRStatus={handleAfterUpdateEHRStatus}
              handleAfterUpdateVerifiedStatus={handleAfterUpdateVerifiedStatus}
              handleAfterUpdateNotes={handleAfterUpdateNotes}
              handleAfterUpdateTeamMembers={handleAfterUpdateTeamMembers}
              handleAfterSaveAffiliatedGroups={handleAfterSaveAffiliatedGroups}
              availableAffiliatedGroups={availableAffiliatedGroups}
              onMergeAffiliatedGroupOption={(tag) =>
                setAvailableAffiliatedGroups((prev) =>
                  prev.includes(tag) ? prev : [...prev, tag]
                )
              }
            />
          )}
          selectableRows={true}
          selectedRows={selectedRows}
          onRowSelectionChange={handleRowSelectionChange}
          onFilteredDataChange={setFilteredData}
        />
        </div>
      </MainCard>

      <DeleteSiteModal
        isOpen={isDeleteSiteModalOpen}
        onClose={handleCloseDeleteSiteModal}
        onConfirm={handleConfirmDeleteSite}
        sites={siteToDelete?.sites || []}
        loading={deleteSiteLoading}
      />

      <RenameSiteModal
        isOpen={isRenameSiteModalOpen}
        onClose={handleCloseRenameSiteModal}
        onConfirm={handleConfirmRenameSite}
        siteName={siteToRename?.siteName || ""}
        kitsaId={siteToRename?.kitsaId || ""}
        loading={renameSiteLoading}
      />

      <UpdateCoordsModal
        isOpen={isUpdateCoordsModalOpen}
        onClose={handleCloseUpdateCoordsModal}
        onConfirm={handleConfirmUpdateCoords}
        currentLatitude={siteToUpdateCoords?.latitude || ""}
        currentLogitude={siteToUpdateCoords?.longitude || ""}
        kitsaId={siteToUpdateCoords?.kitsaId || ""}
        loading={updateCoordsLoading}
      />

      <UpdateLocationModal
        isOpen={isUpdateLocationModalOpen}
        onClose={handleCloseUpdateLocationModal}
        onConfirm={handleConfirmUpdateLocation}
        currentLocation={
          siteToUpdateLocation || {
            address: "",
            address2: "",
            city: "",
            state: "",
            zip: "",
            country: "",
          }
        }
        kitsaId={siteToUpdateLocation?.kitsaId || ""}
        loading={updateLocationLoading}
      />

      <MergeSitesModal
        isOpen={isMergeSitesModalOpen}
        onClose={handleCloseMergeSitesModal}
        onConfirm={handleConfirmMergeSites}
        sites={sitesToMerge?.sites || []} // Pass sites instead of siteIds
        loading={mergeSitesLoading}
      />

      <AddSitesToOrgModal
        isOpen={isAddSitesToOrgModalOpen}
        onClose={handleCloseAddSitesToOrgModal}
        onConfirm={handleConfirmAddSitesToOrg}
        allOrgs={allOrgs}
        sites={sitesToAddToOrg?.sites || []} // Pass sites instead of siteIds
        loading={addSitesToOrgLoading}
      />

      <AddBulkTagsModal
        isOpen={isAddBulkTagsModalOpen}
        onClose={handleCloseAddBulkTagsModal}
        onConfirm={handleConfirmAddBulkTags}
        sites={sitesToAddBulkTags?.sites || []}
        availableTags={availableTags || []}
        loading={addBulkTagsLoading}
      />

      <AddBulkSiteGroupsModal
        isOpen={isAddBulkSiteGroupsModalOpen}
        onClose={() => {
          setIsAddBulkSiteGroupsModalOpen(false);
          setSitesToAddBulkSiteGroups(null);
        }}
        onConfirm={handleConfirmAddSiteGroups}
        sites={sitesToAddBulkSiteGroups?.sites || []}
        availableSiteGroups={availableSiteGroups || []}
        loading={addBulkSiteGroupsLoading}
      />

      <RemoveSitesFromOrgModal
        isOpen={isRemoveSitesFromOrgModalOpen}
        onClose={handleCloseRemoveSitesFromOrgModal}
        onConfirm={handleConfirmRemoveSitesFromOrg}
        sites={sitesToRemoveFromOrg?.sites || []}
        loading={removeSitesFromOrgLoading}
      />

      <RemoveBulkTagsModal
        isOpen={isRemoveBulkTagsModalOpen}
        onClose={handleCloseRemoveBulkTagsModal}
        onConfirm={handleConfirmRemoveBulkTags}
        sites={sitesToRemoveBulkTags?.sites || []}
        loading={removeBulkTagsLoading}
      />

      <RemoveBulkSiteGroupsModal
        isOpen={isRemoveBulkSiteGroupsModalOpen}
        onClose={() => {
          setIsRemoveBulkSiteGroupsModalOpen(false);
          setSitesToRemoveBulkSiteGroups(null);
        }}
        onConfirm={handleConfirmRemoveSiteGroups}
        sites={sitesToRemoveBulkSiteGroups?.sites || []}
        loading={removeBulkSiteGroupsLoading}
      />

      <AddBulkAffiliatedGroupsModal
        isOpen={isAddBulkAffiliatedGroupsModalOpen}
        onClose={() => {
          setIsAddBulkAffiliatedGroupsModalOpen(false);
          setSitesToAddBulkAffiliatedGroups(null);
        }}
        onConfirm={handleConfirmAddAffiliatedGroups}
        sites={sitesToAddBulkAffiliatedGroups?.sites || []}
        availableAffiliatedGroups={availableAffiliatedGroups}
        loading={addBulkAffiliatedGroupsLoading}
      />

      <RemoveBulkAffiliatedGroupsModal
        isOpen={isRemoveBulkAffiliatedGroupsModalOpen}
        onClose={() => {
          setIsRemoveBulkAffiliatedGroupsModalOpen(false);
          setSitesToRemoveBulkAffiliatedGroups(null);
        }}
        onConfirm={handleConfirmRemoveAffiliatedGroups}
        sites={sitesToRemoveBulkAffiliatedGroups?.sites || []}
        loading={removeBulkAffiliatedGroupsLoading}
      />

      <AddBulkTeamMembersModal
        isOpen={isAddBulkTeamMembersModalOpen}
        onClose={() => {
          setIsAddBulkTeamMembersModalOpen(false);
          setSitesToAddBulkTeamMembers(null);
        }}
        onConfirm={handleConfirmAddTeamMembers}
        sites={sitesToAddBulkTeamMembers?.sites || []}
        users={kitsaUsers}
        loading={addBulkTeamMembersLoading}
      />

      <RemoveBulkTeamMembersModal
        isOpen={isRemoveBulkTeamMembersModalOpen}
        onClose={() => {
          setIsRemoveBulkTeamMembersModalOpen(false);
          setSitesToRemoveBulkTeamMembers(null);
        }}
        onConfirm={handleConfirmRemoveTeamMembers}
        sites={sitesToRemoveBulkTeamMembers?.sites || []}
        loading={removeBulkTeamMembersLoading}
      />

      <CreateSiteModal
        isOpen={isNewSiteModalOpen}
        onClose={handleCloseNewSiteModal}
        onSave={handleCreateSite}
        loading={newSiteLoading}
      />
    </>
  );
});

export default MainTab;
