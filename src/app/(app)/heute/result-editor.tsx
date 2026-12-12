"use client";

import { useState, useTransition } from "react";
import { saveReflection } from "./actions";

export function ResultEditor({
  userQuestionId,
  initial,
  label = "Dein Ergebnis (freiwillig)",
  placeholder,
}: {
  userQuestionId: string;
  initial: string;
  label?: string;
  placeholder?: string;
}) {
  const [result, setResult] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const r = await saveReflection({ userQuestionId, result });
      setStatus(r.ok ? "saved" : "error");
    });
  }

  return (
    <div className="mt-4 flex flex-col">
      <label htmlFor="result" className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id="result"
        value={result}
        onChange={(e) => {
          setResult(e.target.value);
          setStatus("idle");
        }}
        rows={3}
        maxLength={5000}
        placeholder={placeholder}
        className="mt-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-salbei"
      />
      <div className="mt-3 flex items-center gap-4">
        <button type="button" className="btn-secondary" onClick={save} disabled={pending}>
          {pending ? "Wird gespeichert …" : "Speichern"}
        </button>
        <span className="text-sm text-gray-700" role="status">
          {status === "saved" && "Gespeichert."}
          {status === "error" && "Das hat nicht geklappt."}
        </span>
      </div>
    </div>
  );
}
