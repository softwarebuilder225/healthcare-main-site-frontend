import React, { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Spin from "@/components/ui/Spin";
import Autocomplete from "@/components/ui/Autocomplete";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import type { OrgWithUsers } from "@/types/my-trial-manage";

export function AddBulkUserModal({
  isOpen,
  onClose,
  onConfirm,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (members: { user_id: number; org_id: number }[]) => Promise<void>;
  loading: boolean;
}) {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [inputValue, setInputValue] = useState("");
  const [searchOptions, setSearchOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setSelectedUsers([]);
      setInputValue("");
      setSearchOptions([]);
    }
  }, [isOpen]);

  // Debounced API search on input change
  useEffect(() => {
    if (!inputValue.trim()) {
      setSearchOptions([]);
      return;
    }
    const handle = setTimeout(async () => {
      setIsSearching(true);
      try {
        const params: any = { page: 0, limit: 20, kitsa_admin: true, name: inputValue.trim() };
        const res = await getOrgUsers(params);
        const data = res?.data as { organizations?: OrgWithUsers[] };
        const orgs = Array.isArray(data?.organizations) ? data.organizations : [];
        const entries: Array<{ value: string; label: string }> = [];
        const seen = new Set<string>();
        for (const org of orgs) {
          if (org.org_id === "no_org") continue;
          const orgId =
            typeof org.org_id === "number" ? org.org_id : Number(org.org_id);
          if (!orgId) continue;
          for (const user of org.users || []) {
            const k = `${user.user_id}:${orgId}`;
            if (!seen.has(k)) {
              seen.add(k);
              const displayName = user.name || user.full_name || `User ${user.user_id}`;
              entries.push({
                value: k,
                label: user.email ? `${displayName} (${user.email})` : displayName,
              });
            }
          }
        }
        setSearchOptions(entries);
      } catch (err) {
        console.error("Failed to search users", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [inputValue]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (selectedUsers.length === 0) {
        setMessage({ type: "error", text: "Please select at least one user" });
        return;
      }
      const members = selectedUsers.map((u) => {
        const [user_id, org_id] = u.value.split(":").map(Number);
        return { user_id, org_id };
      });
      await onConfirm(members);
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to add users to stages",
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Users"
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title="Add Users"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || selectedUsers.length === 0}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <div className="p-6">
        {message && (
          <div className="mb-4">
            <InlineMessage
              type={message.type}
              message={message.text}
              onClose={() => setMessage(null)}
            />
          </div>
        )}
        <p className="text-sm text-muted-foreground mb-4">
          You are about to add users to the selected workflow stages.
        </p>
        <div className="mb-4">
          <Autocomplete
            isMulti
            options={searchOptions}
            value={selectedUsers}
            onChange={(selected: any) => setSelectedUsers(selected || [])}
            onInputChange={(val: string) => setInputValue(val)}
            inputValue={inputValue}
            placeholder="Type to search users..."
            className="w-full"
            loading={isSearching}
            menuPortalTarget={typeof document !== "undefined" ? document.body : null}
            menuPosition="fixed"
          />
        </div>
      </div>
    </Modal>
  );
}
