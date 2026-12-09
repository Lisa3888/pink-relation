"use client";

import { useState } from "react";

export function HelpTip({ tip }: { tip: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full bg-salbei-leise px-4 py-2 text-sm text-tanne"
      >
        <span aria-hidden>?</span> {open ? "Tipp ausblenden" : "Hilfe"}
      </button>
      {open && (
        <p className="mt-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 text-sm leading-relaxed">
          {tip}
        </p>
      )}
    </div>
  );
}
