"use client";

import React from "react";

interface QuestionsModalProps {
  questions: string[];
  answers: string[];
  onChangeAnswer: (index: number, value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export function QuestionsModal({
  questions,
  answers,
  onChangeAnswer,
  onCancel,
  onSubmit,
}: QuestionsModalProps) {
  const allAnswered = answers.length > 0 && answers.every((a) => a.trim().length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            We need a few details before we can continue
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            The AI needs clarifying information to generate an accurate document.
          </p>
        </div>

        {/* Questions */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {questions.map((q, idx) => (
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
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button
            className="text-sm text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg border border-gray-300 hover:border-gray-400 transition-colors"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!allAnswered}
            onClick={onSubmit}
          >
            Continue Generation ▶
          </button>
        </div>
      </div>
    </div>
  );
}
