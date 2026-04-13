import React from "react";

interface Props {
  questions: string[];
  onClick?: (q: string) => void;
}

function FollowUpQuestion({ text, onClick }: { text: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left text-[13px] text-indigo-500 leading-snug px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition-all duration-150 w-full active:scale-[0.98] shadow-sm"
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
