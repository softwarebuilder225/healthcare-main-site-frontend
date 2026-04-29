"use client";

import React, { useMemo, useState } from "react";
import {
  SearchOutlined,
  PlusOutlined,
  CloseOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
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
  removingUserId: string | null;
  onRemoveUser: (user: ApiUser) => void;
  onOpenAddModal: () => void;
};

export default function UsersTab({
  users,
  isUsersLoading,
  selectedUserId,
  selectedUserOrgId,
  onSelectUser,
  removingUserId,
  onRemoveUser,
  onOpenAddModal,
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
        ) : (
          <>
            {filteredUsers.length === 0 && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {users.length === 0
                  ? "No users have trial access yet"
                  : "No users match your search"}
              </div>
            )}

            {filteredUsers.map((user) => {
              const userKey = `${user.user_id}:${user.org_id}`;
              const isRemoving = removingUserId === userKey;
              return (
                <div
                  key={userKey}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2 transition ${
                    selectedUserId === user.user_id &&
                    selectedUserOrgId === user.org_id
                      ? "border-primary/20 bg-primary/5"
                      : "border-transparent hover:bg-background"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectUser(user)}
                    className="flex flex-1 items-center gap-3 text-left"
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
                      <div className="text-sm font-semibold text-foreground">
                        {user.name || user.full_name || `User ${user.user_id}`}
                        {user.email ? (
                          <span className="text-xs font-normal text-muted-foreground">{` (${user.email})`}</span>
                        ) : null}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user.org_name || `Org ${user.org_id}`}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    disabled={isRemoving}
                    onClick={() => onRemoveUser(user)}
                    className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-red-200 text-red-400 hover:border-red-400 hover:text-red-600 disabled:opacity-40"
                  >
                    {isRemoving ? (
                      <LoadingOutlined className="text-[10px]" />
                    ) : (
                      <CloseOutlined className="text-[10px]" />
                    )}
                  </button>
                </div>
              );
            })}

            <div className="mt-2 flex justify-center">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-kitsa-navy"
              >
                <PlusOutlined /> Add User
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
