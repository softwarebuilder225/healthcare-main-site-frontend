import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import Tags from "@/components/ui/Tags";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

const TagCell = ({
  row,
  api,
  buildPayload,
  tagOptions = [],
  onSave,
  volunteerListNames,
}: {
  row: any;
  api: any;
  buildPayload: any;
  tagOptions?: string[];
  onSave?: (tags: string[]) => void;
  volunteerListNames: string[];
}) => {
  const initialTags = useMemo(
    () =>
      (volunteerListNames || []).map((t: any) => ({
        label: t,
        value: t,
      })),
    [volunteerListNames]
  );
  const [edit, setEdit] = useState(false);
  const [tags, setTags] = useState(initialTags);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setTags(initialTags);
  }, [initialTags]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api(
        buildPayload(
          row,
          tags.map((t: any) => t.value)
        )
      );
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
      {edit ? (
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
            onClick={handleCancel}
            title=""
            endIcon={
              <CloseCircleOutlined
                style={{ fontSize: "16px", color: "#212121" }}
              />
            }
            noGap
            className="border-none px-[0px]"
          />
          <Button
            variant="primary"
            size="small"
            onClick={handleSave}
            title=""
            endIcon={
              saving ? (
                <Spin size="small" />
              ) : (
                <SaveOutlined style={{ fontSize: "16px", color: "#212121" }} />
              )
            }
            disabled={saving}
            noGap
            className="border-none px-[0px]"
          />
        </>
      ) : (
        <>
          <Tags
            tags={tags.map((t: any) => t.value)}
            limit={2}
            variant="secondary"
            chipSize="small"
          />
          <Button
            variant="primary"
            size="small"
            onClick={() => setEdit(true)}
            title=""
            endIcon={
              <EditOutlined style={{ fontSize: "16px", color: "#1890ff" }} />
            }
            noGap
            className="border-none px-[0px]"
          />
        </>
      )}
    </div>
  );
};

export default TagCell;
