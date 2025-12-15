import React from "react";
import { weightOptions } from "@/constants/prescreening";

export default function WeightSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const getWeightStyle = (weight: string) => {
    switch (weight) {
      case "highest":
        return "bg-red-500 text-white border-red-500";
      case "high":
        return "bg-orange-500 text-white border-orange-500";
      case "medium":
        return "bg-yellow-500 text-white border-yellow-500";
      case "low":
        return "bg-blue-500 text-white border-blue-500";
      default:
        return "bg-white text-gray-700 border-gray-300";
    }
  };

  const getOptionStyle = (weight: string) => {
    switch (weight) {
      case "highest":
        return { backgroundColor: "#ef4444", color: "white" };
      case "high":
        return { backgroundColor: "#f97316", color: "white" };
      case "medium":
        return { backgroundColor: "#eab308", color: "white" };
      case "low":
        return { backgroundColor: "#3b82f6", color: "white" };
      default:
        return { backgroundColor: "white", color: "#374151" };
    }
  };

  return (
    <select
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full px-3 py-1.5 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer ${getWeightStyle(
        value
      )}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='${
          value ? "%23ffffff" : "%236b7280"
        }' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
        backgroundPosition: "right 0.5rem center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "1.5em 1.5em",
        paddingRight: "2.5rem",
      }}
    >
      <option value="" style={getOptionStyle("")}>
        None
      </option>
      {weightOptions.map((weight) => (
        <option
          key={weight.id}
          value={weight.id}
          style={getOptionStyle(weight.id)}
        >
          {weight.label}
        </option>
      ))}
    </select>
  );
}
