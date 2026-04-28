"use client";

import React, { memo, useState } from "react";
import { ChevronRight, Lightbulb } from "lucide-react";
import { DotEllipsis } from "@/components/ui/protocols/chat/DotEllipsis";

interface Props {
  id: string;
  content: string;
  isStreaming: boolean;
}

function StreamThinkingItem({ content, isStreaming }: Props) {
  const [open, setOpen] = useState(false);
  const hasContent = content.trim().length > 0;

  return (
    <div className="flex items-start gap-2 justify-start">

      <div className="flex-1 min-w-0 max-w-[85%] my-2">
        <button
          type="button"
          onClick={() => (hasContent && !isStreaming ? setOpen((v) => !v) : undefined)}
          className="flex items-center gap-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {isStreaming ? (
            <span className="inline-block w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
            />
          )}
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
          <span className="font-medium">
            {isStreaming ? (
              <span className="inline-flex items-center gap-1">
                Thinking
                <DotEllipsis />
              </span>
            ) : (
              "Thought"
            )}
          </span>
        </button>

        {open && hasContent && (
          <div className="ml-[22px] mt-1.5 pl-4 border-l-2 border-border">
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{content}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(StreamThinkingItem);
