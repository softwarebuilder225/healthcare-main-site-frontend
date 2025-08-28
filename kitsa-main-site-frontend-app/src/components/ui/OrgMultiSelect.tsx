import React, { useState, useRef, useEffect, useMemo } from "react";
import { twMerge } from "tailwind-merge";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";

import Spin from "@/components/ui/Spin";
import Button from "@/components/ui/Button";
import ChipItems from "@/components/ui/ChipItems";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

interface EditableOrgMultiSelectProps {
  readonly?: false;
  row: any;
  api: (payload: any) => Promise<any>;
  buildPayload: (row: any, orgIds: number[]) => any;
  allOrgs?: any[];
  onSave?: (orgs: any[]) => void;
  value: any[];
  maxVisible?: number;
  className?: string;
}

interface ReadOnlyOrgMultiSelectProps {
  readonly: true;
  row: any;
  api?: (payload: any) => Promise<any>;
  buildPayload?: (row: any, orgIds: number[]) => any;
  allOrgs?: any[];
  onSave?: (orgs: any[]) => void;
  value: any[];
  maxVisible?: number;
  className?: string;
}

type OrgMultiSelectProps =
  | EditableOrgMultiSelectProps
  | ReadOnlyOrgMultiSelectProps;

const OrgMultiSelect: React.FC<OrgMultiSelectProps> = ({
  row,
  api,
  buildPayload,
  allOrgs = [],
  onSave,
  value,
  readonly = false,
  maxVisible = 2,
  className = "",
}) => {
  const initialOrgs = useMemo(
    () =>
      value.map((t: any) => ({
        label: t.label,
        value: t.value,
      })),
    [value]
  );

  const [edit, setEdit] = useState(false);
  const [orgs, setOrgs] = useState(initialOrgs);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setOrgs(initialOrgs);
  }, [initialOrgs]);

  const handleSave = async () => {
    if (readonly || !api || !buildPayload) return;

    setSaving(true);
    try {
      const payload = buildPayload(
        row,
        orgs.map((t: any) => t.value)
      );
      const response = await api(payload);
      setEdit(false);
      onSave &&
        onSave(
          orgs.map((t: any) => ({
            org_name: t.label,
            org_id: t.value,
          }))
        );
      showSuccessToast(response?.message || "Successfully saved");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    console.log("initialOrgs", initialOrgs);
    setOrgs(initialOrgs);
    setEdit(false);
  };

  const baseStyles = "min-w-[120px] w-full";

  const autocompleteClasses = twMerge(baseStyles, className);

  return (
    <div
      className="flex items-center gap-2"
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      {!readonly && edit ? (
        <>
          <CreatableAutocomplete
            isMulti
            value={orgs}
            onChange={(newValue: any) => setOrgs(newValue || [])}
            options={allOrgs.map((t: any) => ({
              label: t.name,
              value: t.id,
            }))}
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
            items={orgs.map((t: any) => t.label)}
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
            />
          )}
        </>
      )}
    </div>
  );
};

export default OrgMultiSelect;
