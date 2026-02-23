"use client";

import React, { useMemo, useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { UserAvatar } from "@/components/ui/Avatar";
import type { ApiUser } from "@/types/my-trial-manage";

type Props = {
  users: ApiUser[];
  isUsersLoading: boolean;
  selectedUserId: number | null;
  selectedUserOrgId: number | null;
  onSelectUser: (user: ApiUser) => void;
};

export default function UsersTab({
  users,
  isUsersLoading,
  selectedUserId,
  selectedUserOrgId,
  onSelectUser,
}: Props) {
  const [userSearch, setUserSearch] = useState("");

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

  return (
    <>
      <div className="mt-4">
        <TextField
          placeholder="Search users..."
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          variant="primary"
          className="w-full"
          icon={<SearchOutlined />}
        />
      </div>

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
              onClick={() => onSelectUser(user)}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition ${selectedUserId === user.user_id &&
                  selectedUserOrgId === user.org_id
                  ? "border-blue-200 bg-blue-50"
                  : "border-transparent hover:bg-gray-50"
                }`}
            >
              <UserAvatar
                isAuthenticated={true}
                user={{
                  image: user.profile_photo_thumbnail_url,
                  name: user.name || user.full_name,
                }}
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
    </>
  );
}
