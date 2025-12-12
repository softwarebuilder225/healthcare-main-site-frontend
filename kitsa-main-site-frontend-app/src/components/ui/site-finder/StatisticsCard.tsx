import React from "react";

const StatisticsCard: React.FC<{
  label: string;
  value: string | number;
  colorClass: string;
}> = ({ label, value, colorClass }) => (
  <div className="px-4 py-2 rounded-xl bg-[#F9FAFC] hover:bg-[#F1F1F1] hover:cursor-pointer border border-[#DDDDDD] flex flex-row justify-center">
    <div className="flex flex-col gap-1 items-center">
      <span className={`text-base font-semibold leading-none ${colorClass}`}>
        {value}
      </span>
      <span className="text-xs text-[#3E3E3E]">{label}</span>
    </div>
  </div>
);

export default StatisticsCard;
