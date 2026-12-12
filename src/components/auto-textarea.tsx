"use client";

import { useLayoutEffect, useRef, type TextareaHTMLAttributes } from "react";

// Text fields (docs/design.md, milestone F1): multi-line fields grow while typing, from minRows
// up to about half the screen, then scroll inside. A counter appears from 90 % of the limit.

/** "noch 300 Zeichen", shown only from 90 % of maxLength. */
export function CharCount({ length, max }: { length: number; max: number }) {
  if (length < max * 0.9) return null;
  return (
    <p className="mt-1 text-xs text-gray-500" aria-live="polite">
      noch {max - length} Zeichen
    </p>
  );
}

type Props = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows" | "value"> & {
  value: string;
  minRows?: number;
  maxLength: number;
};

export function AutoTextarea({ value, minRows = 4, maxLength, style, ...props }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto"; // shrink back to minRows before measuring
    const limit = window.innerHeight * 0.5;
    el.style.height = `${Math.min(el.scrollHeight, limit)}px`;
    el.style.overflowY = el.scrollHeight > limit ? "auto" : "hidden";
  }, [value]);

  return (
    <>
      <textarea
        ref={ref}
        rows={minRows}
        value={value}
        maxLength={maxLength}
        style={{ resize: "none", ...style }}
        {...props}
      />
      <CharCount length={value.length} max={maxLength} />
    </>
  );
}
