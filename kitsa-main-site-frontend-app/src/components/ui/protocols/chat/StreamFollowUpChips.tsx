import React from "react";

interface Props {
  questions: string[];
  onClick?: (q: string) => void;
}

function FollowUpQuestion({ text, onClick }: { text: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left text-[13px] text-primary leading-snug px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-all duration-150 w-full active:scale-[0.98] shadow-sm"
    >
      <span className="line-clamp-2">{text}</span>
    </button>
  );
}

export function StreamFollowUpChips({ questions, onClick }: Props) {
  if (questions.length === 0) return null;

  return (
    <div className="mt-4 flex flex-col gap-2">
      {questions.map((q, idx) => (
        <FollowUpQuestion key={idx} text={q} onClick={() => onClick?.(q)} />
      ))}
    </div>
  );
}
