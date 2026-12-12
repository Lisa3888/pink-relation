"use client";

import { useState, useTransition } from "react";
import { AutoTextarea } from "@/components/auto-textarea";
import { saveReflection } from "./actions";

// The last answered question's texts, read-only by default; "Bearbeiten" opens both fields.
export function LastAnswer({
  userQuestionId,
  note: initialNote,
  result: initialResult,
  resultLabel,
  resultPlaceholder,
}: {
  userQuestionId: string;
  note: string;
  result: string;
  resultLabel: string;
  resultPlaceholder?: string;
}) {
  const [note, setNote] = useState(initialNote);
  const [result, setResult] = useState(initialResult);
  const [draft, setDraft] = useState({ note: initialNote, result: initialResult });
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();

  function edit() {
    setDraft({ note, result });
    setStatus("idle");
    setEditing(true);
  }

  function save() {
    startTransition(async () => {
      const r = await saveReflection({ userQuestionId, note: draft.note, result: draft.result });
      if (!r.ok) return setStatus("error");
      setNote(draft.note);
      setResult(draft.result);
      setEditing(false);
      setStatus("saved");
    });
  }

  const field =
    "mt-1 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-salbei";

  if (editing) {
    return (
      <div className="mt-4 flex flex-col">
        <label htmlFor="last-note" className="text-xs font-medium text-gray-700">
          Deine Gedanken
        </label>
        <AutoTextarea
          id="last-note"
          value={draft.note}
          onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          minRows={4}
          maxLength={5000}
          className={field}
        />
        <label htmlFor="last-result" className="mt-4 text-xs font-medium text-gray-700">
          {resultLabel}
        </label>
        <AutoTextarea
          id="last-result"
          value={draft.result}
          onChange={(e) => setDraft({ ...draft, result: e.target.value })}
          minRows={3}
          maxLength={5000}
          placeholder={resultPlaceholder}
          className={field}
        />
        {status === "error" && (
          <p className="mt-3 text-sm text-red-600" role="alert">
            ! Das hat nicht geklappt. Bitte versuch es noch einmal.
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary" onClick={save} disabled={pending}>
            {pending ? "Wird gespeichert …" : "Speichern"}
          </button>
          <button type="button" className="btn-quiet" onClick={() => setEditing(false)} disabled={pending}>
            Abbrechen
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-3 text-sm">
      <div>
        <p className="text-xs font-medium text-gray-500">Deine Gedanken</p>
        <p className="mt-1 line-clamp-4 whitespace-pre-wrap leading-relaxed text-gray-700">
          {note || <span className="text-gray-500">Nichts notiert.</span>}
        </p>
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500">{resultLabel}</p>
        <p className="mt-1 whitespace-pre-wrap leading-relaxed text-gray-700">
          {result || <span className="text-gray-500">Noch nichts festgehalten.</span>}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className="btn-quiet -ml-4" onClick={edit}>
          Bearbeiten
        </button>
        <span className="text-xs text-gray-500" role="status">
          {status === "saved" && "✓ Gespeichert."}
        </span>
      </div>
    </div>
  );
}
