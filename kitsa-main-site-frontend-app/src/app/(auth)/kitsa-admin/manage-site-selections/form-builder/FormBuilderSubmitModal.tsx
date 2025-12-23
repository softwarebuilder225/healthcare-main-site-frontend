"use client";

import React, { useMemo } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Autocomplete from "@/components/ui/Autocomplete";

export type FormBuilderSelectOption = { label: string; value: string };

export interface FormBuilderSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;

  submitting?: boolean;

  orgOptions: FormBuilderSelectOption[];
  trialOptionsByOrg: Record<string, FormBuilderSelectOption[]>;

  selectedOrg: FormBuilderSelectOption | null;
  setSelectedOrg: (next: FormBuilderSelectOption | null) => void;

  selectedTrial: FormBuilderSelectOption | null;
  setSelectedTrial: (next: FormBuilderSelectOption | null) => void;

  onSave: () => void;
}

export default function FormBuilderSubmitModal({
  isOpen,
  onClose,
  submitting = false,

  orgOptions,
  trialOptionsByOrg,

  selectedOrg,
  setSelectedOrg,

  selectedTrial,
  setSelectedTrial,

  onSave,
}: FormBuilderSubmitModalProps) {
  const trialOptionsForSelectedOrg = useMemo(() => {
    if (!selectedOrg) return [];
    return trialOptionsByOrg[selectedOrg.value] || [];
  }, [selectedOrg, trialOptionsByOrg]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!submitting) onClose();
      }}
      title="Submit Form"
      size="lg"
      disableBackdropClose={submitting}
      disableEscapeClose={submitting}
      footer={
        <div className="flex justify-end gap-2">
          <Button
            variant="primary"
            title="Cancel"
            onClick={onClose}
            disabled={submitting}
          />
          <Button
            variant="secondary"
            title={submitting ? "Saving..." : "Save"}
            onClick={onSave}
            disabled={submitting || !selectedOrg || !selectedTrial}
          />
        </div>
      }
    >
      <div className="px-6 py-6 space-y-5">
        <div>
          <div className="text-sm font-medium text-gray-800 mb-2">
            Organization
          </div>
          <Autocomplete
            fullWidth
            options={orgOptions}
            value={selectedOrg}
            placeholder="Select organization"
            onChange={(val: any) => {
              const next = (val as FormBuilderSelectOption) || null;
              setSelectedOrg(next);
              setSelectedTrial(null);
            }}
            menuPortalTarget={typeof window !== "undefined" ? document.body : null}
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>

        <div>
          <div className="text-sm font-medium text-gray-800 mb-2">Trial</div>
          <Autocomplete
            fullWidth
            options={trialOptionsForSelectedOrg}
            value={selectedTrial}
            placeholder={selectedOrg ? "Select trial" : "Select organization first"}
            isDisabled={!selectedOrg}
            onChange={(val: any) =>
              setSelectedTrial((val as FormBuilderSelectOption) || null)
            }
            menuPortalTarget={typeof window !== "undefined" ? document.body : null}
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
      </div>
    </Modal>
  );
}