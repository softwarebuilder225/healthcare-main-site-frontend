"use client";

// ── Form ─────────────────────────────────────────────────────────────────────

export function DividerForm() {
  return (
    <div className="py-1">
      <hr className="border-gray-200" />
      <p className="text-[10px] text-gray-400 mt-1">Divider (no input needed)</p>
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

export function DividerDisplay() {
  return <hr className="border-gray-200 my-1" />;
}
