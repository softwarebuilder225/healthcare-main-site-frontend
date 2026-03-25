import React from "react";

interface Props {
  questions: string[];
  onClick?: (q: string) => void;
}

/**
 * Follow-up question suggestion chips.
 */
export function StreamFollowUpChips({ questions, onClick }: Props) {
  if (questions.length === 0) return null;

  return (
    <div className="mt-3">
      <p className="text-xs font-medium text-gray-500 mb-1.5">Suggested follow-ups</p>
      <div className="flex flex-wrap gap-1.5">
        {questions.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onClick?.(q)}
            className="text-xs text-left px-2.5 py-1 rounded-full border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors leading-snug"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
