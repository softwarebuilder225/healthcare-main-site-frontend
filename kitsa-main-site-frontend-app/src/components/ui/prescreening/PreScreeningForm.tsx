import React from "react";
import { DeleteOutlined } from "@ant-design/icons";

import Button from "../Button";
import TextField from "../TextField";
import CreatableAutocomplete from "../CreatableAutocomplete";
import FileUploader from "../FileUploader";
import { PreScreeningDetails } from "@/types/prescreenings";

const statusOptions = [
  { label: "Draft", value: "draft" },
  { label: "In Progress", value: "in_progress" },
  { label: "In Review", value: "in_review" },
  { label: "Approved", value: "approved" },
  { label: "Finalized", value: "finalized" },
  { label: "Archived", value: "archived" },
];

export default function PreScreeningForm({
  data,
  isAddMode,
  isAdmin = false,
  docFiles,
  onChange,
  onAddDocFile,
  onChangeDocFile,
  onRemoveDocFile,
  onChangeConditions,
  onChangeSponsors,
}: {
  data: PreScreeningDetails;
  isAddMode: boolean;
  isAdmin?: boolean;
  docFiles: Array<{ id: number; name?: string }>;
  onChange: (field: string) => (e: any) => void;
  onAddDocFile: () => void;
  onChangeDocFile: (file: File, id: number) => void;
  onRemoveDocFile: (id: number) => void;
  onChangeConditions: (values: string[]) => void;
  onChangeSponsors: (values: string[]) => void;
}) {
  return (
    <div className="max-w-[83%] mx-auto">
      <div className="grid grid-cols-12 gap-6">
        {/* Trial Identifier */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial Identifier <span className="text-red-500">*</span>
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Trial Identifier here"
            value={data.trial_identifier}
            onChange={onChange("trial_identifier")}
            disabled={!isAddMode}
            variant="primary"
          />
        </div>

        {/* Trial Title */}
        {(isAddMode || !isAdmin) && (
          <>
            <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Trial Title
              </label>
            </div>
            <div className="col-span-9">
              <TextField
                placeholder="Enter your Trial Title here"
                value={data.trial_title || ""}
                onChange={onChange("trial_title")}
                variant="primary"
                className="w-full"
              />
            </div>
          </>
        )}

        {/* Trial Display */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial Display
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Trial Display here"
            value={data.trial_display || ""}
            onChange={onChange("trial_display")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Protocol Version Name */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Protocol Version Name
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Protocol Version Name here"
            value={data.protocol_version_name || ""}
            onChange={onChange("protocol_version_name")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Conditions */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Conditions
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={[]}
            value={(data.conditions || []).map((condition: string) => ({
              label: condition,
              value: condition,
            }))}
            onChange={(newValues) =>
              onChangeConditions((newValues || []).map((v: any) => v.value))
            }
            placeholder="Enter conditions"
            className="w-full"
          />
        </div>

        {/* Sponsors */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Conditions
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={[]}
            value={(data.sponsors || []).map((condition: string) => ({
              label: condition,
              value: condition,
            }))}
            onChange={(newValues) =>
              onChangeSponsors((newValues || []).map((v: any) => v.value))
            }
            placeholder="Enter sponsors"
            className="w-full"
          />
        </div>

        {!isAdmin && (
          <>
            {/* Upload Trial Documents */}
            {/* <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Upload Trial Documents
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
                        <span className="text-sm text-gray-600 whitespace-nowrap">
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
                <Button
                  title="Add New Document"
                  size="small"
                  onClick={onAddDocFile}
                />
              </div>
            </div> */}

            {/* Status */}
            <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Status
              </label>
            </div>
            <div className="col-span-9">
              <select
                value={data.status || "draft"}
                onChange={(e) =>
                  onChange("status")({
                    target: { value: e.target.value },
                  } as any)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* Tags */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Tags
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={[]}
            value={(data.tags || []).map((tag: string) => ({
              label: tag,
              value: tag,
            }))}
            onChange={(newValues) =>
              onChange("tags")({
                target: { value: (newValues || []).map((v: any) => v.value) },
              } as any)
            }
            placeholder="Add tags"
            className="w-full"
          />
        </div>

        {/* Notes */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Notes
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            multiple
            rows={6}
            placeholder="Add any additional notes"
            value={data.notes || ""}
            onChange={onChange("notes")}
            variant="primary"
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
