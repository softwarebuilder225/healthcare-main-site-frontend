import React from "react";

import { ResourceOption } from "@/types/pipelines";
import Select from "@/components/ui/Select";

const resourceOptions: ResourceOption[] = [
  { cpu: 512, memory: 1024 },
  { cpu: 1024, memory: 2048 },
  { cpu: 2048, memory: 4096 },
  { cpu: 4096, memory: 8192 },

  { cpu: 8192, memory: 16384 }, // 16 GB (min)
  { cpu: 8192, memory: 20480 }, // 20 GB
  { cpu: 8192, memory: 32768 }, // 32 GB
  { cpu: 8192, memory: 61440 }, // 60 GB (max)

  { cpu: 16384, memory: 32768 }, // 32 GB (min)
  { cpu: 16384, memory: 65536 }, // 64 GB
  { cpu: 16384, memory: 122880 }, // 120 GB (max)
];

type SelectOption = { label: string; value: string };

const selectOptions: SelectOption[] = resourceOptions.map((opt) => ({
  label: `${opt.cpu} vCPU / ${opt.memory} MB`,
  value: `${opt.cpu}-${opt.memory}`,
}));

export default function FargateResourceSelector({
  value,
  onChange,
  disabled,
  error,
  helperText,
}: {
  value?: ResourceOption;
  onChange: (val: ResourceOption) => void;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}) {
  const selectedValue = value
    ? selectOptions.find((o) => o.value === `${value.cpu}-${value.memory}`) ?? null
    : selectOptions[1]; // default: 1024/2048

  return (
    <div className="flex flex-col w-full">
      <label
        className={`block text-sm font-medium mb-1 ${
          error ? "text-destructive" : "text-foreground"
        }`}
      >
        Fargate Resources
      </label>
      <Select
        options={selectOptions}
        value={selectedValue}
        onChange={(option) => {
          if (!option) return;
          const [cpu, memory] = (option as SelectOption).value.split("-").map(Number);
          onChange({ cpu, memory });
        }}
        isDisabled={disabled}
        styles={
          error
            ? {
                control: (provided: any, state: any) => ({
                  ...provided,
                  minHeight: "41.7px",
                  borderRadius: "8px",
                  borderWidth: "2px",
                  borderStyle: "solid",
                  borderColor: "#ef4444",
                  boxShadow: state.isFocused
                    ? "0 0 0 4px rgba(239,68,68,0.15)"
                    : "none",
                  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                  "&:hover": { borderColor: "#ef4444" },
                }),
              }
            : undefined
        }
      />
      {helperText && (
        <div className="text-destructive text-xs mt-1">{helperText}</div>
      )}
    </div>
  );
}
