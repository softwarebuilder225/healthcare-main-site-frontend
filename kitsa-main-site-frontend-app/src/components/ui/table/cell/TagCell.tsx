import React, { useState, useRef, useEffect, useMemo } from "react";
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

interface EditableTagCellProps {
  readonly?: false;
  row: any;
  api: (payload: any) => Promise<any>;
  buildPayload: (row: any, tags: string[]) => any;
  tagOptions?: string[];
  onSave?: (tags: string[]) => void;
  value: string[];
}

interface ReadOnlyTagCellProps {
  readonly: true;
  row: any;
  api?: (payload: any) => Promise<any>;
  buildPayload?: (row: any, tags: string[]) => any;
  tagOptions?: string[];
  onSave?: (tags: string[]) => void;
  value: string[];
}

type TagCellProps = EditableTagCellProps | ReadOnlyTagCellProps;

const TagCell: React.FC<TagCellProps> = ({
  row,
  api,
  buildPayload,
  tagOptions = [],
  onSave,
  value,
  readonly = false,
}) => {
  const initialTags = useMemo(
    () =>
      value.map((t: any) => ({
        label: t,
        value: t,
      })),
    [value]
  );

  const [edit, setEdit] = useState(false);
  const [tags, setTags] = useState(initialTags);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setTags(initialTags);
  }, [initialTags]);

  const handleSave = async () => {
    if (readonly || !api || !buildPayload) return;

    setSaving(true);
    try {
      const payload = buildPayload(
        row,
        tags.map((t: any) => t.value)
      );
      await api(payload);
      setEdit(false);
      onSave && onSave(tags.map((t: any) => t.value));
      showSuccessToast("Successfully saved tags");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save tags");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setTags(initialTags);
    setEdit(false);
  };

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
            value={tags}
            onChange={(newValue: any) => setTags(newValue || [])}
            options={tagOptions.map((t: any) => ({ label: t, value: t }))}
            className="min-w-[120px] w-full"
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
            items={tags.map((t: any) => t.value)}
            maxVisible={2}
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

export default TagCell;
