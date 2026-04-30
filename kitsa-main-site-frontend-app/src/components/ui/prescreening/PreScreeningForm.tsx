import React from "react";

import TextField from "../TextField";
import CreatableAutocomplete from "../CreatableAutocomplete";
import Select from "../Select";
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
    <div className="rounded-xl border border-border bg-card shadow-sm p-6 flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Trial Identifier */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">
            Trial Identifier <span className="text-destructive">*</span>
          </label>
          <TextField
            placeholder="Enter your Trial Identifier here"
            value={data.trial_identifier}
            onChange={onChange("trial_identifier")}
            variant="primary"
          />
        </div>

        {/* Protocol Version Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">
            Protocol Version Name
          </label>
          <TextField
            placeholder="Enter Protocol Version Name here"
            value={data.protocol_version_name || ""}
            onChange={onChange("protocol_version_name")}
            variant="primary"
          />
        </div>
      </div>

      {/* Trial Title */}
      {(isAddMode || !isAdmin) && (
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">
            Trial Title
          </label>
          <TextField
            placeholder="Enter your Trial Title here"
            value={data.trial_title || ""}
            onChange={onChange("trial_title")}
            variant="primary"
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Conditions */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">
            Conditions
          </label>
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
          />
        </div>

        {/* Sponsors */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">
            Sponsors
          </label>
          <CreatableAutocomplete
            isMulti
            options={[]}
            value={(data.sponsors || []).map((item: string) => ({
              label: item,
              value: item,
            }))}
            onChange={(newValues) =>
              onChangeSponsors((newValues || []).map((v: any) => v.value))
            }
            placeholder="Enter sponsors"
          />
        </div>
      </div>

      {!isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">
              Status
            </label>
            <Select
              value={statusOptions.find((o) => o.value === (data.status || "draft")) || null}
              onChange={(option: any) =>
                onChange("status")({ target: { value: option?.value ?? "" } } as any)
              }
              options={statusOptions}
            />
          </div>

          {/* Tags */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">
              Tags
            </label>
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
            />
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">Tags</label>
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
          />
        </div>
      )}

      {/* Notes */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold text-foreground">Notes</label>
        <TextField
          multiple
          rows={6}
          placeholder="Add any additional notes"
          value={data.notes || ""}
          onChange={onChange("notes")}
          variant="primary"
        />
      </div>
    </div>
  );
}
