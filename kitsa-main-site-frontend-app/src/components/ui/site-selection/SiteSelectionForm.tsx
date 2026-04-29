import React from "react";

import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";

import { SiteSelectionTrial } from "@/types/site-agent";

import Button from "../Button";
import TextField from "../TextField";
import FileUploader from "@/components/ui/FileUploader";

interface SiteSelectionFormProps {
  isAddMode: boolean;
  isSaving: boolean;
  siteSelection: SiteSelectionTrial;
  onChange: (
    key: string
  ) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  docFiles: Array<{ id: number; name?: string }>;
  onAddDocFile: () => void;
  onChangeDocFile: (newFile: File, id: number) => void;
  onRemoveDocFile: (id: number) => void;
  onSaveChanges: () => void;
}

export default function SiteSelectionForm({
  isAddMode,
  isSaving,
  siteSelection,
  onChange,
  docFiles,
  onAddDocFile,
  onChangeDocFile,
  onRemoveDocFile,
  onSaveChanges,
}: SiteSelectionFormProps) {
  return (
    <div className="max-w-[83%] mx-auto">
      <div className="grid grid-cols-12 gap-6">
        {/* Trial ID */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-foreground mb-2">
            Trial ID <span className="text-red-500">*</span>
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Trial ID here"
            value={siteSelection.trial_id}
            onChange={onChange("trial_id")}
            disabled={!isAddMode}
            variant="primary"
          />
        </div>

        {/* Trial Title */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-foreground mb-2">
            Trial Title
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Trial Title here"
            value={siteSelection.trial_title || ""}
            onChange={onChange("trial_title")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Trial Version Name */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-foreground mb-2">
            Trial Version Name
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Trial Version Name here"
            value={siteSelection.version_name}
            onChange={onChange("version_name")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Upload Trial */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-foreground mb-2">
            Upload Trial
          </label>
        </div>
        <div className="col-span-9">
          <div className="space-y-2">
            {docFiles.map((file) => (
              <div key={file.id} className="flex gap-2 items-center">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <FileUploader
                      handleChange={(newFile) =>
                        onChangeDocFile(newFile, file.id)
                      }
                      name={`file-${file.id}`}
                      types={["PDF", "DOC", "DOCX"]}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      {file.name
                        ? `File name: ${file.name}`
                        : "no files uploaded yet"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onRemoveDocFile(file.id)}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                >
                  <DeleteOutlined />
                </button>
              </div>
            ))}
            <Button title="Add New Row" size="small" onClick={onAddDocFile} />
          </div>
        </div>
      </div>

      {/* Bottom Update Button */}
      <div className="flex justify-end mt-8 pt-6 border-t border-border">
        <Button
          variant="secondary"
          title={isAddMode ? "Save Trial" : "Update Trial"}
          onClick={onSaveChanges}
          disabled={isSaving}
          endIcon={isSaving ? <LoadingOutlined /> : null}
          className="px-8 py-2"
        />
      </div>
    </div>
  );
}
