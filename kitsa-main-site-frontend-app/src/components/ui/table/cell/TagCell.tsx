import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import Spin from "@/components/ui/Spin";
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
    <div className="flex items-center gap-2">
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
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="p-1 rounded-full hover:bg-gray-100 transition focus:outline-none border-none"
          >
            <CloseCircleOutlined style={{ color: "#212121" }} />
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="p-1 rounded-full hover:bg-gray-100 transition focus:outline-none border-none"
          >
            {saving ? (
              <Spin size="small" />
            ) : (
              <SaveOutlined style={{ color: "#212121" }} />
            )}
          </button>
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
            <button
              onClick={() => setEdit(true)}
              className="p-1 rounded-full hover:bg-gray-100 transition focus:outline-none"
              type="button"
            >
              <EditOutlined style={{ color: "#1890ff" }} />
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default TagCell;
