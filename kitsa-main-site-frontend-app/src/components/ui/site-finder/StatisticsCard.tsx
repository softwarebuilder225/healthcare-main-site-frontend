import React, { ReactNode } from "react";
import { Icon } from "@iconify/react";

const StatisticsCard: React.FC<{
  label: string;
  value: string | number;
  colorClass: string;
  iconName: string;
}> = ({ label, value, colorClass, iconName }) => (
  <div className="p-3 rounded-[12px] border border-[#DDDDDD] flex flex-row justify-between items-start">
    <div className="flex flex-col gap-1">
      <p className={`text-base font-semibold ${colorClass}`}>{value}</p>
      <p className="text-sm text-[#3E3E3E] font-medium">{label}</p>
    </div>
    <div className="bg-[#DBEAFE] rounded-[6px] p-[6px]">
      <Icon icon={iconName} width="14" height="14" className="text-[#133882]" />
    </div>
  </div>
);

export default StatisticsCard;
