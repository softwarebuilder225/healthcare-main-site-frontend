import React from "react";
import { DeleteOutlined } from "@ant-design/icons";

import Button from "../Button";
import TextField from "../TextField";
import CreatableAutocomplete from "../CreatableAutocomplete";
import FileUploader from "../FileUploader";
import { SponsorTrial } from "@/types/protocols";

interface ProtocolFormProps {
  protocol: SponsorTrial;
  isAddMode: boolean;
  isAdmin?: boolean;
  docFiles: Array<{ id: number; name?: string }>;
  onAddDocFile: () => void;
  onChangeDocFile: (file: File, id: number) => void;
  onRemoveDocFile: (id: number) => void;
  onChangeConditions: (values: string[]) => void;
  onChange: (
    key: string
  ) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

export default function ProtocolForm({
  protocol,
  isAddMode,
  isAdmin = false,
  docFiles,
  onChange,
  onAddDocFile,
  onChangeDocFile,
  onRemoveDocFile,
  onChangeConditions,
}: ProtocolFormProps) {
  return (
    <div className="max-w-[83%] mx-auto">
      <div className="grid grid-cols-12 gap-6">
        {/* Protocol ID */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial ID <span className="text-red-500">*</span>
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Protocol ID here"
            value={protocol.trial_id}
            onChange={onChange("trial_id")}
            disabled={!isAddMode}
            variant="primary"
          />
        </div>

        {isAddMode ||
          (!isAdmin && (
            <>
              {/* Protocol Title */}
              <div className="col-span-3">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Protocol Title
                </label>
              </div>
              <div className="col-span-9">
                <TextField
                  placeholder="Enter your Protocol Title here"
                  value={protocol.trial_title || ""}
                  onChange={onChange("trial_title")}
                  variant="primary"
                  className="w-full"
                />
              </div>
            </>
          ))}

        {/* Protocol Version Name */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Protocol Version Name
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Protocol Version Name here"
            value={protocol.protocol_version_name}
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
            value={(protocol.conditions || []).map((condition: string) => ({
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

        {/* Trial Information */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial Information
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            multiple
            rows={15}
            placeholder="Provide detailed trial information (scientific background, rationale, constraints, demographics, etc.)"
            value={protocol.trial_info || ""}
            onChange={onChange("trial_info")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Upload Trial Documents */}
        <div className="col-span-3">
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
            <Button title="Add New Row" size="small" onClick={onAddDocFile} />
          </div>
        </div>
      </div>
    </div>
  );
}
