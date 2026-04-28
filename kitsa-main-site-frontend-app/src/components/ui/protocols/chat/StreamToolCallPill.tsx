import React, { useState } from "react";
import { ChevronRight, Search, Wrench, Check } from "lucide-react";
import type { ToolCall } from "./StreamTypes";

const TOOL_ICONS: Record<string, React.ReactNode> = {
  get_knowledge_context: <Search className="h-3.5 w-3.5" />,
  search_knowledge_base: <Search className="h-3.5 w-3.5" />,
};

interface Props {
  toolCall: ToolCall;
}

export function StreamToolCallPill({ toolCall }: Props) {
  const [open, setOpen] = useState(false);
  const icon = TOOL_ICONS[toolCall.name] ?? <Wrench className="h-3.5 w-3.5" />;
  const label = toolCall.displayName || toolCall.name;

  return (
    <div className="my-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronRight
          className={`h-3.5 w-3.5 transition-transform duration-200 flex-shrink-0 ${open ? "rotate-90" : ""}`}
        />
        <span className="text-muted-foreground">{icon}</span>
        <span className="font-medium">{label}</span>
        {toolCall.isComplete ? (
          <Check className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
        ) : (
          <span className="inline-block w-3 h-3 border-2 border-border border-t-transparent rounded-full animate-spin flex-shrink-0" />
        )}
      </button>

      {open && (
        <div className="ml-[22px] mt-1.5 pl-4 border-l-2 border-border">
          {toolCall.isComplete ? (
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
              {toolCall.result || <span className="italic">No content</span>}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground italic">Waiting for result…</p>
          )}
        </div>
      )}
    </div>
  );
}
