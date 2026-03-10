import React from "react";
import { EyeOutlined } from "@ant-design/icons";

import ProfileImage from "@/components/ui/ProfileImage";
import { WorkflowActivity } from "@/types/protocol-agent";
import { formatDate } from "@/utils";

interface ActivityItemProps {
  activity: WorkflowActivity;
  onShowActivityDetails: (activity: WorkflowActivity) => void;
}

export default function ActivityItem({
  activity,
  onShowActivityDetails,
}: ActivityItemProps) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
        <ProfileImage
          src={
            activity.user_details.profile_photo_thumbnail_url ||
            "/images/profile.png"
          }
          alt={activity.user_details.name || "User"}
          className="w-8 h-8 rounded-full object-cover border"
        />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-900">
          <span className="font-medium">{activity.user_details.name}</span>{" "}
          {activity.activity_label}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {formatDate(activity.created_at)}
        </p>
      </div>
      <button
        onClick={() => onShowActivityDetails(activity)}
        className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
        aria-label="View details"
      >
        <EyeOutlined className="text-base" />
      </button>
    </div>
  );
}
