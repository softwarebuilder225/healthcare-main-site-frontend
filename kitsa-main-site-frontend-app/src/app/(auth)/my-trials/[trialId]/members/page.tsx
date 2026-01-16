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
import ConfirmModal from "@/components/ui/ConfirmModal";
import ProfileImage from "@/components/ui/ProfileImage";
import { ActiveOrgUser } from "@/types/user";
import { getCustomerOrgUsers } from "@/app/api/organization";
import { useAuth } from "@/components/contexts/AuthContext";

// Reuse existing modals and form types
import NewProtocolMemberModal from "@/components/ui/protocols/NewProtocolMemberModal";
import EditProtocolMemberModal from "@/components/ui/protocols/EditProtocolMemberModal";
import {
  NewProtocolMemberFormData,
  UpdateProtocolMemberFormData,
} from "@/types/protocol-agent";

import {
  getTeamMembers,
  addTeamMembers,
  updateTeamMembers,
  deleteSingleTeamMember,
} from "@/app/api/my-trials/apb";

// Local type for My Trial team members
type MyTrialTeamMember = {
  user_id: number;
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
  created_at?: string;
  details?: {
    name?: string;
    email?: string;
    profile_photo_thumbnail_url?: string;
  };
};

export default function MyTrialMembersPage() {
  const { user } = useAuth();
  const params = useParams();
  const FILTERS_STORAGE_KEY = "my-trial-members-table-filters";
  const trialId = params.trialId as string;
  const numericTrialId = Number(trialId);

  const currentUserId = user?.id ? Number(user.id) : NaN;

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [orgMembers, setOrgMembers] = useState<ActiveOrgUser[]>([]);
  const [search, setSearch] = useState("");

  const [trialMembers, setTrialMembers] = useState<MyTrialTeamMember[]>([]);
  const [curMember, setCurMember] = useState<MyTrialTeamMember | null>(null);
  const [filteredTrialMembers, setFilteredTrialMembers] = useState<
    MyTrialTeamMember[]
  >([]);

  // If we can identify the current user, lock down actions unless they can_manage_team
  const [canManageTeam, setCanManageTeam] = useState(true);

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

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

  const applyMemberFilter = () => {
    const keywordFilter = filters.find((value) => value.key === "keyword");
    const roleFilter = filters.find((value) => value.key === "role");

    let base = trialMembers;

    if (keywordFilter && keywordFilter.value) {
      const kw = String(keywordFilter.value).toLowerCase();
      base = base.filter(
        (member) =>
          member.role.toLowerCase().includes(kw) ||
          (member.details?.name || "").toLowerCase().includes(kw) ||
          (member.details?.email || "").toLowerCase().includes(kw)
      );
    }

    if (roleFilter && roleFilter.value) {
      const rv = String(roleFilter.value);
      base = base.filter((member) => member.role.includes(rv));
    }

    setFilteredTrialMembers(base);
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    applyMemberFilter();
    setLoading(false);
  };

  const handleResetFilters = async () => {
    const resetFilters = defaultFilters.map((f) => ({
      ...f,
      value: f.type === "text" ? "" : [],
    }));
    setFilters(resetFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    applyMemberFilter();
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

  const deleteMemberHandler = async () => {
    if (!curMember) return;

    setIsDeleting(true);
    try {
      await deleteSingleTeamMember(numericTrialId, curMember.user_id);
      showSuccessToast(
        `${curMember.user_id} (${curMember.role}) was deleted successfully.`
      );
      await retrieveTrialMembers();
    } catch (err: any) {
      console.error(err?.message || "Failed to delete member.");
      showErrorToast(err?.message || "Failed to delete member.");
    } finally {
      setShowDeleteModal(false);
      setIsDeleting(false);
    }
  };

  const buttons = [
    {
      onClick: () => {
        setShowNewModal(true);
      },
      ariaLabel: "add-trial-member",
      title: "Add New Member",
      disabled: !canManageTeam,
    },
  ];

  // Load organization users for the add-member modal
  useEffect(() => {
    getCustomerOrgUsers({
      page: 0,
      limit: 100,
    })
      .then(({ data: { users } }) => {
        setOrgMembers(users);
      })
      .catch((err) => {
        console.error(err?.message || "Failed to load organization users");
      });
  }, []);

  useEffect(() => {
    setFilteredTrialMembers(trialMembers);
  }, [trialMembers]);

  // Keep pagination total in sync
  useEffect(() => {
    setPagination((p) => ({ ...p, total: filteredTrialMembers.length }));
  }, [filteredTrialMembers.length]);

  const retrieveTrialMembers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getTeamMembers(numericTrialId);
      // Accept either { team_members: [...] } or raw array
      const members: MyTrialTeamMember[] = Array.isArray(response)
        ? response
        : response?.team_members || [];
      setTrialMembers(members);
      setFilteredTrialMembers(members);

      if (Number.isFinite(currentUserId)) {
        const me = members.find((m) => m.user_id === currentUserId);
        setCanManageTeam(me?.can_manage_team === true);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch team members");
      showErrorToast(err?.message || "Failed to fetch team members");
    } finally {
      setLoading(false);
    }
  }, [numericTrialId, currentUserId]);

  useEffect(() => {
    retrieveTrialMembers();
  }, [retrieveTrialMembers]);

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    { title: String(trialId), to: `/my-trials/${trialId}/deliverables` },
    { title: "Manage Team Members" },
  ];

  const columns = [
    {
      label: "User",
      accessor: "user_id",
      sortable: true,
      renderCell: (row: MyTrialTeamMember) => (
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
      renderCell: (row: MyTrialTeamMember) =>
        row.can_edit ? (
          <CheckCircleOutlined className="text-[#1890ff]" />
        ) : (
          <CloseCircleOutlined className="text-[#EF4444]" />
        ),
    },
    {
      label: "Can manage team",
      accessor: "can_manage_team",
      renderCell: (row: MyTrialTeamMember) =>
        row.can_manage_team ? (
          <CheckCircleOutlined className="text-[#1890ff]" />
        ) : (
          <CloseCircleOutlined className="text-[#EF4444]" />
        ),
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: MyTrialTeamMember) => {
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
                disabled: loading || !canManageTeam,
                title: !canManageTeam
                  ? "You do not have permission to manage team members"
                  : "Edit Member",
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
                disabled: loading || !canManageTeam,
                title: !canManageTeam
                  ? "You do not have permission to manage team members"
                  : "Delete Member",
              },
            ]}
          />
        );
      },
    },
  ];

  const createTrialMemberHandler = async (data: NewProtocolMemberFormData) => {
    setIsSaving(true);
    try {
      await addTeamMembers(numericTrialId, [data]);
      showSuccessToast("Member added successfully.");
      setShowNewModal(false);
      await retrieveTrialMembers();
    } catch (err: any) {
      console.error(err?.message || "Failed to add member");
      showErrorToast(err?.message || "Failed to add member");
    } finally {
      setIsSaving(false);
    }
  };

  const updateTrialMemberHandler = async (
    data: UpdateProtocolMemberFormData
  ) => {
    if (!curMember) return;
    setIsSaving(true);
    try {
      await updateTeamMembers(
        numericTrialId,
        trialMembers.map((member) =>
          member.user_id === curMember.user_id
            ? { user_id: member.user_id, ...data }
            : {
              user_id: member.user_id,
              role: member.role,
              can_edit: member.can_edit,
              can_manage_team: member.can_manage_team,
            }
        )
      );
      showSuccessToast("Member updated successfully.");
      setShowEditModal(false);
      await retrieveTrialMembers();
    } catch (err: any) {
      console.error(err?.message || "Failed to update member");
      showErrorToast(err?.message || "Failed to update member");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <Table
          id={"my-trial-members-table"}
          columns={columns}
          data={filteredTrialMembers}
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
            onClose={() => setShowDeleteModal(false)}
            title="Confirm to delete the member"
            description={`Are you sure you want to delete ${curMember.user_id} (${curMember.role})?`}
            loading={isDeleting}
            onConfirm={deleteMemberHandler}
          />
          <EditProtocolMemberModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            protocolMember={curMember as any}
            onSave={updateTrialMemberHandler}
          />
        </>
      )}

      <NewProtocolMemberModal
        isOpen={showNewModal}
        onClose={() => {
          setShowNewModal(false);
        }}
        loading={isSaving}
        orgUsers={orgMembers.filter(
          (member) =>
            !trialMembers.map((item) => item.user_id).includes(member.user_id)
        )}
        onSave={createTrialMemberHandler}
      />
    </div>
  );
}
