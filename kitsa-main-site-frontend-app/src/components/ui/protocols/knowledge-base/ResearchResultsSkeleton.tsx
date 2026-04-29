import React from "react";
import { LoadingOutlined } from "@ant-design/icons";

export default function ResearchResultsSkeleton() {
  return (
    <div className="flex-1 flex flex-col w-full">
      {/* Header skeleton */}
      <div className="h-[65px] p-[13px] border-b bg-card flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="h-4 w-40 bg-muted rounded animate-pulse" />
          <div className="h-4 w-24 bg-muted rounded animate-pulse" />
        </div>
      </div>

      {/* Tabs skeleton */}
      <div className="border-b border-border px-6 py-4">
        <div className="flex items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <div className="h-4 w-48 bg-muted rounded animate-pulse" />
            <div className="h-4 w-56 bg-muted rounded animate-pulse" />
          </div>
          <div className="h-8 w-32 bg-muted rounded animate-pulse" />
        </div>
      </div>

      {/* Inline loading notice */}
      <div className="text-center py-8 px-4">
        <LoadingOutlined className="text-2xl text-muted-foreground mb-3 animate-spin" />
        <p className="text-sm text-muted-foreground mb-1">Loading research results...</p>
        <p className="text-xs text-muted-foreground">Please wait</p>
      </div>

      {/* Table skeleton */}
      <div className="flex-1 p-6 overflow-y-auto bg-background min-h-0">
        <div className="border border-border rounded-lg bg-card p-4 space-y-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b last:border-b-0 pb-3"
            >
              <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
              <div className="h-4 w-16 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}