"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  DeleteOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Table from "@/components/ui/table/Table";
import { FilterField } from "@/types";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { ActiveOrgUser } from "@/types/user";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  NewSiteSelectionMemberFormData,
  SiteSelectionTeamMember,
  UpdateSiteSelectionMemberFormData,
} from "@/types/site-agent";
import {
  addSiteSelectionTeamMembers,
  deleteSiteSelectionTeamMembers,
  updateSiteSelectionTeamMembers,
  getSiteSelectionTeamMembers,
} from "@/app/api/site-selection";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import NewSiteSelectionMemberModal from "@/components/ui/site-selection/NewSiteSelectionMemberModal";
import EditSiteSelectionMemberModal from "@/components/ui/site-selection/EditSiteSelectionMemberModal";
import { UserOrg } from "@/types/auth";
import ProfileImage from "@/components/ui/ProfileImage";

export default function SiteSelectionMembersPage() {
  const FILTERS_STORAGE_KEY = "site-selection-members-table-filters";
  const { uqId: siteSelectionId } = useParams();

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [orgMembers, setOrgMembers] = useState<ActiveOrgUser[]>([]);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  const [members, setMembers] = useState<SiteSelectionTeamMember[]>([]);
  const [curMember, setCurMember] = useState<SiteSelectionTeamMember | null>(
    null
  );
  const [filteredMembers, setFilteredMembers] = useState<
    SiteSelectionTeamMember[]
  >([]);

  const defaultFilters: FilterField[] = [
    {
      key: "keyword",
      label: "Keyword",
      chipLabel: "Keyword",
      type: "text" as const,
      value: "",
    },
    {
      key: "role",
      label: "Role",
      chipLabel: "Role",
      type: "text" as const,
      value: "",
    },
  ];

  const applyMemberFilter = (isReset: boolean = false) => {
    // If resetting, show all members without filtering
    if (isReset) {
      setFilteredMembers(members);
      return;
    }

    const keywordFilter = filters.find((value) => value.key == "keyword");
    const roleFilter = filters.find((value) => value.key == "role");
    const keywordFilterResult =
      keywordFilter && !!keywordFilter.value
        ? members.filter(
            (member) =>
              member.role
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0 ||
              (member.details?.name || "")
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0 ||
              (member.details?.email || "")
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0 ||
              (member.created_at || "")
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0
          )
        : members;
    if (roleFilter && !!roleFilter.value.length) {
      setFilteredMembers(
        keywordFilterResult.filter(
          (member) => member.role.indexOf(roleFilter.value) >= 0
        )
      );
    } else {
      setFilteredMembers(keywordFilterResult);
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
    applyMemberFilter(false); // Pass isReset = false
    setLoading(false);
  };

  const handleResetFilters = async () => {
    // Reset filters to default values
    const resetFilters = defaultFilters.map((defaultFilter) => {
      const currentFilter = filters.find((f) => f.key === defaultFilter.key);
      return {
        ...defaultFilter,
        // Preserve the options if any
        options: currentFilter?.options || defaultFilter.options || [],
      };
    });

    setFilters(resetFilters);
    setSearch("");

    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(resetFilters));
    }

    setLoading(true);
    applyMemberFilter(true); // Pass isReset = true
    setLoading(false);
  };

  const handleRemoveFilter = async (key: string) => {
    const newFilters = filters.map((f) =>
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
    );
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }

    // Auto-apply filter changes
    setLoading(true);
    applyMemberFilter(false); // Pass isReset = false
    setLoading(false);
  };

  const deleteMemberHandler = async () => {
    if (!curMember) return;

    setIsDeleting(true);
    deleteSiteSelectionTeamMembers({
      site_selection_id: parseInt(siteSelectionId as string),
      user_ids: [curMember.user_id],
    })
      .then(({ deleted_members: deletedMembers }) => {
        setMembers(
          members.filter(
            (member) =>
              !deletedMembers
                .map((item: any) => item?.user_id)
                .includes(member.user_id)
          )
        );
        showSuccessToast(
          `${curMember.details?.name || curMember.user_id} (${
            curMember.role
          }) was deleted successfully.`
        );
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to delete user.");
      })
      .finally(() => {
        setShowDeleteModal(false);
        setIsDeleting(false);
        setCurMember(null);
      });
  };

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

  const buttons = [
    {
      onClick: () => {
        setShowNewModal(true);
      },
      ariaLabel: "add-site-selection-member",
      title: "Add New Member",
    },
  ];

  useEffect(() => {
    const activeOrganization: UserOrg | null = localStorage.getItem(
      "active-org"
    )
      ? JSON.parse(localStorage.getItem("active-org") || "{}")
      : null;

    getOrgUsers({
      page: 0,
      limit: 100,
      org_uq_id: activeOrganization ? activeOrganization.org_uq_id : undefined,
      kitsa_admin: true,
    })
      .then(({ data }) => {
        const { organizations = [] } = data;
        const curOrg = organizations.find(
          (org: any) => org?.org_id === activeOrganization?.id
        );

        if (!curOrg) {
          showErrorToast("Invalid organization.");
          return;
        }

        const users = curOrg.users || [];
        setPagination((p) => ({
          ...p,
          total: users.length,
        }));

        setOrgMembers(users);
      })
      .catch((err) => {
        console.error(err);
        showErrorToast(err?.message || "Failed to fetch organization users");
      });
  }, []);

  useEffect(() => {
    setFilteredMembers(members);
  }, [members]);

  const retrieveProtocolDetails = useCallback(() => {
    setLoading(true);
    getSiteSelectionTeamMembers(parseInt(siteSelectionId as string))
      .then((response) => {
        setMembers(response?.team_members || []);
        setPagination((p) => ({
          ...p,
          total: response?.team_members?.length || 0,
        }));
      })
      .catch((err) => {
        console.error(err);
        showErrorToast(
          err?.message || "Failed to fetch site selection team members"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [siteSelectionId]);

  useEffect(() => {
    if (siteSelectionId) {
      retrieveProtocolDetails();
    }
  }, [siteSelectionId, retrieveProtocolDetails]);

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: `Manage Site Selection Members`,
    },
  ];

  const columns = [
    {
      label: "User",
      accessor: "details",
      sortable: true,
      renderCell: (row: SiteSelectionTeamMember) => (
        <div className="flex items-center gap-3">
          <ProfileImage
            src={
              row.details?.profile_photo_thumbnail_url || "/images/profile.png"
            }
            alt={row.details?.name || "User"}
            className="w-8 h-8 rounded-full object-cover border"
          />
          <div>
            <div className="font-medium text-gray-900">
              {row.details?.name || "—"}
            </div>
            <div className="text-xs text-gray-500">
              {row.details?.email || "—"}
            </div>
          </div>
        </div>
      ),
    },
    {
      label: "Role",
      accessor: "role",
      sortable: true,
    },
    {
      label: "Can edit",
      accessor: "can_edit",
      renderCell: (row: SiteSelectionTeamMember) => {
        if (row.can_edit) {
          return <CheckCircleOutlined className="text-[#1890ff]" />;
        } else {
          return <CloseCircleOutlined className="text-[#EF4444]" />;
        }
      },
    },
    {
      label: "Can manage team",
      accessor: "can_manage_team",
      renderCell: (row: SiteSelectionTeamMember) => {
        if (row.can_manage_team) {
          return <CheckCircleOutlined className="text-[#1890ff]" />;
        } else {
          return <CloseCircleOutlined className="text-[#EF4444]" />;
        }
      },
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: SiteSelectionTeamMember) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: <EditOutlined className="text-[#1890ff]" />,
                onClick: () => {
                  setCurMember(row);
                  setShowEditModal(true);
                },
                ariaLabel: "member-edit",
                disabled: loading,
              },
              {
                icon: loading ? (
                  <Spin size="small" />
                ) : (
                  <DeleteOutlined className="text-[#EF4444]" />
                ),
                onClick: () => {
                  setCurMember(row);
                  setShowDeleteModal(true);
                },
                ariaLabel: "member-delete",
                disabled: loading,
              },
            ]}
          />
        );
      },
    },
  ];

  const createProtocolMemberHandler = async (
    data: NewSiteSelectionMemberFormData
  ) => {
    setIsSaving(true);
    addSiteSelectionTeamMembers({
      site_selection_id: parseInt(siteSelectionId as string),
      team_members: [
        {
          user_id: data.user_id,
          role: data.role,
          can_edit: data.can_edit,
          can_manage_team: data.can_manage_team,
        },
      ],
    })
      .then(({ added_members: newMembers }) => {
        setShowNewModal(false);
        showSuccessToast("Successfully added new member.");
        retrieveProtocolDetails();
      })
      .catch((err) => {
        showErrorToast(
          err?.message || "Failed to create site-selection member"
        );
        throw err; // Re-throw to let modal handle it
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const updateMemberHandler = async (
    data: UpdateSiteSelectionMemberFormData
  ) => {
    if (!curMember) return;

    setIsSaving(true);

    updateSiteSelectionTeamMembers({
      site_selection_id: parseInt(siteSelectionId as string),
      team_members: [
        {
          user_id: curMember.user_id,
          role: data.role,
          can_edit: data.can_edit,
          can_manage_team: data.can_manage_team,
        },
      ],
    })
      .then((response) => {
        const { updated_members: updatedMembers } = response;

        setMembers(
          members.map((member) => {
            const updatedMember = updatedMembers.find(
              (item: any) => item?.user_id === member.user_id
            );

            if (updatedMember) {
              // Merge updated data with existing member to preserve details
              return {
                ...member,
                ...updatedMember,
                details: member.details, // Preserve the details field
              };
            }

            return member;
          })
        );
        showSuccessToast("Successfully updated.");
        setShowEditModal(false);
        setCurMember(null);
      })
      .catch((err) => {
        showErrorToast(
          err?.message || "Failed to update site-selection member."
        );
        throw err;
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <Table
          id={"site-selection-members-table"}
          columns={columns}
          data={filteredMembers}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          buttons={buttons}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>
      {curMember && (
        <>
          <ConfirmModal
            isOpen={showDeleteModal}
            onClose={() => {
              setShowDeleteModal(false);
              setCurMember(null);
            }}
            title="Confirm to delete the member"
            description={
              <>
                Are you sure you want to remove{" "}
                <span className="font-medium">
                  {curMember.details?.name || curMember.user_id} (
                  {curMember.role})
                </span>{" "}
                from the team?
              </>
            }
            loading={isDeleting}
            onConfirm={deleteMemberHandler}
          />
          <EditSiteSelectionMemberModal
            isOpen={showEditModal}
            isSaving={isSaving}
            onClose={() => {
              setShowEditModal(false);
              setCurMember(null);
            }}
            member={curMember}
            onSave={updateMemberHandler}
          />
        </>
      )}
      <NewSiteSelectionMemberModal
        isOpen={showNewModal}
        onClose={() => {
          setShowNewModal(false);
        }}
        loading={isSaving}
        orgUsers={orgMembers.filter(
          (member) =>
            !members.map((item) => item.user_id).includes(member.user_id)
        )}
        onSave={createProtocolMemberHandler}
      />
    </div>
  );
}
