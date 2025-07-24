import React, { ReactNode } from "react";

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const getStatusClass = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    if (normalizedStatus === "recruiting") return "bg-green-100 text-green-800";
    if (normalizedStatus === "completed") return "bg-blue-100 text-blue-800";
    if (normalizedStatus === "active not recruiting")
      return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusClass(
        status
      )}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
