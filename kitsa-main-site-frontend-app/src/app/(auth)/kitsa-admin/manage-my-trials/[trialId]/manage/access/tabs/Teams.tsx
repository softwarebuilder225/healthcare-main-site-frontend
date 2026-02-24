"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  SearchOutlined,
  PlusOutlined,
  CloseOutlined,
  TeamOutlined,
  DeleteOutlined,
  LoadingOutlined,
  EditOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { UserAvatar } from "@/components/ui/Avatar";
import { showErrorToast } from "@/components/ui/Toast";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import type { ApiUser, ApiTeamMember, ApiTeam } from "@/types/my-trial-manage";

type OrgWithUsers = {
  org_id: number | string;
  name: string;
  users: {
    user_id: number;
    name?: string;
    full_name?: string;
    email?: string;
    profile_photo_thumbnail_url?: string | null;
  }[];
};

type OrgUser = {
  user_id: number;
  org_id: number;
  org_name?: string;
  name?: string;
  full_name?: string;
  email?: string;
  profile_photo_thumbnail_url?: string | null;
};

type Props = {
  teams: ApiTeam[];
  isTeamsLoading: boolean;
  selectedTeamId: number | null;
  onSelectTeam: (team: ApiTeam) => void;
  onUpdateTeamName: (teamId: number, name: string) => Promise<void> | void;
  showAddMembers: boolean;
  setShowAddMembers: React.Dispatch<React.SetStateAction<boolean>>;
  addingMemberId: string | null;
  removingMemberId: string | null;
  onAddMember: (user: ApiUser) => void;
  onRemoveMember: (member: ApiTeamMember) => void;
  creatingTeam: boolean;
  setCreatingTeam: (v: boolean) => void;
  newTeamName: string;
  setNewTeamName: (v: string) => void;
  isCreatingTeam: boolean;
  onCreateTeam: () => void;
  onRequestDeleteTeam: (team: ApiTeam) => void;
};

