import React from "react";

interface Props {
  questions: string[];
  onClick?: (q: string) => void;
}

/**
 * Follow-up question suggestion chips — matches MessageItem styling.
 */
export function StreamFollowUpChips({ questions, onClick }: Props) {
  if (questions.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="text-xs font-medium text-gray-700 mb-1">Follow-up questions</div>
      <div className="flex flex-wrap gap-2">
        {questions.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onClick?.(q)}
            className="text-xs text-start px-2 py-1 rounded border border-gray-200 bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
            title={q}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
