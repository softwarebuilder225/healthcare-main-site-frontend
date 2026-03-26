import React, { useEffect, useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";

import Button from "../Button";
import TextField from "../TextField";
import CreatableAutocomplete from "../CreatableAutocomplete";
import FileUploader from "../FileUploader";
import { MyTrialFormProps } from "@/types/my-trials";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";

interface FilterValues {
  tags: string[];
  trial_identifiers: string[];
  conditions: string[];
  interventions: string[];
  primary_sponsors: string[];
  all_sponsors: string[];
  status: { value: string; label: string }[];
}

export default function MyTrialsForm({
  trial,
  isAddMode,
  isAdmin = false,
  docFiles,
  onChange,
  onAddDocFile,
  onChangeDocFile,
  onRemoveDocFile,
  onChangeConditions,
  onFilterValuesLoaded,
}: MyTrialFormProps & { onFilterValuesLoaded?: () => void }) {
  const [filterValues, setFilterValues] = useState<FilterValues>({
    tags: [],
    trial_identifiers: [],
    conditions: [],
    interventions: [],
    primary_sponsors: [],
    all_sponsors: [],
    status: [],
  });

  useEffect(() => {
    agenticPlatformGeneralFilterValues({ module: "my_trials_dashboard" })
      .then((data) => {
        if (data) {
          setFilterValues(data);
        }
      })
      .catch(console.error)
      .finally(() => {
        onFilterValuesLoaded?.();
      });
  }, []);

  return (
    <div className="max-w-[83%] mx-auto">
      <div className="grid grid-cols-12 gap-6">
        {/* Trial ID */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial ID <span className="text-red-500">*</span>
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Trial ID here"
            value={trial.trial_id}
            onChange={onChange("trial_id")}
            disabled={isAdmin ? false : !isAddMode} // Admins can edit trial_id, regular users cannot edit after creation
            variant="primary"
          />
        </div>

        {/* Trial Title */}
        <>
          <div className="col-span-3">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Trial Title
            </label>
          </div>
          <div className="col-span-9">
            <TextField
              placeholder="Enter your Trial Title here"
              value={trial.trial_title || ""}
              onChange={onChange("trial_title")}
              variant="primary"
              className="w-full"
            />
          </div>
        </>

        {/* My Trials Version Name */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Version Name
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter your Version Name here"
            value={trial.my_trials_version_name || ""}
            onChange={onChange("my_trials_version_name")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Official Title */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Official Title
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter the official title"
            value={trial.official_title || ""}
            onChange={onChange("official_title")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Trial Identifiers */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Trial Identifiers
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={filterValues.trial_identifiers.map((v) => ({ label: v, value: v }))}
            value={(trial.trial_identifiers || []).map((value: string) => ({
              label: value,
              value,
            }))}
            onChange={(newValues) =>
              onChange("trial_identifiers")(
                (newValues || []).map((v: any) => v.value)
              )
            }
            placeholder="Enter trial identifiers"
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
            options={filterValues.conditions.map((v) => ({ label: v, value: v }))}
            value={(trial.conditions || []).map((condition: string) => ({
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

        {/* Interventions */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Interventions
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={filterValues.interventions.map((v) => ({ label: v, value: v }))}
            value={(trial.interventions || []).map((value: string) => ({
              label: value,
              value,
            }))}
            onChange={(newValues) =>
              onChange("interventions")(
                (newValues || []).map((v: any) => v.value)
              )
            }
            placeholder="Enter interventions"
            className="w-full"
          />
        </div>

        {/* Phase */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Phase
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter trial phase"
            value={trial.phase || ""}
            onChange={onChange("phase")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Study Type */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Study Type
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter study type"
            value={trial.study_type || ""}
            onChange={onChange("study_type")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Primary Sponsors */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Primary Sponsors
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={filterValues.primary_sponsors.map((v) => ({ label: v, value: v }))}
            value={(trial.primary_sponsors || []).map((value: string) => ({
              label: value,
              value,
            }))}
            onChange={(newValues) =>
              onChange("primary_sponsors")(
                (newValues || []).map((v: any) => v.value)
              )
            }
            placeholder="Enter primary sponsors"
            className="w-full"
          />
        </div>

        {/* All Sponsors */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            All Sponsors
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={filterValues.all_sponsors.map((v) => ({ label: v, value: v }))}
            value={(trial.all_sponsors || []).map((value: string) => ({
              label: value,
              value,
            }))}
            onChange={(newValues) =>
              onChange("all_sponsors")(
                (newValues || []).map((v: any) => v.value)
              )
            }
            placeholder="Enter all sponsors"
            className="w-full"
          />
        </div>

        {/* Study Duration */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Study Duration
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            placeholder="Enter study duration"
            value={trial.study_duration || ""}
            onChange={onChange("study_duration")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Target Enrollment */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Target Enrollment
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            type="number"
            min={1}
            placeholder="Enter target enrollment"
            value={trial.target_enrollment ?? ""}
            onChange={onChange("target_enrollment")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Brief Summary */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Brief Summary
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            multiple
            rows={2}
            placeholder="Enter brief summary"
            value={trial.brief_summary || ""}
            onChange={onChange("brief_summary")}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Detailed Description */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Detailed Description
          </label>
        </div>
        <div className="col-span-9">
          <TextField
            multiple
            rows={5}
            placeholder="Enter detailed description"
            value={trial.detailed_description || ""}
            onChange={onChange("detailed_description")}
            variant="primary"
            className="w-full"
          />
        </div>

        {!isAdmin && (
          <>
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
                <Button
                  title="Add New Document"
                  size="small"
                  onClick={onAddDocFile}
                />
              </div>
            </div>
          </>
        )}

        {/* Status */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Status
          </label>
        </div>
        <div className="col-span-9">
          <select
            value={trial.status || "draft"}
            onChange={(e) =>
              onChange("status")({
                target: { value: e.target.value },
              } as any)
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {filterValues.status.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <div className="col-span-3">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Tags
          </label>
        </div>
        <div className="col-span-9">
          <CreatableAutocomplete
            isMulti
            options={filterValues.tags.map((v) => ({ label: v, value: v }))}
            value={(trial.tags || []).map((tag: string) => ({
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
            value={trial.notes || ""}
            onChange={onChange("notes")}
            variant="primary"
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
