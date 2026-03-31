import React, { memo, useState } from "react";

interface Props {
  questions: string[];
  mode: "free_text" | "confirm_reject";
  onSubmit: (answers: Record<string, string>) => void;
  onDismiss?: () => void;
}

/**
 * Modal for answering planning questions from the generation pipeline.
 *
 * - `free_text` mode: textarea per question
 * - `confirm_reject` mode: confirm / reject buttons per question
 */
function StreamQuestionsModal({ questions, mode, onSubmit, onDismiss }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    // confirm_reject: default every replacement to "confirm" so the Continue
    // button is enabled immediately — matches the backend default in _apply_user_answers.
    // free_text: start empty so the user must fill in every field.
    Object.fromEntries(questions.map((q) => [q, mode === "confirm_reject" ? "confirm" : ""]))
  );

  const handleFreeTextChange = (q: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [q]: value }));
  };

  const handleConfirmReject = (q: string, answer: "confirm" | "reject") => {
    setAnswers((prev) => ({ ...prev, [q]: answer }));
  };

  const allAnswered = questions.every((q) => answers[q].trim() !== "");

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onDismiss} />

      {/* Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden z-10">
        {/* Header */}
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="text-amber-500">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <h2 className="text-base font-semibold text-gray-900">AI needs your input</h2>
          <p className="text-xs text-gray-500 ml-auto">Required to continue generation</p>
        </div>

        {/* Questions */}
        <div className="px-5 py-4 space-y-4 max-h-96 overflow-y-auto">
          {questions.map((q, idx) => (
            <div key={idx}>
              <p className="text-sm text-gray-800 mb-2">
                <span className="font-medium text-gray-500 mr-1">{idx + 1}.</span>
                {q}
              </p>

              {mode === "free_text" ? (
                <textarea
                  value={answers[q]}
                  onChange={(e) => handleFreeTextChange(q, e.target.value)}
                  rows={2}
                  placeholder="Your answer…"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 resize-none"
                />
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmReject(q, "confirm")}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors
                      ${answers[q] === "confirm"
                        ? "bg-green-600 text-white border-green-600"
                        : "bg-white text-green-700 border-green-300 hover:bg-green-50"
                      }`}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmReject(q, "reject")}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors
                      ${answers[q] === "reject"
                        ? "bg-red-600 text-white border-red-600"
                        : "bg-white text-red-700 border-red-300 hover:bg-red-50"
                      }`}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-100 bg-gray-50">
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="px-4 py-1.5 text-sm text-gray-600 hover:text-gray-900"
            >
              Skip
            </button>
          )}
          <button
            type="button"
            onClick={() => onSubmit(answers)}
            disabled={!allAnswered}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
          >
            Continue Generation
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(StreamQuestionsModal);
