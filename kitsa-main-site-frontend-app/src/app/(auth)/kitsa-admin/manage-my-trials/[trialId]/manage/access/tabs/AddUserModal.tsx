"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import Autocomplete from "@/components/ui/Autocomplete";
import { showErrorToast } from "@/components/ui/Toast";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import { adminAddTrialUser } from "@/app/api/kitsa-admin/manage/my-trials";
import type { OrgWithUsers, OrgUsersPagination } from "@/types/my-trial-manage";

// ─── Types ────────────────────────────────────────────────────────────────────

// Option shape fed to Autocomplete
type UserOption = {
  value: string;        // "user_id:org_id"
  label: string;        // display label (name)
  user_id: number;
  org_id: number;
  name?: string;
  email?: string;
  org_name: string;
};

type Props = {
  isOpen: boolean;
  trialId: number;
  onClose: () => void;
  onSuccess: () => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function AddUserModal({ isOpen, trialId, onClose, onSuccess }: Props) {
  const [organizations, setOrganizations] = useState<OrgWithUsers[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<UserOption | null>(null);
  const [role, setRole] = useState("");
  const [isOwner, setIsOwner] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ── Flatten org-grouped response → Autocomplete options ─────────────────
  const options = useMemo<UserOption[]>(() => {
    const entries: UserOption[] = [];
    for (const org of organizations) {
      if (org.org_id === "no_org") continue;
      const org_id = typeof org.org_id === "number" ? org.org_id : Number(org.org_id);
      if (!org_id) continue;
      for (const user of org.users) {
        entries.push({
          value: `${user.user_id}:${org_id}`,
          label: user.name || user.full_name || `User ${user.user_id}`,
          user_id: user.user_id,
          org_id,
          name: user.name || user.full_name || `User ${user.user_id}`,
          email: user.email,
          org_name: org.name,
        });
      }
    }
    const seen = new Set<string>();
    return entries.filter((e) => {
      if (seen.has(e.value)) return false;
      seen.add(e.value);
      return true;
    });
  }, [organizations]);

  // ── Load page ─────────────────────────────────────────────────────────────
  const loadPage = useCallback(
    async (pageNum: number, append: boolean, keyword: string) => {
      if (append) setIsLoadingMore(true);
      else setIsLoading(true);
      try {
        const params: any = { page: pageNum, limit: 25, kitsa_admin: true };
        const trimmed = keyword.trim();
        if (trimmed) params.name = trimmed;
        const res = await getOrgUsers(params);
        const data = res?.data as { organizations: OrgWithUsers[]; pagination: OrgUsersPagination };
        setOrganizations((prev) =>
          append ? [...prev, ...data.organizations] : data.organizations
        );
        setHasNext(data.pagination.has_next);
        setPage(pageNum);
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to load users");
      } finally {
        if (append) setIsLoadingMore(false);
        else setIsLoading(false);
      }
    }, []);

  // Reset + load on open
  useEffect(() => {
    if (!isOpen) return;
    setOrganizations([]);
    setPage(0);
    setSelected(null);
    setRole("");
    setIsOwner(false);
    setSearch("");
    loadPage(0, false, "");
  }, [isOpen, loadPage]);

  useEffect(() => {
    if (!isOpen) return;
    const handle = setTimeout(() => {
      setOrganizations([]);
      setPage(0);
      loadPage(0, false, search);
    }, 300);
    return () => clearTimeout(handle);
  }, [search, isOpen, loadPage]);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!selected) return;
    setIsSaving(true);
    try {
      await adminAddTrialUser(trialId, selected.user_id, selected.org_id, {
        role: role.trim() || undefined,
        is_owner: isOwner,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to add user");
    } finally {
      setIsSaving(false);
    }
  };

  // ── Custom option renderer ────────────────────────────────────────────────
  const renderOption = (opt: UserOption) => (
    <div className="flex flex-col py-0.5">
      <span className="text-sm font-medium text-gray-900">{opt.name}</span>
      <span className="text-xs text-gray-500">
        {opt.email}
        {opt.org_name ? <> &middot; <span className="text-gray-400">{opt.org_name}</span></> : null}
      </span>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      showHeader={true}
      showCloseButton={false}
      customHeader={
        <div className="flex w-full items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Add User to Trial</h3>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close modal"
          >
            <CloseOutlined />
          </button>
        </div>
      }
      footer={
        <div className="flex justify-end gap-3">
          <Button title="Cancel" onClick={onClose} variant="primary" disabled={isSaving} />
          <Button
            title={isSaving ? "Adding..." : "Add User"}
            onClick={handleSubmit}
            variant="secondary"
            disabled={isSaving || !selected}
            endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <div className="p-6 flex flex-col gap-5">

        {/* ── User autocomplete ────────────────────────────────────────── */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700">
            Select User <span className="text-red-500">*</span>
          </label>
          <Autocomplete
            fullWidth
            isMulti
            placeholder="Search by name"
            options={options}
            value={selected ? [selected] : []}
            onChange={(opt) => {
              const next = Array.isArray(opt) ? opt[0] : null;
              setSelected((next as UserOption) || null);
            }}
            getOptionLabel={(opt: UserOption) => opt.label}
            renderOption={renderOption}
            loading={isLoading || isLoadingMore}
            inputValue={search}
            onInputChange={(value) => setSearch(value)}
            filterOption={(option: any, inputValue: string) => {
              const data = option?.data as UserOption | undefined;
              if (!data) return false;
              const kw = inputValue.toLowerCase().trim();
              if (!kw) return true;
              return (data.name || "").toLowerCase().includes(kw);
            }}
            menuPortalTarget={typeof document !== "undefined" ? document.body : null}
            styles={{ menuPortal: (base: any) => ({ ...base, zIndex: 9999 }) }}
            onMenuScrollToBottom={() => {
              if (hasNext && !isLoadingMore) loadPage(page + 1, true, search);
            }}
            menuFooter={
              isLoadingMore ? (
                <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                  <Spin size="small" />
                  Loading more users...
                </div>
              ) : null
            }
          />
        </div>

        {/* ── Role + Owner ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Role
            </label>
            <TextField
              placeholder="e.g. Investigator, Coordinator…"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              variant="primary"
              className="w-full"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={isOwner}
                onChange={(e) => setIsOwner(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 accent-blue-600"
              />
              Grant owner access
            </label>
          </div>
        </div>

      </div>
    </Modal>
  );
}
