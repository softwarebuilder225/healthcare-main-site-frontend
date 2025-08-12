"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  LoadingOutlined,
  SearchOutlined,
  UserOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  TeamOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { ActiveOrgUser, ProtocolMember } from "@/types/user";
import { ProtocolDetails } from "@/types/protocol-agent";
import { myProtocolsDetail } from "@/app/api/my-protocols";
import { getActiveOrgUsers } from "@/app/api/kitsa-admin/org";

export default function ProtocolMembersPage() {
  const router = useRouter();
  const params = useParams();
  const { protocolId } = params;

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [bulkAction, setBulkAction] = useState<string>("");
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);

  const [protocolInfo, setProtocolInfo] = useState<ProtocolDetails | null>(
    null
  );

  // Mock data - Replace with actual API call results
  const [orgMembers, setOrgMembers] = useState<ActiveOrgUser[]>([]);
  const [members, setMembers] = useState<ActiveOrgUser[]>([]);

  // Mock protocol members data
  const [protocolMembers, setProtocolMembers] = useState<ProtocolMember[]>([
    { member_id: 1 },
    { member_id: 3 },
    { member_id: 5 },
    { member_id: 7 },
  ]);

  useEffect(() => {
    getActiveOrgUsers().then(({ data }) => {
      const users: ActiveOrgUser[] = data.users || [];

      setOrgMembers(users);
      setMembers(users);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    myProtocolsDetail({ protocol_id: protocolId })
      .then((response) => {
        setProtocolInfo(response);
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
    // Filter members based on search and role
    let filteredMembers = orgMembers;

    if (searchQuery) {
      filteredMembers = filteredMembers.filter(
        (member) =>
          member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedRole !== "all") {
      filteredMembers = filteredMembers.filter(
        (member) => member.role === selectedRole
      );
    }

    setMembers(filteredMembers);
  }, [searchQuery, selectedRole, orgMembers]);

  const handleToggleAccess = async (
    memberId: number,
    currentAccess: boolean
  ) => {
    try {
      setIsSaving(true);
      const member = members.find((m) => m.member_id === memberId);

      if (currentAccess) {
        // Revoke access
        // await revokeProtocolAccess(protocolId, memberId);
        setProtocolMembers(
          protocolMembers.filter((member) => member.member_id !== memberId)
        );
        showSuccessToast(`Access revoked for ${member?.name}`);
      } else {
        // Grant access
        // await grantProtocolAccess(protocolId, memberId);
        setProtocolMembers([...protocolMembers, { member_id: memberId }]);
        showSuccessToast(`Access granted to ${member?.name}`);
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update access permissions");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedMembers.length === 0) return;

    try {
      setIsSaving(true);
      const action = bulkAction === "grant" ? "granted" : "revoked";

      // In real implementation, you would make API calls here
      // for (const memberId of selectedMembers) {
      //   if (bulkAction === "grant") {
      //     await grantProtocolAccess(protocolId, memberId);
      //   } else {
      //     await revokeProtocolAccess(protocolId, memberId);
      //   }
      // }

      // Update local state
      if (action === "granted") {
        setProtocolMembers([
          ...protocolMembers,
          ...selectedMembers
            .filter(
              (memberId) =>
                !protocolMembers
                  .map(({ member_id }) => member_id)
                  .includes(memberId)
            )
            .map((memberId) => ({ member_id: memberId })),
        ]);
      } else {
        setProtocolMembers(
          protocolMembers.filter(
            ({ member_id }) => !selectedMembers.includes(member_id)
          )
        );
      }

      setSelectedMembers([]);

      showSuccessToast(
        `Access ${action} for ${selectedMembers.length} members`
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to perform bulk action");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectMember = (memberId: number) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSelectAll = () => {
    if (selectedMembers.length === members.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(members.map((m) => m.member_id));
    }
  };

  const hasAccess = (orgMember: ActiveOrgUser): boolean => {
    return protocolMembers
      .map(({ member_id }) => member_id)
      .includes(orgMember.member_id);
  };

  const uniqueRoles = Array.from(new Set(orgMembers.map((m) => m.role)));
  const accessCount = members.filter((m) => hasAccess(m)).length;
  const totalCount = members.length;

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: `Protocol Feasibility (${protocolId})`,
      to: `/my-protocols/protocol-feasibility/${protocolId}`,
    },
    { title: "Manage Members" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {loading || !protocolInfo ? (
          <Spin size="large" />
        ) : (
          <>
            {/* Page Title */}
            <div className="mb-6">
              <h1 className="text-xl font-semibold text-gray-900 mb-2">
                Protocol Access Management
              </h1>
              <div className="text-sm text-gray-600">
                <p className="font-medium">{protocolInfo.trial_title}</p>
                <p>
                  Trial ID: {protocolInfo.trial_id} •{" "}
                  {protocolInfo.protocol_version_name}
                </p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <MainCard className="p-4" border={true}>
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <TeamOutlined className="text-blue-600 text-xl" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalCount}
                    </p>
                    <p className="text-sm text-gray-600">Total Members</p>
                  </div>
                </div>
              </MainCard>

              <MainCard className="p-4" border={true}>
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <CheckCircleOutlined className="text-green-600 text-xl" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {accessCount}
                    </p>
                    <p className="text-sm text-gray-600">With Access</p>
                  </div>
                </div>
              </MainCard>

              <MainCard className="p-4" border={true}>
                <div className="flex items-center gap-3">
                  <div className="bg-red-100 p-2 rounded-lg">
                    <CloseCircleOutlined className="text-red-600 text-xl" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalCount - accessCount}
                    </p>
                    <p className="text-sm text-gray-600">No Access</p>
                  </div>
                </div>
              </MainCard>
            </div>

            {/* Filters and Search */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Search */}
                <div className="md:col-span-6">
                  <TextField
                    placeholder="Search members by name, email, or department..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    variant="primary"
                    className="w-full"
                    // startIcon={<SearchOutlined />}
                  />
                </div>

                {/* Role Filter */}
                <div className="md:col-span-3">
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="all">All Roles</option>
                    {uniqueRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Bulk Actions */}
                <div className="md:col-span-3 flex gap-2">
                  <select
                    value={bulkAction}
                    onChange={(e) => setBulkAction(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={selectedMembers.length === 0}
                  >
                    <option value="">Bulk Actions</option>
                    <option value="grant">Grant Access</option>
                    <option value="revoke">Revoke Access</option>
                  </select>
                  <Button
                    variant="primary"
                    title="Apply"
                    size="small"
                    onClick={handleBulkAction}
                    disabled={
                      !bulkAction || selectedMembers.length === 0 || isSaving
                    }
                    endIcon={isSaving ? <LoadingOutlined /> : null}
                  />
                </div>
              </div>
            </div>

            {/* Members Table */}
            <MainCard className="overflow-hidden" border={true}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={
                            selectedMembers.length === members.length &&
                            members.length > 0
                          }
                          onChange={handleSelectAll}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                        Member
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                        Role
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                        Access
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {members.map((member: ActiveOrgUser) => (
                      <tr key={member.member_id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedMembers.includes(member.member_id)}
                            onChange={() =>
                              handleSelectMember(member.member_id)
                            }
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <UserOutlined className="text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {member.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-900">
                            {member.role}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              hasAccess(member)
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {hasAccess(member) ? (
                              <>
                                <CheckCircleOutlined className="mr-1" />
                                Access
                              </>
                            ) : (
                              <>
                                <CloseCircleOutlined className="mr-1" />
                                No Access
                              </>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <Button
                            className={
                              hasAccess(member)
                                ? "bg-red-100 text-red-800"
                                : "bg-green-100 text-green-800"
                            }
                            title={hasAccess(member) ? "Revoke" : "Grant"}
                            size="small"
                            onClick={() =>
                              handleToggleAccess(
                                member.member_id,
                                hasAccess(member)
                              )
                            }
                            disabled={isSaving}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {members.length === 0 && (
                  <div className="text-center py-12">
                    <UserOutlined className="text-gray-300 text-4xl mb-4" />
                    <p className="text-gray-500">
                      No members found matching your search criteria
                    </p>
                  </div>
                )}
              </div>
            </MainCard>

            {/* Selected Members Summary */}
            {selectedMembers.length > 0 && (
              <div className="fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg">
                <p className="text-sm font-medium">
                  {selectedMembers.length} member(s) selected
                </p>
              </div>
            )}
          </>
        )}
      </MainCard>
    </div>
  );
}
