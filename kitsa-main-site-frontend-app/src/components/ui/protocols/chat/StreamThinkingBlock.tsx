import React, { useState } from "react";
import { ChevronRight, Lightbulb } from "lucide-react";
import type { ThinkingBlock } from "@/components/ui/protocols/chat/StreamTypes";

interface Props {
  blocks: ThinkingBlock[];
}

export function StreamThinkingBlock({ blocks }: Props) {
  const [open, setOpen] = useState(false);

  if (blocks.length === 0) return null;

  const fullText = blocks.map((b) => b.content).join("\n\n---\n\n");

  return (
    <div className="my-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronRight
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
        />
        <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
        <span className="font-medium">Thought process</span>
      </button>

      {open && (
        <div className="ml-[22px] mt-1.5 pl-4 border-l-2 border-border">
          <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{fullText}</p>
        </div>
      )}
    </div>
  );
}
