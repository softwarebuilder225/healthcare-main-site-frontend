"use client";

import React, { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

type AddModuleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
};

export default function AddModuleModal({
  isOpen,
  onClose,
  onSubmit,
}: AddModuleModalProps) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName("");
      setTouched(false);
    }
  }, [isOpen]);

  const trimmedName = name.trim();
  const hasError = touched && trimmedName.length === 0;

  const handleSubmit = () => {
    if (!trimmedName) {
      setTouched(true);
      return;
    }

    onSubmit(trimmedName);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Module"
      size="md"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="tertiary"
            title="Cancel"
            type="button"
            onClick={onClose}
          />
          <Button
            variant="secondary"
            title="Add Module"
            type="button"
            onClick={handleSubmit}
          />
        </div>
      }
    >
      <div className="px-6 py-5">
        <TextField
          label="Module name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="e.g., Regulatory Documents"
          error={hasError}
          helperText={hasError ? "Module name is required." : undefined}
          fullWidth
        />
      </div>
    </Modal>
  );
}
