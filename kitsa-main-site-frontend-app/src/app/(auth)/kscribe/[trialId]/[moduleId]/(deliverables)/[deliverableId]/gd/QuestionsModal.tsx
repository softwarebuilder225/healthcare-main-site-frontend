"use client";

import React from "react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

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
    <Modal
      isOpen={true}
      onClose={onCancel}
      size="xl"
      customHeader={
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            We need a few details before we can continue
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            The AI needs clarifying information to generate an accurate document.
          </p>
        </div>
      }
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="tertiary"
            title="Cancel"
            onClick={onCancel}
          />
          <Button
            variant="secondary"
            title="Continue Generation ▶"
            disabled={!allAnswered}
            onClick={onSubmit}
          />
        </div>
      }
    >
      <div className="px-6 py-4 space-y-4">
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
    </Modal>
  );
}
