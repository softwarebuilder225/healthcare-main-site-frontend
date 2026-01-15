"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  DeleteOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

import ActionCell from "@/components/ui/table/cell/ActionCell";
import Table from "@/components/ui/table/Table";
import { FilterField } from "@/types";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { ActiveOrgUser } from "@/types/user";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ProfileImage from "@/components/ui/ProfileImage";
import { ProtocolTeamMember } from "@/types/protocol-agent";
import {
  adminGetTeamMembers,
  adminAddTeamMembers,
  adminUpdateTeamMembers,
  adminDeleteTeamMembers,
} from "@/app/api/kitsa-admin/manage/my-trials";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import NewProtocolMemberModal from "@/components/ui/protocols/NewProtocolMemberModal";
import EditProtocolMemberModal from "@/components/ui/protocols/EditProtocolMemberModal";

export default function TrialMembersPage({
  params,
}: {
  params: { orgId: number; trialId: number };
}) {
  const FILTERS_STORAGE_KEY = "my-trial-members-table-filters";
  const { orgId, trialId } = params;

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

  const [trialMembers, setTrialMembers] = useState<ProtocolTeamMember[]>([]);
  const [curMember, setCurMember] = useState<ProtocolTeamMember | null>(null);
  const [filteredTrialMembers, setFilteredTrialMembers] = useState<
    ProtocolTeamMember[]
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

  const applyMemberFilter = () => {
    const keywordFilter = filters.find((value) => value.key == "keyword");
    const roleFilter = filters.find((value) => value.key == "role");
    const keywordFilterResult =
      keywordFilter && !!keywordFilter.value
        ? trialMembers.filter(
          (member) =>
            member.role
              .toLowerCase()
              .indexOf(keywordFilter.value.toLowerCase()) >= 0 ||
            (member.created_at || "")
              .toLowerCase()
              .indexOf(keywordFilter.value.toLowerCase()) >= 0
        )
        : trialMembers;
    if (roleFilter && !!roleFilter.value.length) {
      setFilteredTrialMembers(
        keywordFilterResult.filter(
          (member) => member.role.indexOf(roleFilter.value) >= 0
        )
      );
    } else {
      setFilteredTrialMembers(keywordFilterResult);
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
    applyMemberFilter();
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        value: f.type === "text" ? "" : [],
      }))
    );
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
              f.type === "checkbox" || f.type === "autocomplete" ? [] : "",
          }
          : f
      )
    );
  };

  const deleteMemberHandler = async () => {
    if (!curMember) return;
    setIsDeleting(true);
    try {
      await adminDeleteTeamMembers(orgId, trialId, [curMember.user_id]);
      setTrialMembers(
        trialMembers.filter((member) => member.user_id !== curMember.user_id)
      );
      showSuccessToast(
        `${curMember.user_id}(${curMember.role}) was deleted successfully.`
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to delete user.");
    } finally {
      setShowDeleteModal(false);
      setIsDeleting(false);
    }
  };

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

  const buttons = [
    {
      onClick: () => {
        setShowNewModal(true);
      },
      ariaLabel: "add-trial-member",
      title: "Add New Member",
      variant: "secondary" as const,
    },
  ];

  useEffect(() => {
    getOrgUsers({
      page: 0,
      limit: 100,
      org_id: orgId,
      kitsa_admin: true,
    }).then(({ data }) => {
      const { organizations = [] } = data;
      if (organizations.length === 0) {
        showErrorToast("The organization has no member yet.");
        return;
      }
      const curOrg = organizations[0];
      const users = curOrg.users || [];
      setPagination((p) => ({
        ...p,
        total: users.length,
      }));
      setOrgMembers(users);
    });
  }, []);

  useEffect(() => {
    setFilteredTrialMembers(trialMembers);
  }, [trialMembers]);

  const retrieveTrialMembers = useCallback(() => {
    setLoading(true);
    adminGetTeamMembers(orgId, trialId)
      .then(({ team_members }) => {
        setTrialMembers(team_members || []);
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to fetch trial members");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [trialId]);

  useEffect(() => {
    retrieveTrialMembers();
  }, [trialId]);

  const columns = [
    {
      label: "User",
      accessor: "user_id",
      sortable: true,
      renderCell: (row: ProtocolTeamMember) => (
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
      renderCell: (row: ProtocolTeamMember) => {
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
      renderCell: (row: ProtocolTeamMember) => {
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
      renderCell: (row: ProtocolTeamMember) => {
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
                ariaLabel: "trial-member-delete",
                disabled: loading,
              },
            ]}
          />
        );
      },
    },
  ];

  const createTrialMemberHandler = async (data: any) => {
    setIsSaving(true);
    try {
      await adminAddTeamMembers(orgId, trialId, [data]);
      retrieveTrialMembers();
      setShowNewModal(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to create trial member");
    } finally {
      setIsSaving(false);
    }
  };

  const updateTrialMemberHandler = async (data: any) => {
    if (!curMember) return;
    setIsSaving(true);
    try {
      await adminUpdateTeamMembers(orgId, trialId, [
        { user_id: curMember.user_id, ...data },
      ]);
      retrieveTrialMembers();
      showSuccessToast("Successfully updated.");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update trial member.");
    } finally {
      setIsSaving(false);
      setShowEditModal(false);
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">Trial Member Management</h2>
        <p className="text-sm text-gray-600 mt-1">
          Manage members who have access to this trial.
        </p>
      </div>
      <div className="flex-1 min-h-0">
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
        {curMember && (
          <>
            <ConfirmModal
              isOpen={showDeleteModal}
              onClose={() => setShowDeleteModal(false)}
              title="Confirm to delete the member"
              description={`Are you sure to delete ${curMember?.details?.name || curMember.user_id
                }(${curMember.role})?`}
              loading={isDeleting}
              onConfirm={deleteMemberHandler}
            />
            <EditProtocolMemberModal
              isOpen={showEditModal}
              onClose={() => setShowEditModal(false)}
              protocolMember={curMember}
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
    </div>
  );
}
