"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  UserOutlined,
  TeamOutlined,
  SearchOutlined,
  PlusOutlined,
  CloseOutlined,
  CheckOutlined,
  FileTextOutlined,
  LoadingOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  adminListTrialUsers,
  adminListTeams,
  adminCreateTeam,
  adminDeleteTeam,
  adminAddTeamMember,
  adminRemoveTeamMember,
  adminGetPermissionsScope,
  adminSetPermissions,
} from "@/app/api/kitsa-admin/manage/my-trials";
import type { PermissionComponent } from "@/app/api/kitsa-admin/manage/my-trials";

// ── Types ─────────────────────────────────────────────────────────────────────

type ApiUser = {
  id: number;
  user_id: number;
  org_id: number;
  name?: string;
  full_name?: string;
  initials?: string;
  email?: string;
  org_name?: string;
  profile_photo_thumbnail_url?: string | null;
  role?: string;
  is_owner?: boolean;
  added_at?: string;
};

type ApiTeamMember = {
  id?: number;
  user_id: number;
  org_id: number;
  name?: string;
  full_name?: string;
  initials?: string;
  email?: string;
  org_name?: string;
  profile_photo_thumbnail_url?: string | null;
  added_at?: string;
};

type ApiTeam = {
  id: number;
  name: string;
  description?: string;
  members: ApiTeamMember[];
};

type ScopeComponent = {
  component_type: "trial" | "module" | "deliverable" | "section";
  component_id: number;
  component_name: string;
  parent_id: number | null;
  depth: number;
  access_level: "view" | "member" | "admin" | "deny" | null;
};

type PermissionLevel = "view" | "member" | "admin" | "deny";

// ── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(name?: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

// ── Avatar ───────────────────────────────────────────────────────────────────

const Avatar = ({
  photoUrl,
  initials,
  name,
  size = "md",
  colorClass = "bg-blue-100 text-blue-600",
}: {
  photoUrl?: string | null;
  initials?: string;
  name?: string;
  size?: "sm" | "md" | "lg";
  colorClass?: string;
}) => {
  const dim = size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-11 w-11 text-sm" : "h-10 w-10 text-sm";
  const label = initials || getInitials(name);
  return photoUrl ? (
    <img
      src={photoUrl}
      alt={name || ""}
      className={`${dim} rounded-full object-cover flex-shrink-0`}
    />
  ) : (
    <div className={`${dim} flex items-center justify-center rounded-full font-semibold flex-shrink-0 ${colorClass}`}>
      {label}
    </div>
  );
};

// ── PermissionCheck ───────────────────────────────────────────────────────────

