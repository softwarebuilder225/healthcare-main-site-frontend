import React, { memo } from "react";
import { Lightbulb } from "lucide-react";
import { DotEllipsis } from "@/components/ui/protocols/chat/DotEllipsis";

/**
 * Shown between the last user message and the first agent content while
 * waiting for the backend to start streaming.  Once the first thinking /
 * tool-result / text item arrives this indicator is removed from the list.
 */
export function StreamProcessingIndicator() {
  return (
    <div className="flex items-start gap-2 justify-start">
      <div className="flex-1 min-w-0 max-w-[85%]">
        <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
          <span className="inline-block w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
          <span className="font-medium inline-flex items-center gap-1">
            <span>Thinking</span>
            <DotEllipsis />
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(StreamProcessingIndicator);
