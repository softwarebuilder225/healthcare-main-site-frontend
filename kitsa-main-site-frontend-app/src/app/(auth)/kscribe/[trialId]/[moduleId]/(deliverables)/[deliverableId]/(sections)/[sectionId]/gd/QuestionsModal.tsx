"use client";

import React from "react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

interface QuestionsModalProps {
  questions: string[];
  answers: string[];
  /** "free_text" = new-doc (awaiting_user) — user types answers.
   *  "confirm_reject" = existing-doc (generation_question) — user confirms or rejects each replacement. */
  mode?: "free_text" | "confirm_reject";
  onChangeAnswer: (index: number, value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export function QuestionsModal({
  questions,
  answers,
  mode = "free_text",
  onChangeAnswer,
  onCancel,
  onSubmit,
}: QuestionsModalProps) {
  const allAnswered =
    mode === "confirm_reject"
      ? // confirm_reject: every answer must be "confirm" or "reject" (defaults to "confirm" so always true)
        answers.length > 0 && answers.every((a) => a === "confirm" || a === "reject")
      : // free_text: every textarea must have at least one non-space character
        answers.length > 0 && answers.every((a) => a.trim().length > 0);

  const title =
    mode === "confirm_reject"
      ? "Review proposed changes"
      : "We need a few details before we can continue";

  const subtitle =
    mode === "confirm_reject"
      ? "The AI has compared your uploaded document against the latest approved database drafts. Please confirm which sections you want to replace."
      : "The AI needs clarifying information to generate an accurate document.";

  const submitLabel =
    mode === "confirm_reject" ? "Apply confirmed changes ▶" : "Continue Generation ▶";

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      size="xl"
      customHeader={
        <div>
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        </div>
      }
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="tertiary" title="Cancel" onClick={onCancel} />
          <Button
            variant="secondary"
            title={submitLabel}
            disabled={!allAnswered}
            onClick={onSubmit}
          />
        </div>
      }
    >
      <div className="px-6 py-4 space-y-4">
        {questions.map((q, idx) =>
          mode === "confirm_reject" ? (
            // ── Confirm / Reject card ─────────────────────────────────────────
            <div
              key={idx}
              className="border border-gray-200 rounded-lg p-4 space-y-3"
            >
              <p className="text-sm text-gray-800 leading-snug">{q}</p>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => onChangeAnswer(idx, "reject")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                    answers[idx] === "reject"
                      ? "bg-red-50 border-red-400 text-red-700"
                      : "border-gray-300 text-gray-600 hover:border-gray-400"
                  }`}
                >
                  ✗ Keep
                </button>
                <button
                  type="button"
                  onClick={() => onChangeAnswer(idx, "confirm")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                    answers[idx] === "confirm"
                      ? "bg-green-50 border-green-500 text-green-700"
                      : "border-gray-300 text-gray-600 hover:border-gray-400"
                  }`}
                >
                  ✓ Replace
                </button>
              </div>
            </div>
          ) : (
            // ── Free-text textarea ────────────────────────────────────────────
            <div key={idx}>
              <label className="block text-sm text-gray-800 mb-1.5">
                {idx + 1}. {q}
              </label>
              <textarea
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Your answer…"
                value={answers[idx] || ""}
                onChange={(e) => onChangeAnswer(idx, e.target.value)}
              />
            </div>
          )
        )}
      </div>
    </Modal>
  );
}
