import React, { useEffect, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";

import Spin from "@/components/ui/Spin";
import Button from "@/components/ui/Button";
import ChipItems from "@/components/ui/ChipItems";
import Autocomplete from "@/components/ui/Autocomplete";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

interface EditableUserMultiSelectProps {
  readonly?: false;
  row: any;
  api: (payload: any) => Promise<any>;
  buildPayload: (row: any, userIds: number[]) => any;
  users?: Array<{ user_id: number; name: string; email: string; role: string }>;
  onSave?: (users: any[]) => void;
  value: any[];
  maxVisible?: number;
  className?: string;
}

interface ReadOnlyUserMultiSelectProps {
  readonly: true;
  row: any;
  api?: (payload: any) => Promise<any>;
  buildPayload?: (row: any, userIds: number[]) => any;
  users?: Array<{ user_id: number; name: string; email: string; role: string }>;
  onSave?: (users: any[]) => void;
  value: any[];
  maxVisible?: number;
  className?: string;
}

type UserMultiSelectProps =
  | EditableUserMultiSelectProps
  | ReadOnlyUserMultiSelectProps;

const UserMultiSelect: React.FC<UserMultiSelectProps> = ({
  row,
  api,
  buildPayload,
  users = [],
  onSave,
  value,
  readonly = false,
  maxVisible = 2,
  className = "",
}) => {
  const initialUsers = useMemo(
    () =>
      value.map((t: any) => ({
        label: t.label ?? t.name ?? t.email,
        value: t.value ?? t.user_id,
      })),
    [value]
  );

  const [edit, setEdit] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState(initialUsers);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setSelectedUsers(initialUsers);
  }, [initialUsers]);

  const handleSave = async () => {
    if (readonly || !api || !buildPayload) return;

    setSaving(true);
    try {
      const payload = buildPayload(
        row,
        selectedUsers.map((t: any) => t.value)
      );
      const response = await api(payload);
      setEdit(false);
      onSave &&
        onSave(
          selectedUsers.map((t: any) => ({
            user_id: t.value,
            name: t.label,
          }))
        );
      showSuccessToast(response?.message || "Successfully saved");
    } catch (err: any) {
      console.error(err?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setSelectedUsers(initialUsers);
    setEdit(false);
  };

  const baseStyles = "min-w-[120px] w-full";
  const autocompleteClasses = twMerge(baseStyles, className);

  const options = (users || []).map((u) => ({
    label: u.name || u.email,
    value: u.user_id,
  }));

  return (
    <div
      className="flex items-center gap-2"
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      {!readonly && edit ? (
        <>
          <Autocomplete
            isMulti
            value={selectedUsers}
            onChange={(newValue: any) => setSelectedUsers(newValue || [])}
            options={options}
            className={autocompleteClasses}
            placeholder=""
            ref={inputRef}
          />
          <Button
            variant="tertiary"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              handleCancel();
            }}
            title=""
            endIcon={
              <CloseCircleOutlined
                style={{ fontSize: "16px", color: "#1890ff" }}
              />
            }
            noGap
            className="border-none px-[0px]"
          />
          <Button
            variant="primary"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              handleSave();
            }}
            title=""
            endIcon={
              saving ? (
                <Spin size="small" />
              ) : (
                <SaveOutlined style={{ fontSize: "16px", color: "#1890ff" }} />
              )
            }
            disabled={saving}
            noGap
            className="border-none px-[0px]"
          />
        </>
      ) : (
        <>
          <ChipItems
            items={selectedUsers.map((t: any) => t.label)}
            maxVisible={maxVisible}
            chipColor="tag"
            size="small"
          />
          {!readonly && (
            <Button
              variant="primary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                setEdit(true);
              }}
              title=""
              endIcon={
                <EditOutlined style={{ fontSize: "16px", color: "#1890ff" }} />
              }
              noGap
              className="border-none px-[0px]"
              data-edit-trigger="true"
            />
          )}
        </>
      )}
    </div>
  );
};

export default UserMultiSelect;
