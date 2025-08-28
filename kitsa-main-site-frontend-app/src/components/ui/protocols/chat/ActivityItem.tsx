import React from "react";

import { UserOutlined } from "@ant-design/icons";

import { SectionEvent } from "@/types/protocol-agent";

interface ActivityItemProps {
  event: SectionEvent;
}

export default function ActivityItem({ event }: ActivityItemProps) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
        <UserOutlined className="text-gray-600 text-sm" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-900">
          <span className="font-medium">{event.user_name}</span>{" "}
          {event.version_name}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {event.formatted_timestamp}
        </p>
      </div>
    </div>
  );
}

/**
 * May need to cover the following styles later:
 *
  <div className="flex items-start gap-4">
    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
      <CheckOutlined className="text-green-600 text-sm" />
    </div>
    <div className="flex-1">
      <p className="text-sm text-gray-900">
        <span className="font-medium">Mike Chen</span> marked as{" "}
        <span className="font-medium text-green-600">
          Approved
        </span>
      </p>
      <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
    </div>
  </div>

  <div className="flex items-start gap-4">
    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
      <UserOutlined className="text-blue-600 text-sm" />
    </div>
    <div className="flex-1">
      <p className="text-sm text-gray-900">
        <span className="font-medium">John Smith</span> added
        feedback
      </p>
      <p className="text-xs text-gray-500 mt-1">5 hours ago</p>
    </div>
  </div>

  <div className="flex items-start gap-4">
    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
    </div>
    <div className="flex-1">
      <p className="text-sm text-gray-900">
        <span className="font-medium">Dr. Jane Doe</span>{" "}
        requested changes
      </p>
      <p className="text-xs text-gray-500 mt-1">1 day ago</p>
    </div>
  </div>

  <div className="flex items-start gap-4">
    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
      <UserOutlined className="text-gray-600 text-sm" />
    </div>
    <div className="flex-1">
      <p className="text-sm text-gray-900">
        <span className="font-medium">Mike Chen</span> submitted
        for review
      </p>
      <p className="text-xs text-gray-500 mt-1">2 days ago</p>
    </div>
  </div>
 */
