"use client";

import { useState } from "react";

// Tip pill and (self mode) impulses pill side by side. Both stay closed until tapped
// and open in place below the row. onOpen fires once per kind (to record yes/no only).
export function HelpPills({
  tip,
  impulses = [],
  onOpen,
}: {
  tip: string;
  impulses?: string[];
  onOpen?: (kind: "tip" | "impulses") => void;
}) {
  const [open, setOpen] = useState<"tip" | "impulses" | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());

  function toggle(kind: "tip" | "impulses") {
    const next = open === kind ? null : kind;
    setOpen(next);
    if (next && !seen.has(next)) {
      setSeen(new Set(seen).add(next));
      onOpen?.(next);
    }
  }

  const pill = (kind: "tip" | "impulses", label: string) => (
    <button
      type="button"
      onClick={() => toggle(kind)}
      aria-expanded={open === kind}
      aria-controls={`help-${kind}`}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-tanne ${
        open === kind ? "bg-salbei-leise ring-1 ring-salbei" : "bg-salbei-leise"
      }`}
    >
      {label}
      <span aria-hidden>{open === kind ? "▴" : "▾"}</span>
    </button>
  );

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2">
        {pill("tip", "Tipp")}
        {impulses.length > 0 && pill("impulses", "Impulse")}
      </div>
      {seen.size === 0 && (
        <p className="mt-2 text-xs text-gray-500">
          {impulses.length > 0
            ? "Tipp gibt einen Anstoß, Impulse stellen weitere Fragen. Beides ist freiwillig."
            : "Der Tipp gibt dir einen Anstoß. Er ist freiwillig."}
        </p>
      )}
      {open === "tip" && (
        <p id="help-tip" className="mt-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 text-sm leading-relaxed">
          {tip}
        </p>
      )}
      {open === "impulses" && (
        <ul id="help-impulses" className="mt-3 list-disc space-y-2 rounded-2xl border border-gray-100 bg-white py-4 pr-5 pl-9 text-sm leading-relaxed">
          {impulses.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
