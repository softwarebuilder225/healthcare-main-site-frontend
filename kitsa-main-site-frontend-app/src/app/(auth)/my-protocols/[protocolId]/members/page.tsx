"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
import ProfileImage from "@/components/ui/ProfileImage";
import {
  NewProtocolMemberFormData,
  ProtocolDetails,
  ProtocolTeamMember,
  UpdateProtocolMemberFormData,
} from "@/types/protocol-agent";
import {
  createProtocolMember,
  deleteProtocolMember,
  updateProtocolMember,
  myProtocolsDetail,
} from "@/app/api/my-protocols";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import NewProtocolMemberModal from "@/components/ui/protocols/NewProtocolMemberModal";
import EditProtocolMemberModal from "@/components/ui/protocols/EditProtocolMemberModal";
import { UserOrg } from "@/types/auth";

export default function ProtocolMembersPage() {
  const params = useParams();
  const FILTERS_STORAGE_KEY = "my-protocol-members-table-filters";
  const { protocolId } = params;

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [protocolInfo, setProtocolInfo] = useState<ProtocolDetails | null>(
    null
  );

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

  const [protocolMembers, setProtocolMembers] = useState<ProtocolTeamMember[]>(
    []
  );
  const [curMember, setCurMember] = useState<ProtocolTeamMember | null>(null);
  const [filteredProtocolMembers, setFilteredProtocolMembers] = useState<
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
        ? protocolMembers.filter(
            (member) =>
              member.role
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0 ||
              (member.created_at || "")
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0
          )
        : protocolMembers;
    if (roleFilter && !!roleFilter.value.length) {
      setFilteredProtocolMembers(
        keywordFilterResult.filter(
          (member) => member.role.indexOf(roleFilter.value) >= 0
        )
      );
    } else {
      setFilteredProtocolMembers(keywordFilterResult);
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
    deleteProtocolMember({
      protocol_id: protocolId,
      user_ids: [curMember.user_id],
    })
      .then(({ deleted_members: deletedMembers }) => {
        setProtocolMembers(
          protocolMembers.filter(
            (member) =>
              !deletedMembers
                .map((item: any) => item?.user_id)
                .includes(member.user_id)
          )
        );
        showSuccessToast(
          `${curMember.user_id}(${curMember.role}) was deleted successfully.`
        );
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to delete user.");
      })
      .finally(() => {
        setShowDeleteModal(false);
        setIsDeleting(false);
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
      ariaLabel: "add-protocol-member",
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
    }).then(({ data }) => {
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
    });
  }, []);

  useEffect(() => {
    setFilteredProtocolMembers(protocolMembers);
  }, [protocolMembers]);

  const retrieveProtocolDetails = useCallback(() => {
    setLoading(true);
    myProtocolsDetail({ protocol_id: protocolId })
      .then((response) => {
        setProtocolInfo(response);
        setProtocolMembers(response?.team_members || []);
      })
      .catch((err) => {
        console.error(err);
        showErrorToast(err?.message || "Failed to fetch protocol details");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [protocolId]);

  useEffect(() => {
    retrieveProtocolDetails();
  }, [protocolId]);

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: `Manage Protocol Members`,
    },
  ];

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
    data: NewProtocolMemberFormData
  ) => {
    setIsSaving(true);
    createProtocolMember({ protocol_id: protocolId, team_members: [data] })
      .then(({ added_members: newMembers }) => {
        setProtocolMembers((prev) => [...prev, ...newMembers]);
        setShowNewModal(false);
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to create protocol Member");
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const updateProtocolMemberHandler = async (
    data: UpdateProtocolMemberFormData
  ) => {
    if (!curMember) return;

    setIsSaving(true);

    updateProtocolMember({
      protocol_id: protocolId,
      team_members: [{ user_id: curMember.user_id, ...data }],
    })
      .then((response) => {
        const { updated_members: updatedMembers } = response;

        setProtocolMembers(
          protocolMembers.map((member) =>
            updatedMembers
              .map((item: any) => item?.user_id)
              .includes(member.user_id)
              ? updatedMembers.find(
                  (item: any) => item?.user_id === member.user_id
                )
              : member
          )
        );
        showSuccessToast("Successfully updated.");
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to update protocol member.");
      })
      .finally(() => {
        setIsSaving(false);
        setShowEditModal(false);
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
          id={"my-protocol-members-table"}
          columns={columns}
          data={filteredProtocolMembers}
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
            description={`Are you sure to delete ${curMember.user_id}(${curMember.role})?`}
            loading={isDeleting}
            onConfirm={deleteMemberHandler}
          />
          <EditProtocolMemberModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            protocolMember={curMember}
            onSave={updateProtocolMemberHandler}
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
            !protocolMembers
              .map((item) => item.user_id)
              .includes(member.user_id)
        )}
        onSave={createProtocolMemberHandler}
      />
    </div>
  );
}
