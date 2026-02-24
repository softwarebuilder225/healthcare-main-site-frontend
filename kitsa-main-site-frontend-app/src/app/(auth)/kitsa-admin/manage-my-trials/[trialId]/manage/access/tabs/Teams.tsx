"use client";

import React, { useMemo, useState } from "react";
import {
  SearchOutlined,
  PlusOutlined,
  CloseOutlined,
  TeamOutlined,
  DeleteOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { UserAvatar } from "@/components/ui/Avatar";
import type { ApiUser, ApiTeamMember, ApiTeam } from "@/types/my-trial-manage";

type Props = {
  teams: ApiTeam[];
  isTeamsLoading: boolean;
  selectedTeamId: number | null;
  onSelectTeam: (team: ApiTeam) => void;
  availableTeamMembers: ApiUser[];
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
  availableTeamMembers,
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

  const filteredTeams = useMemo(() => {
    const kw = teamSearch.toLowerCase().trim();
    if (!kw) return teams;
    return teams.filter((t) => t.name.toLowerCase().includes(kw));
  }, [teamSearch, teams]);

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
                  <button
                    type="button"
                    onClick={() => onSelectTeam(team)}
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
                    onClick={() => onRequestDeleteTeam(team)}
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
                              </div>
                              {member.email && (
                                <div className="text-[10px] text-gray-400">
                                  {member.email}
                                </div>
                              )}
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
                      className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-blue-600"
                    >
                      <PlusOutlined className="px-2" />Add Member
                    </button>

                    {showAddMembers && (
                      <div className="mt-2 space-y-2 rounded-lg bg-gray-50 px-3 py-2">
                        {availableTeamMembers.length === 0 ? (
                          <p className="text-xs text-gray-400">
                            No users available
                          </p>
                        ) : (
                          availableTeamMembers.map((user) => {
                            const key = `${user.user_id}:${user.org_id}`;
                            const isAdding = addingMemberId === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                disabled={isAdding}
                                onClick={() => onAddMember(user)}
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
                                      `User ${user.user_id}`} <span className="text-gray-400">{`(${user.email})`}</span>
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
