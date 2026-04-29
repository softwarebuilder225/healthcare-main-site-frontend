import React from "react";

import { ResourceOption } from "@/types/pipelines";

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
  return (
    <div className="flex flex-col w-full">
      <label
        className={`block text-sm font-medium mb-1 ${
          error ? "text-red-600" : "text-foreground"
        }`}
      >
        Fargate Resources
      </label>
      <select
        className={`w-full border rounded p-2 ${error ? "border-red-500" : ""}`}
        value={
          value
            ? `${value.cpu}-${value.memory}`
            : `${resourceOptions[0].cpu}-${resourceOptions[0].memory}`
        }
        onChange={(e) => {
          const [cpu, memory] = e.target.value.split("-").map(Number);
          onChange({ cpu, memory });
        }}
        disabled={disabled}
      >
        {resourceOptions.map((opt) => (
          <option
            key={`${opt.cpu}-${opt.memory}`}
            value={`${opt.cpu}-${opt.memory}`}
          >
            {opt.cpu} vCPU / {opt.memory} MB
          </option>
        ))}
      </select>
      {helperText && (
        <div className="text-green-500 text-xs mt-1">{helperText}</div>
      )}
    </div>
  );
}
