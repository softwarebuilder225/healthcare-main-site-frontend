"use client";

import React, { useMemo, useState } from "react";
import {
  UserOutlined,
  TeamOutlined,
  SearchOutlined,
  PlusOutlined,
  CloseOutlined,
  CheckOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

type AccessUser = {
  id: string;
  name: string;
  email: string;
  org: string;
  initials: string;
};

type AccessTeam = {
  id: string;
  name: string;
  members: string[];
};

type PermissionLevel = "view" | "member" | "admin" | "deny" | null;

type PermissionScope = {
  id: string;
  label: string;
  depth: number;
  bold?: boolean;
  withIcon?: boolean;
};

const mockUsers: AccessUser[] = [
  {
    id: "u-1",
    name: "Dr. Sarah Chen",
    email: "sarah.chen@pharma.com",
    org: "Pharma Corp",
    initials: "DSC",
  },
  {
    id: "u-2",
    name: "James Wilson",
    email: "james.wilson@cro.com",
    org: "CRO Partners",
    initials: "JW",
  },
  {
    id: "u-3",
    name: "Maria Rodriguez",
    email: "maria.rodriguez@pharma.com",
    org: "Pharma Corp",
    initials: "MR",
  },
  {
    id: "u-4",
    name: "David Kim",
    email: "david.kim@biotech.com",
    org: "BioTech Inc",
    initials: "DK",
  },
  {
    id: "u-5",
    name: "Emily Zhang",
    email: "emily.zhang@pharma.com",
    org: "Pharma Corp",
    initials: "EZ",
  },
];

const mockTeams: AccessTeam[] = [
  { id: "t-1", name: "Regulatory Team", members: ["u-1", "u-3"] },
  { id: "t-2", name: "Clinical Ops", members: ["u-2", "u-4"] },
  { id: "t-3", name: "Safety Team", members: ["u-5"] },
];

const permissionScopes: PermissionScope[] = [
  { id: "trial", label: "Entire Trial", depth: 0, bold: true, withIcon: true },
  { id: "mod-reg", label: "Regulatory Documents", depth: 0, bold: true },
  { id: "del-proto-syn", label: "Protocol Synopsis", depth: 1 },
  { id: "sec-proto-syn", label: "Protocol Synopsis", depth: 2 },
  { id: "del-proto", label: "Protocol", depth: 1 },
  { id: "sec-obj", label: "Objectives & Endpoints", depth: 2 },
  { id: "sec-elig", label: "Eligibility Criteria", depth: 2 },
  { id: "sec-design", label: "Study Design", depth: 2 },
  { id: "mod-sap", label: "SAP", depth: 0, bold: true },
  { id: "del-sap", label: "SAP", depth: 1 },
  { id: "mod-csr", label: "CSR", depth: 0, bold: true },
  { id: "del-csr", label: "CSR", depth: 1 },
  { id: "mod-site", label: "Site Selection", depth: 0, bold: true },
  { id: "del-site", label: "Site Selection", depth: 1 },
  { id: "sec-site", label: "Site Selection", depth: 2 },
  { id: "mod-pre", label: "PreScreening", depth: 0, bold: true },
  { id: "del-pre", label: "PreScreening", depth: 1 },
  { id: "sec-pre", label: "PreScreening", depth: 2 },
];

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

export default function AccessTab() {
  const [activeTab, setActiveTab] = useState<"users" | "teams">("users");
  const [userSearch, setUserSearch] = useState("");
  const [teamSearch, setTeamSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [teams, setTeams] = useState<AccessTeam[]>(() => mockTeams);
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [permissionsByEntity, setPermissionsByEntity] = useState<
    Record<string, Record<string, PermissionLevel>>
  >({});

  const filteredUsers = useMemo(() => {
    const kw = userSearch.toLowerCase().trim();
    if (!kw) return mockUsers;
    return mockUsers.filter(
      (user) =>
        user.name.toLowerCase().includes(kw) ||
        user.email.toLowerCase().includes(kw) ||
        user.org.toLowerCase().includes(kw)
    );
  }, [userSearch]);

  const filteredTeams = useMemo(() => {
    const kw = teamSearch.toLowerCase().trim();
    if (!kw) return teams;
    return teams.filter((team) => team.name.toLowerCase().includes(kw));
  }, [teamSearch, teams]);

  const selectedUser = mockUsers.find((user) => user.id === selectedUserId);
  const selectedTeam = teams.find((team) => team.id === selectedTeamId);

  const currentEntityKey = selectedUser
    ? `user:${selectedUser.id}`
    : selectedTeam
      ? `team:${selectedTeam.id}`
      : null;

  const permissionState = currentEntityKey
    ? permissionsByEntity[currentEntityKey] || {}
    : {};

  const updatePermission = (scopeId: string, level: PermissionLevel) => {
    if (!currentEntityKey) return;
    setPermissionsByEntity((prev) => {
      const current = prev[currentEntityKey] || {};
      const nextLevel = current[scopeId] === level ? null : level;
      return {
        ...prev,
        [currentEntityKey]: {
          ...current,
          [scopeId]: nextLevel,
        },
      };
    });
  };

  const handleSelectUser = (id: string) => {
    setSelectedUserId(id);
    setSelectedTeamId(null);
  };

  const handleSelectTeam = (id: string) => {
    setSelectedTeamId(id);
    setSelectedUserId(null);
    setShowAddMembers(false);
  };

  const handleCreateTeam = () => {
    if (!newTeamName.trim()) return;
    const newTeam: AccessTeam = {
      id: `t-${Date.now()}`,
      name: newTeamName.trim(),
      members: [],
    };
    setTeams((prev) => [...prev, newTeam]);
    setNewTeamName("");
    setCreatingTeam(false);
  };

  const handleAddMemberToTeam = (userId: string) => {
    if (!selectedTeam) return;
    setTeams((prev) =>
      prev.map((team) =>
        team.id === selectedTeam.id
          ? {
            ...team,
            members: team.members.includes(userId)
              ? team.members
              : [...team.members, userId],
          }
          : team
      )
    );
  };

  const handleRemoveMemberFromTeam = (userId: string) => {
    if (!selectedTeam) return;
    setTeams((prev) =>
      prev.map((team) =>
        team.id === selectedTeam.id
          ? {
            ...team,
            members: team.members.filter((id) => id !== userId),
          }
          : team
      )
    );
  };

  const availableTeamMembers = selectedTeam
    ? mockUsers.filter((user) => !selectedTeam.members.includes(user.id))
    : [];

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      <div className="w-full lg:w-[360px] rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${activeTab === "users"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-700"
              }`}
          >
            <UserOutlined className="mr-2" /> Users
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("teams")}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${activeTab === "teams"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-700"
              }`}
          >
            <TeamOutlined className="mr-2" /> Teams
          </button>
        </div>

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

        {activeTab === "users" ? (
          <div className="mt-4 flex flex-col gap-2">
            {filteredUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleSelectUser(user.id)}
                className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition ${selectedUserId === user.id
                  ? "border-blue-200 bg-blue-50"
                  : "border-transparent hover:bg-gray-50"
                  }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-600">
                  {user.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">
                    {user.name}
                  </div>
                  <div className="text-xs text-gray-500">{user.org}</div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {filteredTeams.map((team) => (
              <div key={team.id} className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectTeam(team.id)}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition ${selectedTeamId === team.id
                    ? "border-blue-200 bg-blue-50"
                    : "border-transparent hover:bg-gray-50"
                    }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-600">
                    <TeamOutlined />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {team.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {team.members.length} members
                    </div>
                  </div>
                </button>

                {selectedTeamId === team.id ? (
                  <div className="ml-3 border-l border-gray-200 pl-4">
                    {team.members.map((memberId) => {
                      const member = mockUsers.find((user) => user.id === memberId);
                      if (!member) return null;
                      return (
                        <div
                          key={member.id}
                          className="flex items-center justify-between py-1"
                        >
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                              {member.initials}
                            </div>
                            <span className="text-xs text-gray-700">
                              {member.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveMemberFromTeam(member.id)}
                            className="flex h-4 w-4 items-center justify-center rounded-full border border-red-300 text-red-500"
                          >
                            <CloseOutlined className="text-[8px]" />
                          </button>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setShowAddMembers((prev) => !prev)}
                      className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-blue-600"
                    >
                      <PlusOutlined className="px-4" /> Add Member
                    </button>

                    {showAddMembers && (
                      <div className="mt-2 space-y-2 rounded-lg bg-gray-50 px-3 py-2">
                        {availableTeamMembers.map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => handleAddMemberToTeam(user.id)}
                            className="flex items-center gap-2 text-xs text-gray-700"
                          >
                            <PlusOutlined className="text-[10px]" /> {user.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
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
                    title="Add"
                    variant="secondary"
                    onClick={handleCreateTeam}
                  />
                  <button
                    type="button"
                    onClick={() => setCreatingTeam(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <CloseOutlined />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 rounded-2xl border border-gray-200 bg-white shadow-sm">
        {selectedUser || selectedTeam ? (
          <div className="flex h-full flex-col">
            <div className="border-b border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-600">
                  {selectedUser?.initials || <TeamOutlined />}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">
                    {selectedUser?.name || selectedTeam?.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {selectedUser
                      ? `${selectedUser.email} · ${selectedUser.org}`
                      : `${selectedTeam?.members.length ?? 0} members`}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <div className="text-sm font-semibold text-gray-900 mb-3">
                Permissions by Scope
              </div>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <div className="grid grid-cols-[1fr_repeat(4,80px)] items-center bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-700">
                  <div>ELEMENT</div>
                  <div className="text-center">VIEW</div>
                  <div className="text-center">MEMBER</div>
                  <div className="text-center">ADMIN</div>
                  <div className="text-center text-red-500">DENY</div>
                </div>
                <div className="divide-y divide-gray-200">
                  {permissionScopes.map((scope) => (
                    <div
                      key={scope.id}
                      className="grid grid-cols-[1fr_repeat(4,80px)] items-center px-4 py-3"
                    >
                      <div
                        className={`flex items-center gap-2 text-sm ${scope.bold ? "font-semibold" : "font-normal"
                          }`}
                        style={{ paddingLeft: `${scope.depth * 20}px` }}
                      >
                        {scope.withIcon ? (
                          <FileTextOutlined className="text-gray-500" />
                        ) : null}
                        <span>{scope.label}</span>
                      </div>
                      <div className="flex justify-center">
                        <PermissionCheck
                          checked={permissionState[scope.id] === "view"}
                          colorClass="border-blue-500 bg-blue-50"
                          iconClass="text-blue-600"
                          onClick={() => updatePermission(scope.id, "view")}
                        />
                      </div>
                      <div className="flex justify-center">
                        <PermissionCheck
                          checked={permissionState[scope.id] === "member"}
                          colorClass="border-blue-500 bg-blue-50"
                          iconClass="text-blue-600"
                          onClick={() => updatePermission(scope.id, "member")}
                        />
                      </div>
                      <div className="flex justify-center">
                        <PermissionCheck
                          checked={permissionState[scope.id] === "admin"}
                          colorClass="border-blue-500 bg-blue-50"
                          iconClass="text-blue-600"
                          onClick={() => updatePermission(scope.id, "admin")}
                        />
                      </div>
                      <div className="flex justify-center">
                        <PermissionCheck
                          checked={permissionState[scope.id] === "deny"}
                          colorClass="border-red-400 bg-red-50"
                          iconClass="text-red-500"
                          onClick={() => updatePermission(scope.id, "deny")}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-4 py-3">
              <Button title="Cancel" variant="primary" />
              <Button title="Save Permissions" variant="secondary" />
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-sm text-gray-500">
            Select a user or team to manage permissions
          </div>
        )}
      </div>
    </div>
  );
}
