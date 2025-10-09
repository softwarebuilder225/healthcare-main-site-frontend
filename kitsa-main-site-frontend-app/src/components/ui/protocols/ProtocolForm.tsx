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
  target_demographic: string[];
  onAddDocFile: () => void;
  onAddTargetDemographicRecord: () => void;
  onChangeTargetDemographicRecord: (idx: number, value: string) => void;
  onRemoveTargetDemographicRecord: (idx: number) => void;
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
  target_demographic,
  onChange,
  onAddDocFile,
  onAddTargetDemographicRecord,
  onChangeTargetDemographicRecord,
  onRemoveTargetDemographicRecord,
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

        {/* Background Scientific Information */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Background Scientific Information
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            multiple
            rows={7}
            placeholder="Please provide any scientific background information about the drug, molecule or medical device. This will help provide context while generating Protocol Sections"
            value={protocol.background_scientific || ""}
            onChange={onChange("background_scientific")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Trial Rationale */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial Rationale
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            multiple
            rows={3}
            placeholder="Key Trial Rationale - Why are you conducting this trial?"
            value={protocol.trial_rationale || ""}
            onChange={onChange("trial_rationale")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Trial Constraints */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial Constraints
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            multiple
            rows={3}
            placeholder="Trial Constraints"
            value={protocol.trial_constraints || ""}
            onChange={onChange("trial_constraints")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Target Demographic */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Target Demographic
          </label>
          <p className="text-sm text-[#8c8c8c] italic">
            Specify the target population based on medical relevance(e.g.,
            diagnostics, conditions), not eligibility (age, race, gender).
          </p>
        </div>
        <div className="col-span-9">
          <div className="space-y-2">
            {target_demographic.map((item, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <div className="flex-1">
                  <TextField
                    value={item}
                    onChange={(e) =>
                      onChangeTargetDemographicRecord(idx, e.target.value)
                    }
                    placeholder="Target Demographic"
                    variant="primary"
                    className="w-full"
                  />
                </div>
                <button
                  onClick={() => onRemoveTargetDemographicRecord(idx)}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                >
                  <DeleteOutlined />
                </button>
              </div>
            ))}
            <Button
              title="Add New Row"
              size="small"
              onClick={onAddTargetDemographicRecord}
            />
          </div>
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