const PermissionCheck = ({
  checked,
  colorClass,
  iconClass,
  onClick,
}: {
  checked: boolean;
  colorClass: string;
  iconClass?: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${checked ? colorClass : "border-gray-300"
      }`}
    aria-pressed={checked}
  >
    {checked ? (
      <CheckOutlined className={`text-[8px] ${iconClass ?? "text-blue-600"}`} />
    ) : null}
  </button>
);

// ── AccessTab ─────────────────────────────────────────────────────────────────

export default function AccessTab() {
  const params = useParams();
  const trialId = Number(
    Array.isArray(params.trialId) ? params.trialId[0] : params.trialId
  );

  // Guard against stale async responses when selections change rapidly
  const permissionsReqId = useRef(0);

  // ── Users state ───────────────────────────────────────────────────────────
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");

  // ── Teams state ───────────────────────────────────────────────────────────
  const [teams, setTeams] = useState<ApiTeam[]>([]);
  const [isTeamsLoading, setIsTeamsLoading] = useState(false);
  const [teamSearch, setTeamSearch] = useState("");
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<ApiTeam | null>(null);
  const [isDeletingTeam, setIsDeletingTeam] = useState(false);
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [addingMemberId, setAddingMemberId] = useState<string | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);

  // ── Selection + tab state ─────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<"users" | "teams">("users");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUserOrgId, setSelectedUserOrgId] = useState<number | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);

  // ── Permissions state ─────────────────────────────────────────────────────
  const [pendingComponents, setPendingComponents] = useState<ScopeComponent[]>([]);
  const [isPermissionsLoading, setIsPermissionsLoading] = useState(false);
  const [isSavingPermissions, setIsSavingPermissions] = useState(false);

  // ── Data loaders ──────────────────────────────────────────────────────────

  const loadUsers = useCallback(async () => {
    if (!trialId) return;
    setIsUsersLoading(true);
    try {
      const data = await adminListTrialUsers(trialId);
      setUsers(Array.isArray(data?.users) ? data.users : []);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load users");
    } finally {
      setIsUsersLoading(false);
    }
  }, [trialId]);

  const loadTeams = useCallback(async () => {
    if (!trialId) return;
    setIsTeamsLoading(true);
    try {
      const data = await adminListTeams(trialId, true);
      const teamsList = Array.isArray(data?.teams)
        ? data.teams
        : Array.isArray(data)
          ? data
          : [];
      setTeams(
        teamsList.map((t: any) => ({
          id: t.id ?? t.team_id,
          name: t.name,
          description: t.description,
          members: Array.isArray(t.members) ? t.members : [],
        }))
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load teams");
    } finally {
      setIsTeamsLoading(false);
    }
  }, [trialId]);

  const loadPermissions = useCallback(
    async (options: {
      target_user_id?: number;
      target_org_id?: number;
      target_team_id?: number;
    }) => {
      if (!trialId) return;
      const reqId = ++permissionsReqId.current;
      setIsPermissionsLoading(true);
      setPendingComponents([]);
      try {
        const data = await adminGetPermissionsScope(trialId, options);
        // Discard if a newer request was already started
        if (reqId !== permissionsReqId.current) return;
        const raw = Array.isArray(data?.components) ? data.components : [];
        const pendingCopy: ScopeComponent[] = raw.map((c: any) => ({ ...c }));
        setPendingComponents(pendingCopy);
      } catch (err: any) {
        if (reqId !== permissionsReqId.current) return;
        showErrorToast(err?.message || "Failed to load permissions");
      } finally {
        if (reqId === permissionsReqId.current) setIsPermissionsLoading(false);
      }
    },
    [trialId]
  );

  useEffect(() => {
    loadUsers();
    loadTeams();
  }, [loadUsers, loadTeams]);

  // ── Derived ───────────────────────────────────────────────────────────────

  const filteredUsers = useMemo(() => {
    const kw = userSearch.toLowerCase().trim();
    if (!kw) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(kw) ||
        u.full_name?.toLowerCase().includes(kw) ||
        u.email?.toLowerCase().includes(kw) ||
        u.org_name?.toLowerCase().includes(kw)
    );
  }, [userSearch, users]);

  const filteredTeams = useMemo(() => {
    const kw = teamSearch.toLowerCase().trim();
    if (!kw) return teams;
    return teams.filter((t) => t.name.toLowerCase().includes(kw));
  }, [teamSearch, teams]);

  const selectedUser = users.find(
    (u) => u.user_id === selectedUserId && u.org_id === selectedUserOrgId
  );
  const selectedTeam = teams.find((t) => t.id === selectedTeamId);

  const availableTeamMembers = useMemo(() => {
    if (!selectedTeam) return [];
    const memberKeys = new Set(
      selectedTeam.members.map((m) => `${m.user_id}:${m.org_id}`)
    );
    return users.filter((u) => !memberKeys.has(`${u.user_id}:${u.org_id}`));
  }, [selectedTeam, users]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSelectUser = (user: ApiUser) => {
    setSelectedUserId(user.user_id);
    setSelectedUserOrgId(user.org_id);
    setSelectedTeamId(null);
    loadPermissions({ target_user_id: user.user_id, target_org_id: user.org_id });
  };

  const handleSelectTeam = (team: ApiTeam) => {
    setSelectedTeamId(team.id);
    setSelectedUserId(null);
    setSelectedUserOrgId(null);
    setShowAddMembers(false);
    loadPermissions({ target_team_id: team.id });
  };

  const handleCreateTeam = async () => {
    if (!newTeamName.trim() || !trialId) return;
    setIsCreatingTeam(true);
    try {
      await adminCreateTeam(trialId, newTeamName.trim());
      showSuccessToast("Team created successfully");
      setNewTeamName("");
      setCreatingTeam(false);
      await loadTeams();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to create team");
    } finally {
      setIsCreatingTeam(false);
    }
  };

  const handleConfirmDeleteTeam = async () => {
    if (!teamToDelete || !trialId) return;
    setIsDeletingTeam(true);
    try {
      await adminDeleteTeam(teamToDelete.id, trialId);
      showSuccessToast("Team deleted successfully");
      if (selectedTeamId === teamToDelete.id) {
        setSelectedTeamId(null);
        setPendingComponents([]);
      }
      setTeamToDelete(null);
      await loadTeams();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to delete team");
    } finally {
      setIsDeletingTeam(false);
    }
  };

  const handleAddMemberToTeam = async (user: ApiUser) => {
    if (!selectedTeam || !trialId) return;
    const key = `${user.user_id}:${user.org_id}`;
    setAddingMemberId(key);
    try {
      await adminAddTeamMember(selectedTeam.id, trialId, user.user_id, user.org_id);
      showSuccessToast("Member added");
      await loadTeams();
      setShowAddMembers(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to add member");
    } finally {
      setAddingMemberId(null);
    }
  };

  const handleRemoveMemberFromTeam = async (member: ApiTeamMember) => {
    if (!selectedTeam || !trialId) return;
    const key = `${member.user_id}:${member.org_id}`;
    setRemovingMemberId(key);
    try {
      await adminRemoveTeamMember(selectedTeam.id, trialId, member.user_id, member.org_id);
      showSuccessToast("Member removed");
      await loadTeams();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to remove member");
    } finally {
      setRemovingMemberId(null);
    }
  };

  const updatePermission = (
    componentType: ScopeComponent["component_type"],
    componentId: number,
    level: PermissionLevel
  ) => {
    setPendingComponents((prev) =>
      prev.map((c) => {
        if (c.component_type !== componentType || c.component_id !== componentId) return c;
        return { ...c, access_level: c.access_level === level ? null : level };
      })
    );
  };

  const handleCancelPermissions = () => {
    setSelectedUserId(null);
    setSelectedUserOrgId(null);
    setSelectedTeamId(null);
    setPendingComponents([]);
  };

  const handleSavePermissions = async () => {
    if (!trialId) return;
    const options = selectedUser
      ? { target_user_id: selectedUser.user_id, target_org_id: selectedUser.org_id }
      : selectedTeam
        ? { target_team_id: selectedTeam.id }
        : null;
    if (!options) return;

    const components: PermissionComponent[] = pendingComponents.map((c) => ({
      component_type: c.component_type,
      component_id: c.component_id,
      access_level: c.access_level,
      parent_id: c.parent_id,
    }));
    // Snapshot current pending state before async call to avoid stale closure
    const savedSnapshot: ScopeComponent[] = pendingComponents.map((c) => ({ ...c }));

    setIsSavingPermissions(true);
    try {
      await adminSetPermissions(trialId, components, options);
      showSuccessToast("Permissions saved successfully");
      setPendingComponents(savedSnapshot.map((c) => ({ ...c })));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save permissions");
    } finally {
      setIsSavingPermissions(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="flex flex-col lg:flex-row gap-4">
        {/* ── Left panel ──────────────────────────────────────────────────── */}
        <div className="w-full lg:w-[360px] rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          {/* Tab switcher */}
          <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab("users");
                setSelectedTeamId(null);
                setSelectedUserId(null);
                setSelectedUserOrgId(null);
                setPendingComponents([]);
              }}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${activeTab === "users"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-700"
                }`}
            >
              <UserOutlined className="mr-2" /> Users
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("teams");
                setSelectedUserId(null);
                setSelectedUserOrgId(null);
                setSelectedTeamId(null);
                setPendingComponents([]);
              }}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${activeTab === "teams"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-700"
                }`}
            >
              <TeamOutlined className="mr-2" /> Teams
            </button>
          </div>

          {/* Search */}
          <div className="mt-4">
            <TextField
              placeholder={activeTab === "users" ? "Search users..." : "Search teams..."}
              value={activeTab === "users" ? userSearch : teamSearch}
              onChange={(e) =>
                activeTab === "users"
                  ? setUserSearch(e.target.value)
                  : setTeamSearch(e.target.value)
              }
              variant="primary"
              className="w-full"
              icon={<SearchOutlined />}
            />
          </div>

          {/* Users list */}
          {activeTab === "users" ? (
            <div className="mt-4 flex flex-col gap-2">
              {isUsersLoading ? (
                <div className="flex justify-center py-8">
                  <Spin />
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="py-6 text-center text-sm text-gray-400">
                  {users.length === 0
                    ? "No users have trial access yet"
                    : "No users match your search"}
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <button
                    key={`${user.user_id}:${user.org_id}`}
                    type="button"
                    onClick={() => handleSelectUser(user)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition ${selectedUserId === user.user_id && selectedUserOrgId === user.org_id
                      ? "border-blue-200 bg-blue-50"
                      : "border-transparent hover:bg-gray-50"
                      }`}
                  >
                    <Avatar
                      photoUrl={user.profile_photo_thumbnail_url}
                      initials={user.initials}
                      name={user.name || user.full_name}
                      size="md"
                    />
                    <div>
                      <div className="text-sm font-semibold text-gray-900">
                        {user.name || user.full_name || `User ${user.user_id}`}
                      </div>
                      <div className="text-xs text-gray-500">
                        {user.org_name || user.email || `Org ${user.org_id}`}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : (
            /* Teams list */
            <div className="mt-4 flex flex-col gap-2">
              {isTeamsLoading ? (
                <div className="flex justify-center py-8">
                  <Spin />
                </div>
              ) : (
                <>
                  {filteredTeams.length === 0 && !creatingTeam && (
                    <div className="py-6 text-center text-sm text-gray-400">
                      {teams.length === 0 ? "No teams yet" : "No teams match your search"}
                    </div>
                  )}

                  {filteredTeams.map((team) => (
                    <div key={team.id} className="flex flex-col gap-2">
                      <div
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2 transition ${selectedTeamId === team.id
                          ? "border-blue-200 bg-blue-50"
                          : "border-transparent hover:bg-gray-50"
                          }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectTeam(team)}
                          className="flex flex-1 items-center gap-3 text-left"
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-600">
                            <TeamOutlined />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              {team.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {team.members.length} member
                              {team.members.length !== 1 ? "s" : ""}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTeamToDelete(team)}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-red-200 text-red-400 hover:border-red-400 hover:text-red-600"
                        >
                          <DeleteOutlined className="text-[10px]" />
                        </button>
                      </div>

                      {selectedTeamId === team.id && (
                        <div className="ml-3 border-l border-gray-200 pl-4">
                          {team.members.map((member) => {
                            const memberKey = `${member.user_id}:${member.org_id}`;
                            const isRemoving = removingMemberId === memberKey;
                            return (
                              <div
                                key={memberKey}
                                className="flex items-center justify-between py-1"
                              >
                                <div className="flex items-center gap-2">
                                  <Avatar
                                    photoUrl={member.profile_photo_thumbnail_url}
                                    initials={member.initials}
                                    name={member.name || member.full_name}
                                    size="sm"
                                  />
                                  <div>
                                    <div className="text-xs font-medium text-gray-700">
                                      {member.name || member.full_name || `User ${member.user_id}`}
                                    </div>
                                    {member.email && (
                                      <div className="text-[10px] text-gray-400">{member.email}</div>
                                    )}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={isRemoving}
                                  onClick={() => handleRemoveMemberFromTeam(member)}
                                  className="flex h-4 w-4 items-center justify-center rounded-full border border-red-300 text-red-500 disabled:opacity-40 mr-4"
                                >
                                  {isRemoving ? (
                                    <LoadingOutlined className="text-[8px]" />
                                  ) : (
                                    <CloseOutlined className="text-[8px]" />
                                  )}
                                </button>
                              </div>
                            );
                          })}

                          <button
                            type="button"
                            onClick={() => setShowAddMembers((prev) => !prev)}
                            className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-blue-600"
                          >
                            <PlusOutlined className="px-2" />Add Member
                          </button>

                          {showAddMembers && (
                            <div className="mt-2 space-y-2 rounded-lg bg-gray-50 px-3 py-2">
                              {availableTeamMembers.length === 0 ? (
                                <p className="text-xs text-gray-400">No users available</p>
                              ) : (
                                availableTeamMembers.map((user) => {
                                  const key = `${user.user_id}:${user.org_id}`;
                                  const isAdding = addingMemberId === key;
                                  return (
                                    <button
                                      key={key}
                                      type="button"
                                      disabled={isAdding}
                                      onClick={() => handleAddMemberToTeam(user)}
                                      className="flex items-center gap-2 text-xs text-gray-700 disabled:opacity-40 w-full"
                                    >
                                      {isAdding ? (
                                        <LoadingOutlined className="text-[8px]" />
                                      ) : (
                                        <PlusOutlined className="text-[8px] text-blue-500" />
                                      )}
                                      <div className="text-left">
                                        <div className="text-xs font-medium text-gray-700">
                                          {user.name || user.full_name || `User ${user.user_id}`}
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="mt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setCreatingTeam(true)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-blue-600"
                    >
                      <PlusOutlined /> Create New Team
                    </button>
                  </div>

                  {creatingTeam && (
                    <div className="mt-3 flex w-full items-center gap-2">
                      <div className="flex-1">
                        <TextField
                          placeholder="Team name"
                          value={newTeamName}
                          onChange={(e) => setNewTeamName(e.target.value)}
                          variant="primary"
                          className="w-full"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          title={isCreatingTeam ? "Adding..." : "Add"}
                          variant="secondary"
                          onClick={handleCreateTeam}
                          disabled={isCreatingTeam}
                          endIcon={
                            isCreatingTeam ? (
                              <Spin size="small" color="white" />
                            ) : undefined
                          }
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setCreatingTeam(false);
                            setNewTeamName("");
                          }}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <CloseOutlined />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* ── Right panel – Permissions ────────────────────────────────────── */}
        <div className="flex-1 rounded-2xl border border-gray-200 bg-white shadow-sm">
          {selectedUser || selectedTeam ? (
            <div className="flex h-full flex-col">
              {/* Header */}
              <div className="border-b border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  {selectedUser ? (
                    <Avatar
                      photoUrl={selectedUser.profile_photo_thumbnail_url}
                      initials={selectedUser.initials}
                      name={selectedUser.name || selectedUser.full_name}
                      size="lg"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-600 flex-shrink-0">
                      <TeamOutlined />
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {selectedUser
                        ? selectedUser.name || selectedUser.full_name || `User ${selectedUser.user_id}`
                        : selectedTeam?.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {selectedUser
                        ? [selectedUser.role, selectedUser.email, selectedUser.org_name]
                          .filter(Boolean)
                          .join(" · ") || `Org ${selectedUser.org_id}`
                        : `${selectedTeam?.members.length ?? 0} member${selectedTeam?.members.length !== 1 ? "s" : ""
                        }`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Permissions table */}
              <div className="flex-1 overflow-auto p-4">
                <div className="text-sm font-semibold text-gray-900 mb-3">
                  Permissions by Scope
                </div>

                {isPermissionsLoading ? (
                  <div className="flex justify-center py-12">
                    <Spin size="large" />
                  </div>
                ) : pendingComponents.length === 0 ? (
                  <div className="py-8 text-center text-sm text-gray-400">
                    No components found for this trial
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-lg border border-gray-200">
                    <div className="grid grid-cols-[1fr_repeat(4,80px)] items-center bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-700">
                      <div>ELEMENT</div>
                      <div className="text-center">VIEW</div>
                      <div className="text-center">MEMBER</div>
                      <div className="text-center">ADMIN</div>
                      <div className="text-center text-red-500">DENY</div>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {pendingComponents.map((scope) => (
                        <div
                          key={`${scope.component_type}:${scope.component_id}`}
                          className="grid grid-cols-[1fr_repeat(4,80px)] items-center px-4 py-3"
                        >
                          <div
                            className={`flex items-center gap-2 text-sm ${scope.component_type === "trial" ||
                              scope.component_type === "module"
                              ? "font-semibold"
                              : "font-normal"
                              }`}
                            style={{ paddingLeft: `${scope.depth * 20}px` }}
                          >
                            {scope.component_type === "trial" ? (
                              <FileTextOutlined className="text-gray-500" />
                            ) : null}
                            <span>{scope.component_name}</span>
                          </div>
                          {(["view", "member", "admin", "deny"] as PermissionLevel[]).map(
                            (level) => (
                              <div key={level} className="flex justify-center">
                                <PermissionCheck
                                  checked={scope.access_level === level}
                                  colorClass={
                                    level === "deny"
                                      ? "border-red-400 bg-red-50"
                                      : "border-blue-500 bg-blue-50"
                                  }
                                  iconClass={
                                    level === "deny" ? "text-red-500" : "text-blue-600"
                                  }
                                  onClick={() =>
                                    updatePermission(scope.component_type, scope.component_id, level)
                                  }
                                />
                              </div>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-4 py-3">
                <Button
                  title="Cancel"
                  variant="primary"
                  onClick={handleCancelPermissions}
                  disabled={isSavingPermissions}
                />
                <Button
                  title={isSavingPermissions ? "Saving..." : "Save Permissions"}
                  variant="secondary"
                  onClick={handleSavePermissions}
                  disabled={isSavingPermissions || isPermissionsLoading}
                  endIcon={
                    isSavingPermissions ? (
                      <Spin size="small" color="white" />
                    ) : undefined
                  }
                />
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-sm text-gray-500">
              Select a user or team to manage permissions
            </div>
          )}
        </div>
      </div>

      {/* Delete team confirm modal */}
      {teamToDelete && (
        <ConfirmModal
          isOpen={Boolean(teamToDelete)}
          onClose={() => {
            if (!isDeletingTeam) setTeamToDelete(null);
          }}
          onConfirm={handleConfirmDeleteTeam}
          title="Confirm to delete"
          description={
            <>
              Are you sure you want to delete the team <b>{teamToDelete.name}</b>? This
              action cannot be undone.
            </>
          }
          loading={isDeletingTeam}
          confirmText={isDeletingTeam ? "Deleting..." : "Delete"}
          confirmLoadingEndIcon={<Spin size="small" color="white" />}
          cancelText="Cancel"
        />
      )}
    </>
  );
}
