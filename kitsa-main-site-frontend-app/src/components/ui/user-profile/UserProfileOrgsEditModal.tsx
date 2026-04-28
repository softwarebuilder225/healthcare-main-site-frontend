"use client";

import React, { useState, useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import Modal from "@/components/ui/Modal";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import { Building2 } from "lucide-react";
import { UserInfoProfile } from "@/types/user-profile";

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileOrgsEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  userInfo: UserInfoProfile;
  onToggleVisibility: (orgId: string, isPublic: boolean) => Promise<void>;
  loading: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileOrgsEditModal({
  isOpen,
  onClose,
  userInfo,
  onToggleVisibility,
  loading,
}: UserProfileOrgsEditModalProps) {
  const [localVisibility, setLocalVisibility] = useState<
    Record<string, boolean>
  >({});
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  const prevIsOpenRef = useRef<boolean>(false);
  const initialVisibilityRef = useRef<Record<string, boolean>>({});

  // Initialize only when modal transitions from closed → open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      const map: Record<string, boolean> = {};
      (userInfo.associated_orgs || []).forEach((org) => {
        map[org.id] = org.is_public ?? false;
      });
      setLocalVisibility(map);
      initialVisibilityRef.current = { ...map };
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, userInfo]);

  const handleToggle = async (orgId: string) => {
    const next = !localVisibility[orgId];
    setLocalVisibility((prev) => ({ ...prev, [orgId]: next }));
    setTogglingIds((prev) => new Set(prev).add(orgId));
    try {
      await onToggleVisibility(orgId, next);
    } catch {
      // Revert on failure
      setLocalVisibility((prev) => ({ ...prev, [orgId]: !next }));
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(orgId);
        return next;
      });
    }
  };

  const orgs = userInfo.associated_orgs || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Associated Organizations"
      subtitle="Institutions you're affiliated with. Mark your primary one as Active."
      headerIcon={<Building2 className="h-5 w-5" />}
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      bodyClassName="p-6"
      footer={
        <div className="flex justify-end">
          <Button
            title="Done"
            variant="secondary"
            size="large"
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-full sm:w-auto"
          />
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {orgs.length === 0 ? (
          <p className="text-sm text-muted-foreground italic text-center py-6">
            You are not associated with any organizations.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-1">
              Control which organization affiliations are visible on your public
              profile.
            </p>
            {orgs.map((org) => {
              const isPublic = localVisibility[org.id] ?? false;
              const isToggling = togglingIds.has(org.id);

              return (
                <div
                  key={org.id}
                  className={`flex items-center justify-between gap-4 rounded-xl px-4 py-3 border transition-colors ${
                    isPublic
                      ? "bg-primary/5/60 border-primary/20"
                      : "bg-background border-border"
                  }`}
                >
                  {/* Org avatar + info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                      isPublic ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}>
                      {org.name?.charAt(0)?.toUpperCase() || "O"}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {org.name}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {org.role}
                        {org.department ? ` · ${org.department}` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Visibility toggle */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs font-medium ${isPublic ? "text-green-600" : "text-muted-foreground"}`}>
                      {isPublic ? "Public" : "Private"}
                    </span>
                    {isToggling ? (
                      <Spin size="small" />
                    ) : (
                      <ToggleSwitch
                        checked={isPublic}
                        onChange={() => handleToggle(org.id)}
                        disabled={isToggling}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </Modal>
  );
}
