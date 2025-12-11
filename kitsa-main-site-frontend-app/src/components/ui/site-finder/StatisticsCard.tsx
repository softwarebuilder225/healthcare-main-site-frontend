import React from "react";

const StatisticsCard: React.FC<{
  label: string;
  value: string | number;
  colorClass: string;
}> = ({ label, value, colorClass }) => (
  <div className="p-3 rounded-xl bg-[#F9FAFC] border border-[#DDDDDD] flex flex-row justify-center">
    <div className="flex flex-col gap-1 items-center">
      <p className={`text-base font-semibold ${colorClass}`}>{value}</p>
      <p className="text-sm text-[#3E3E3E]">{label}</p>
    </div>
  </div>
);

export default StatisticsCard;
