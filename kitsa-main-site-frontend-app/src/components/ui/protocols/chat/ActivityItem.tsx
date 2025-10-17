import React from "react";
import { EyeOutlined } from "@ant-design/icons";

import { SectionEvent } from "@/types/protocol-agent";
import ProfileImage from "../../ProfileImage";

interface ActivityItemProps {
  event: SectionEvent;
  onShowEventDetails: (event: SectionEvent) => void;
}

export default function ActivityItem({
  event,
  onShowEventDetails,
}: ActivityItemProps) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
        <ProfileImage
          src={
            event.user_details.profile_photo_thumbnail_url ||
            "/images/profile.png"
          }
          alt={event.user_details.name || "User"}
          className="w-8 h-8 rounded-full object-cover border"
        />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-900">
          <span className="font-medium">{event.user_details.name}</span>{" "}
          {event.version_name}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {event.formatted_timestamp}
        </p>
      </div>
      <button
        onClick={() => onShowEventDetails(event)}
        className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
        aria-label="View details"
      >
        <EyeOutlined className="text-base" />
      </button>
    </div>
  );
}
