"use client";

// ── Form ─────────────────────────────────────────────────────────────────────

export function DividerForm() {
  return (
    <div className="py-1">
      <hr className="border-border" />
      <p className="text-[10px] text-muted-foreground mt-1">Divider (no input needed)</p>
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

export function DividerDisplay() {
  return <hr className="border-border my-1" />;
}