export default function TeamsTab({
  teams,
  isTeamsLoading,
  selectedTeamId,
  onSelectTeam,
  onUpdateTeamName,
  showAddMembers,
  setShowAddMembers,
  addingMemberId,
  removingMemberId,
  onAddMember,
  onRemoveMember,
  creatingTeam,
  setCreatingTeam,
  newTeamName,
  setNewTeamName,
  isCreatingTeam,
  onCreateTeam,
  onRequestDeleteTeam,
}: Props) {
  const [teamSearch, setTeamSearch] = useState("");
  const [expandedTeamId, setExpandedTeamId] = useState<number | null>(null);
  const [addMemberSearch, setAddMemberSearch] = useState("");
  const [orgUsers, setOrgUsers] = useState<OrgUser[]>([]);
  const [isOrgUsersLoading, setIsOrgUsersLoading] = useState(false);
  const [orgUsersPage, setOrgUsersPage] = useState(0);
  const [orgUsersHasNext, setOrgUsersHasNext] = useState(false);
  const [isOrgUsersLoadingMore, setIsOrgUsersLoadingMore] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState<number | null>(null);
  const [editingTeamName, setEditingTeamName] = useState("");
  const [updatingTeamId, setUpdatingTeamId] = useState<number | null>(null);

  const filteredTeams = useMemo(() => {
    const kw = teamSearch.toLowerCase().trim();
    if (!kw) return teams;
    return teams.filter((t) => t.name.toLowerCase().includes(kw));
  }, [teamSearch, teams]);

  useEffect(() => {
    if (selectedTeamId !== null) {
      setExpandedTeamId(selectedTeamId);
    }
  }, [selectedTeamId]);

  const loadOrgUsers = useCallback(async (pageNum: number, append: boolean, keyword: string) => {
    if (append) {
      setIsOrgUsersLoadingMore(true);
    } else {
      setIsOrgUsersLoading(true);
    }
    try {
      const params: any = { page: pageNum, limit: 10, kitsa_admin: true };
      const trimmed = keyword.trim();
      if (trimmed) params.name = trimmed;
      const res = await getOrgUsers(params);
      const data = res?.data as {
        organizations?: OrgWithUsers[];
        pagination?: { has_next: boolean };
      };
      const organizations = Array.isArray(data?.organizations)
        ? data.organizations
        : [];
      const entries: OrgUser[] = [];
      for (const org of organizations) {
        if (org.org_id === "no_org") continue;
        const orgId =
          typeof org.org_id === "number" ? org.org_id : Number(org.org_id);
        if (!orgId) continue;
        for (const user of org.users || []) {
          entries.push({
            user_id: user.user_id,
            org_id: orgId,
            org_name: org.name,
            name: user.name,
            full_name: user.full_name,
            email: user.email,
            profile_photo_thumbnail_url: user.profile_photo_thumbnail_url,
          });
        }
      }
      const seen = new Set<string>();
      const deduped = entries.filter((e) => {
        const key = `${e.user_id}:${e.org_id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      setOrgUsers((prev) => (append ? [...prev, ...deduped] : deduped));
      setOrgUsersHasNext(Boolean(data?.pagination?.has_next));
      setOrgUsersPage(pageNum);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load users");
    } finally {
      if (append) {
        setIsOrgUsersLoadingMore(false);
      } else {
        setIsOrgUsersLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!showAddMembers) {
      setAddMemberSearch("");
      setOrgUsers([]);
      setOrgUsersPage(0);
      setOrgUsersHasNext(false);
      return;
    }
    const handle = setTimeout(() => {
      loadOrgUsers(0, false, addMemberSearch);
    }, 300);
    return () => clearTimeout(handle);
  }, [showAddMembers, addMemberSearch, loadOrgUsers]);

  const handleUsersScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (isOrgUsersLoading || isOrgUsersLoadingMore || !orgUsersHasNext) return;
    const target = event.currentTarget;
    const nearBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 8;
    if (nearBottom) {
      loadOrgUsers(orgUsersPage + 1, true, addMemberSearch);
    }
  };

  const handleTeamClick = (team: ApiTeam) => {
    setExpandedTeamId((prev) => (prev === team.id ? null : team.id));
    if (selectedTeamId !== team.id) {
      onSelectTeam(team);
    }
  };

  const startEditingTeam = (team: ApiTeam) => {
    setEditingTeamId(team.id);
    setEditingTeamName(team.name || "");
  };

  const cancelEditingTeam = () => {
    setEditingTeamId(null);
    setEditingTeamName("");
  };

  const saveEditingTeam = async (teamId: number) => {
    const trimmed = editingTeamName.trim();
    if (!trimmed) return;
    setUpdatingTeamId(teamId);
    try {
      await onUpdateTeamName(teamId, trimmed);
      setEditingTeamId(null);
      setEditingTeamName("");
    } finally {
      setUpdatingTeamId(null);
    }
  };

  return (
    <>
      <div className="mt-4">
        <TextField
          placeholder="Search teams..."
          value={teamSearch}
          onChange={(e) => setTeamSearch(e.target.value)}
          variant="primary"
          className="w-full"
          icon={<SearchOutlined />}
        />
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {isTeamsLoading ? (
          <div className="flex justify-center py-8">
            <Spin />
          </div>
        ) : (
          <>
            {filteredTeams.length === 0 && !creatingTeam && (
              <div className="py-6 text-center text-sm text-gray-400">
                {teams.length === 0
                  ? "No teams yet"
                  : "No teams match your search"}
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
                  {editingTeamId === team.id ? (
                    <div className="flex flex-1 items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-600">
                        <TeamOutlined />
                      </div>
                      <div className="flex-1">
                        <TextField
                          placeholder="Team name"
                          value={editingTeamName}
                          onChange={(e) => setEditingTeamName(e.target.value)}
                          variant="primary"
                          className="w-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleTeamClick(team)}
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
                  )}

                  {editingTeamId === team.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={updatingTeamId === team.id}
                        onClick={() => saveEditingTeam(team.id)}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-emerald-200 text-emerald-500 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40"
                      >
                        {updatingTeamId === team.id ? (
                          <LoadingOutlined className="text-[10px]" />
                        ) : (
                          <CheckOutlined className="text-[10px]" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={updatingTeamId === team.id}
                        onClick={cancelEditingTeam}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-red-200 text-red-400 hover:border-red-400 hover:text-red-600 disabled:opacity-40"
                      >
                        <CloseOutlined className="text-[10px]" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditingTeam(team)}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-blue-300 text-gray-400 hover:border-blue-600 hover:text-blue-600"
                      >
                        <EditOutlined className="text-[10px] text-blue-600" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDeleteTeam(team)}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-red-200 text-red-400 hover:border-red-400 hover:text-red-600"
                      >
                        <DeleteOutlined className="text-[10px]" />
                      </button>
                    </div>
                  )}
                </div>

                {expandedTeamId === team.id && (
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
                            <UserAvatar
                              isAuthenticated={true}
                              user={{
                                image: member.profile_photo_thumbnail_url,
                                name: member.name || member.full_name,
                              }}
                              size="sm"
                            />
                            <div>
                              <div className="text-xs font-medium text-gray-700">
                                {member.name ||
                                  member.full_name ||
                                  `User ${member.user_id}`}
                                {member.email ? (
                                  <span className="text-[10px] font-normal text-gray-400">{` (${member.email})`}</span>
                                ) : null}
                              </div>
                              <div className="text-[10px] text-gray-400">
                                {member.org_name || `Org ${member.org_id}`}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={isRemoving}
                            onClick={() => onRemoveMember(member)}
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
                      className="mt-2 inline-flex items-center text-xs font-medium text-blue-600"
                    >
                      <PlusOutlined className="px-2" />Add Member
                    </button>

                    {showAddMembers && (
                      <div className="mt-2 space-y-2 rounded-lg bg-gray-50 px-3 py-2">
                        <TextField
                          placeholder="Search users..."
                          value={addMemberSearch}
                          onChange={(e) => setAddMemberSearch(e.target.value)}
                          variant="primary"
                          className="w-full"
                          icon={<SearchOutlined />}
                        />

                        {isOrgUsersLoading ? (
                          <div className="flex justify-center py-2">
                            <Spin size="small" />
                          </div>
                        ) : (
                          <div
                            className="max-h-44 overflow-y-auto space-y-2 pr-1"
                            onScroll={handleUsersScroll}
                          >
                            {(() => {
                              const memberKeys = new Set(
                                team.members.map((m) => `${m.user_id}:${m.org_id}`)
                              );
                              const availableUsers = orgUsers.filter(
                                (u) => !memberKeys.has(`${u.user_id}:${u.org_id}`)
                              );
                              if (availableUsers.length === 0) {
                                return (
                                  <p className="text-xs text-gray-400">
                                    No users available
                                  </p>
                                );
                              }
                              return (
                                <>
                                  {availableUsers.map((user) => {
                                    const key = `${user.user_id}:${user.org_id}`;
                                    const isAdding = addingMemberId === key;
                                    return (
                                      <button
                                        key={key}
                                        type="button"
                                        disabled={isAdding}
                                        onClick={() => onAddMember(user as ApiUser)}
                                        className="flex items-center gap-2 text-xs text-gray-700 disabled:opacity-40 w-full"
                                      >
                                        {isAdding ? (
                                          <LoadingOutlined className="text-[8px]" />
                                        ) : (
                                          <PlusOutlined className="text-[8px] text-blue-700" />
                                        )}
                                        <div className="text-left">
                                          <div className="text-xs font-medium text-gray-700">
                                            {user.name ||
                                              user.full_name ||
                                              `User ${user.user_id}`} {user.email ? (
                                                <span className="text-gray-400">{`(${user.email})`}</span>
                                              ) : null}
                                            {user.org_name ? (
                                              <span className="text-gray-400">{` • ${user.org_name}`}</span>
                                            ) : null}
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                  {isOrgUsersLoadingMore ? (
                                    <div className="flex justify-center py-2">
                                      <Spin size="small" />
                                    </div>
                                  ) : null}
                                </>
                              );
                            })()}
                          </div>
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
                    onClick={onCreateTeam}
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
    </>
  );
}
