import React, { useEffect, useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";

import Button from "../Button";
import TextField from "../TextField";
import RichTextEditor from "../RichTextEditor";
import CreatableAutocomplete from "../CreatableAutocomplete";
import Select from "../Select";
import FileUploader from "../FileUploader";
import {
  MyTrialFormProps,
  MyTrialsDashboardFilterValues,
} from "@/types/my-trials";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";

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
  initialFilterValues,
}: MyTrialFormProps) {
  const [filterValues, setFilterValues] = useState<MyTrialsDashboardFilterValues>(
    initialFilterValues ?? {
      tags: [],
      trial_identifiers: [],
      conditions: [],
      interventions: [],
      primary_sponsors: [],
      all_sponsors: [],
      status: [],
    }
  );

  useEffect(() => {
    if (initialFilterValues !== undefined) {
      if (initialFilterValues !== null) {
        setFilterValues(initialFilterValues);
      }
      return;
    }

    agenticPlatformGeneralFilterValues({ module: "my_trials_dashboard" })
      .then((data) => {
        if (data) {
          setFilterValues(data);
        }
      })
      .catch(console.error);
  }, [initialFilterValues]);

  return (
    <div className="space-y-8">

      {/* Section: Identification */}
      <div>
        <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
          Identification
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Trial ID <span className="text-red-500">*</span>
            </label>
            <TextField
              placeholder="Enter trial ID"
              value={trial.trial_id}
              onChange={onChange("trial_id")}
              disabled={isAdmin ? false : !isAddMode}
              variant="primary"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Version Name
            </label>
            <TextField
              placeholder="Enter version name"
              value={trial.my_trials_version_name || ""}
              onChange={onChange("my_trials_version_name")}
              variant="primary"
              className="w-full"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-2">
              Trial Identifiers
            </label>
            <CreatableAutocomplete
              isMulti
              options={filterValues.trial_identifiers.map((v) => ({ label: v, value: v }))}
              value={(trial.trial_identifiers || []).map((value: string) => ({ label: value, value }))}
              onChange={(newValues) =>
                onChange("trial_identifiers")((newValues || []).map((v: any) => v.value))
              }
              placeholder="Enter trial identifiers"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Section: Titles */}
      <div>
        <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
          Titles
        </h3>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Trial Title
            </label>
            <TextField
              placeholder="Enter trial title"
              value={trial.trial_title || ""}
              onChange={onChange("trial_title")}
              variant="primary"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Official Title
            </label>
            <TextField
              placeholder="Enter official title"
              value={trial.official_title || ""}
              onChange={onChange("official_title")}
              variant="primary"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Section: Clinical Details */}
      <div>
        <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
          Clinical Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Phase
            </label>
            <TextField
              placeholder="e.g. Phase 2"
              value={trial.phase || ""}
              onChange={onChange("phase")}
              variant="primary"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Study Type
            </label>
            <TextField
              placeholder="e.g. Interventional"
              value={trial.study_type || ""}
              onChange={onChange("study_type")}
              variant="primary"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Study Duration
            </label>
            <TextField
              placeholder="e.g. 24 months"
              value={trial.study_duration || ""}
              onChange={onChange("study_duration")}
              variant="primary"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Target Enrollment
            </label>
            <TextField
              type="number"
              min={1}
              placeholder="e.g. 200"
              value={trial.target_enrollment ?? ""}
              onChange={onChange("target_enrollment")}
              variant="primary"
              className="w-full"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-2">
              Conditions
            </label>
            <CreatableAutocomplete
              isMulti
              options={filterValues.conditions.map((v) => ({ label: v, value: v }))}
              value={(trial.conditions || []).map((condition: string) => ({ label: condition, value: condition }))}
              onChange={(newValues) =>
                onChangeConditions((newValues || []).map((v: any) => v.value))
              }
              placeholder="Enter conditions"
              className="w-full"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-2">
              Interventions
            </label>
            <CreatableAutocomplete
              isMulti
              options={filterValues.interventions.map((v) => ({ label: v, value: v }))}
              value={(trial.interventions || []).map((value: string) => ({ label: value, value }))}
              onChange={(newValues) =>
                onChange("interventions")((newValues || []).map((v: any) => v.value))
              }
              placeholder="Enter interventions"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Section: Sponsors */}
      <div>
        <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
          Sponsors
        </h3>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Primary Sponsors
            </label>
            <CreatableAutocomplete
              isMulti
              options={filterValues.primary_sponsors.map((v) => ({ label: v, value: v }))}
              value={(trial.primary_sponsors || []).map((value: string) => ({ label: value, value }))}
              onChange={(newValues) =>
                onChange("primary_sponsors")((newValues || []).map((v: any) => v.value))
              }
              placeholder="Enter primary sponsors"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              All Sponsors
            </label>
            <CreatableAutocomplete
              isMulti
              options={filterValues.all_sponsors.map((v) => ({ label: v, value: v }))}
              value={(trial.all_sponsors || []).map((value: string) => ({ label: value, value }))}
              onChange={(newValues) =>
                onChange("all_sponsors")((newValues || []).map((v: any) => v.value))
              }
              placeholder="Enter all sponsors"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Section: Description */}
      <div>
        <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
          Description
        </h3>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Brief Summary
            </label>
            <RichTextEditor
              value={trial.brief_summary || ""}
              onChange={(html) => onChange("brief_summary")(html)}
              placeholder="Enter brief summary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Detailed Description
            </label>
            <RichTextEditor
              value={trial.detailed_description || ""}
              onChange={(html) => onChange("detailed_description")(html)}
              placeholder="Enter detailed description"
            />
          </div>
        </div>
      </div>

      {/* Section: Management */}
      <div>
        <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
          Management
        </h3>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Status
            </label>
            <Select
              value={filterValues.status.find((o) => o.value === (trial.status || "draft")) ?? null}
              onChange={(opt: any) =>
                onChange("status")({ target: { value: opt?.value ?? "" } } as any)
              }
              options={filterValues.status}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Tags
            </label>
            <CreatableAutocomplete
              isMulti
              options={filterValues.tags.map((v) => ({ label: v, value: v }))}
              value={(trial.tags || []).map((tag: string) => ({ label: tag, value: tag }))}
              onChange={(newValues) =>
                onChange("tags")({
                  target: { value: (newValues || []).map((v: any) => v.value) },
                } as any)
              }
              placeholder="Add tags"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Notes
            </label>
            <TextField
              multiple
              rows={4}
              placeholder="Add any additional notes"
              value={trial.notes || ""}
              onChange={onChange("notes")}
              variant="primary"
              className="w-full"
            />
          </div>

          {!isAdmin && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Upload Trial Documents
              </label>
              <div className="space-y-2">
                {docFiles.map((file) => (
                  <div key={file.id} className="flex gap-2 items-center">
                    <div className="flex-1 flex items-center gap-2">
                      <FileUploader
                        handleChange={(newFile) => onChangeDocFile(newFile, file.id)}
                        name={`file-${file.id}`}
                        types={["PDF", "DOC", "DOCX"]}
                        className="flex-1"
                      />
                      <span className="text-sm text-muted-foreground whitespace-nowrap">
                        {file.name ? `File name: ${file.name}` : "no files uploaded yet"}
                      </span>
                    </div>
                    <button
                      onClick={() => onRemoveDocFile(file.id)}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                    >
                      <DeleteOutlined />
                    </button>
                  </div>
                ))}
                <Button title="Add New Document" size="small" onClick={onAddDocFile} />
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
