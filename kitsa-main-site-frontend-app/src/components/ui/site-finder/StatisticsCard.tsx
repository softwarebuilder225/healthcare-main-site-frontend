import React, { ReactNode } from "react";
import { Icon } from "@iconify/react";

const StatisticsCard: React.FC<{
  label: string;
  value: string | number;
  colorClass: string;
  iconName: string;
}> = ({ label, value, colorClass, iconName }) => (
  <div className="p-3 rounded-xl border border-gray-200  bg-gradient-to-r from-white to-[#EFF6FF] flex flex-row justify-between items-start">
    <div className="flex flex-col gap-1">
      <p className={`text-xl font-semibold ${colorClass}`}>{value}</p>
      <p className="text-xs text-[#4A5565] tracking-wider mb-1">{label}</p>
    </div>
    <div className="bg-[#DBEAFE] rounded-[40px] p-1.5">
      <Icon icon={iconName} width="16" height="16" className="text-[#4A5565]" />
    </div>
  </div>
);

export default StatisticsCard;
