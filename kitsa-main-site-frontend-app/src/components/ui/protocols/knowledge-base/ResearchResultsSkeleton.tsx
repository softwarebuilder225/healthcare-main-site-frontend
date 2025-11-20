import React from "react";
import { LoadingOutlined } from "@ant-design/icons";

export default function ResearchResultsSkeleton() {
  return (
    <div className="flex-1 flex flex-col w-full">
      {/* Header skeleton */}
      <div className="h-[65px] p-[13px] border-b bg-white flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>

      {/* Tabs skeleton */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <div className="h-4 w-48 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-56 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>

      {/* Inline loading notice */}
      <div className="text-center py-8 px-4">
        <LoadingOutlined className="text-2xl text-gray-400 mb-3 animate-spin" />
        <p className="text-sm text-gray-500 mb-1">Loading research results...</p>
        <p className="text-xs text-gray-400">Please wait</p>
      </div>

      {/* Table skeleton */}
      <div className="flex-1 p-6 overflow-y-auto bg-gray-50 min-h-0">
        <div className="border border-gray-200 rounded-lg bg-white p-4 space-y-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b last:border-b-0 pb-3"
            >
              <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}