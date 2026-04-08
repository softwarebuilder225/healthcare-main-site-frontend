"use client";

import React, { useState, useEffect, useRef } from "react";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import Modal from "@/components/ui/Modal";
import { AssociatedOrg, UserInfoProfile } from "@/types/user-profile";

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
        map[org.id] = org.is_active ?? false;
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
          <p className="text-sm text-gray-400 italic text-center py-6">
            You are not associated with any organizations.
          </p>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-1">
              Control which organization affiliations are visible on your public
              profile.
            </p>
            {orgs.map((org) => {
              const isPublic = localVisibility[org.id] ?? false;
              const isToggling = togglingIds.has(org.id);

              return (
                <div
                  key={org.id}
                  className="flex items-center justify-between gap-4 border border-gray-200 rounded-lg px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(org.id)}
                    disabled={isToggling}
                    title={
                      isPublic ? "Visible on profile" : "Hidden from profile"
                    }
                    className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md border transition-colors flex-shrink-0 ${
                      isPublic
                        ? "border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100"
                        : "border-gray-200 bg-gray-50 text-gray-400 hover:bg-gray-100"
                    } ${isToggling ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {isToggling ? (
                      <Spin size="small" />
                    ) : isPublic ? (
                      <>
                        <EyeOutlined style={{ fontSize: "13px" }} />
                        Visible
                      </>
                    ) : (
                      <>
                        <EyeInvisibleOutlined style={{ fontSize: "13px" }} />
                        Hidden
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </>
        )}
      </div>
    </Modal>
  );
}
