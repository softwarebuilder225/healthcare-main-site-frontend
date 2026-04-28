"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  UserOutlined,
  TeamOutlined,
  CheckOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  adminListTrialUsers,
  adminListTeams,
  adminCreateTeam,
  adminUpdateTeam,
  adminDeleteTeam,
  adminAddTeamMember,
  adminRemoveTeamMember,
  adminGetPermissionsScope,
  adminSetPermissions,
  adminRemoveTrialUser,
} from "@/app/api/kitsa-admin/manage/my-trials";
import type { PermissionComponent } from "@/app/api/kitsa-admin/manage/my-trials";
import type { ApiUser, ApiTeamMember, ApiTeam, ScopeComponent, PermissionLevel } from "../../../../../../../types/my-trial-manage";
import { UserAvatar } from "@/components/ui/Avatar";
import UsersTab from "./tabs/Users";
import TeamsTab from "./tabs/Teams";
import AddUserModal from "./tabs/AddUserModal";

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
    className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${checked ? colorClass : "border-border"
      }`}
    aria-pressed={checked}
  >
    {checked ? (
      <CheckOutlined className={`text-[8px] ${iconClass ?? "text-primary"}`} />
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

  // ── Teams state ───────────────────────────────────────────────────────────
  const [teams, setTeams] = useState<ApiTeam[]>([]);
  const [isTeamsLoading, setIsTeamsLoading] = useState(false);
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<ApiTeam | null>(null);
  const [isDeletingTeam, setIsDeletingTeam] = useState(false);
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [addingMemberId, setAddingMemberId] = useState<string | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);

  // ── Add/remove user state ─────────────────────────────────────────────────
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);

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

  const selectedUser = users.find(
    (u) => u.user_id === selectedUserId && u.org_id === selectedUserOrgId
  );
  const selectedTeam = teams.find((t) => t.id === selectedTeamId);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSelectUser = (user: ApiUser) => {
    setSelectedUserId(user.user_id);
    setSelectedUserOrgId(user.org_id);
    setSelectedTeamId(null);
    loadPermissions({ target_user_id: user.user_id, target_org_id: user.org_id });
  };

  const handleSelectTeam = (team: ApiTeam) => {
    if (selectedTeamId === team.id) return;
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

  const handleUpdateTeamName = async (teamId: number, name: string) => {
    if (!trialId) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      await adminUpdateTeam(teamId, trialId, { name: trimmed });
      showSuccessToast("Team updated successfully");
      await loadTeams();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update team");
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

  const handleUserAdded = async () => {
    showSuccessToast("User added");
    await loadUsers();
  };

  const handleRemoveUser = async (user: ApiUser) => {
    if (!trialId) return;
    const key = `${user.user_id}:${user.org_id}`;
    setRemovingUserId(key);
    try {
      await adminRemoveTrialUser(trialId, user.user_id, user.org_id);
      showSuccessToast("User removed");
      if (selectedUserId === user.user_id && selectedUserOrgId === user.org_id) {
        setSelectedUserId(null);
        setSelectedUserOrgId(null);
        setPendingComponents([]);
      }
      await loadUsers();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to remove user");
    } finally {
      setRemovingUserId(null);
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
        <div className="w-full lg:w-[360px] rounded-2xl border border-border bg-card p-4 shadow-sm">
          {/* Tab switcher */}
          <div className="flex items-center gap-2 rounded-lg bg-background p-1">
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
                ? "bg-card text-primary shadow-sm"
                : "text-foreground"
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
                ? "bg-card text-primary shadow-sm"
                : "text-foreground"
                }`}
            >
              <TeamOutlined className="mr-2" /> Teams
            </button>
          </div>

          {activeTab === "users" ? (
            <UsersTab
              users={users}
              isUsersLoading={isUsersLoading}
              selectedUserId={selectedUserId}
              selectedUserOrgId={selectedUserOrgId}
              onSelectUser={handleSelectUser}
              removingUserId={removingUserId}
              onRemoveUser={handleRemoveUser}
              onOpenAddModal={() => setIsAddUserModalOpen(true)}
            />
          ) : (
            <TeamsTab
              teams={teams}
              isTeamsLoading={isTeamsLoading}
              selectedTeamId={selectedTeamId}
              onSelectTeam={handleSelectTeam}
              onUpdateTeamName={handleUpdateTeamName}
              showAddMembers={showAddMembers}
              setShowAddMembers={setShowAddMembers}
              addingMemberId={addingMemberId}
              removingMemberId={removingMemberId}
              onAddMember={handleAddMemberToTeam}
              onRemoveMember={handleRemoveMemberFromTeam}
              creatingTeam={creatingTeam}
              setCreatingTeam={setCreatingTeam}
              newTeamName={newTeamName}
              setNewTeamName={setNewTeamName}
              isCreatingTeam={isCreatingTeam}
              onCreateTeam={handleCreateTeam}
              onRequestDeleteTeam={setTeamToDelete}
            />
          )}
        </div>

        {/* ── Right panel – Permissions ────────────────────────────────────── */}
        <div className="flex-1 rounded-2xl border border-border bg-card shadow-sm">
          {selectedUser || selectedTeam ? (
            <div className="flex h-full flex-col">
              {/* Header */}
              <div className="border-b border-border p-4">
                <div className="flex items-center gap-3">
                  {selectedUser ? (
                    <UserAvatar
                      isAuthenticated={true}
                      user={{
                        image: selectedUser.profile_photo_thumbnail_url,
                        name: selectedUser.name || selectedUser.full_name,
                      }}
                      size="lg"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-600 flex-shrink-0">
                      <TeamOutlined />
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      {selectedUser
                        ? selectedUser.name || selectedUser.full_name || `User ${selectedUser.user_id}`
                        : selectedTeam?.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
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
                <div className="text-sm font-semibold text-foreground mb-3">
                  Permissions by Scope
                </div>

                {isPermissionsLoading ? (
                  <div className="flex justify-center py-12">
                    <Spin size="large" />
                  </div>
                ) : pendingComponents.length === 0 ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    No components found for this trial
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-lg border border-border">
                    <div className="grid grid-cols-[1fr_repeat(4,80px)] items-center bg-background px-4 py-2 text-xs font-semibold text-foreground">
                      <div>ELEMENT</div>
                      <div className="text-center">VIEW</div>
                      <div className="text-center">MEMBER</div>
                      <div className="text-center">ADMIN</div>
                      <div className="text-center text-red-500">DENY</div>
                    </div>
                    <div className="divide-y divide-border">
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
                              <FileTextOutlined className="text-muted-foreground" />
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
                                      : "border-primary bg-primary/5"
                                  }
                                  iconClass={
                                    level === "deny" ? "text-red-500" : "text-primary"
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
              <div className="flex items-center justify-end gap-3 border-t border-border px-4 py-3">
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
            <div className="flex h-full items-center justify-center p-8 text-sm text-muted-foreground">
              Select a user or team to manage permissions
            </div>
          )}
        </div>
      </div>

      {/* Add user modal */}
      <AddUserModal
        isOpen={isAddUserModalOpen}
        trialId={trialId}
        onClose={() => setIsAddUserModalOpen(false)}
        onSuccess={handleUserAdded}
      />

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
