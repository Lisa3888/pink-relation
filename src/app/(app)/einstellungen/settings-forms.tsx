"use client";

import { useState, useTransition } from "react";
import { OptionButton } from "@/components/options";
import { RHYTHMS, type Rhythm } from "@/lib/constants";
import { deleteAccount, updateRhythm } from "./actions";

export function RhythmForm({ current }: { current: Rhythm }) {
  const [rhythm, setRhythm] = useState<Rhythm>(current);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();

  function choose(value: Rhythm) {
    setRhythm(value);
    setStatus("idle");
    startTransition(async () => {
      const r = await updateRhythm(value);
      setStatus(r.ok ? "saved" : "error");
    });
  }

  return (
    <div>
      <div className="flex flex-col gap-2" role="radiogroup" aria-label="Rhythmus">
        {RHYTHMS.map((r) => (
          <OptionButton key={r.value} selected={rhythm === r.value} onClick={() => choose(r.value)}>
            {r.label}
          </OptionButton>
        ))}
      </div>
      <p className="mt-2 h-5 text-sm text-gray-700" role="status">
        {pending ? "Wird gespeichert …" : status === "saved" ? "Gespeichert." : status === "error" ? "Das hat nicht geklappt." : ""}
      </p>
    </div>
  );
}

export function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" className="btn-secondary" onClick={() => setConfirming(true)}>
        Konto und alle Daten löschen
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-red-200 bg-white px-5 py-4">
      <p className="font-medium">Bist du sicher?</p>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">
        Dein Konto, deine Einstellungen, alle Notizen, Ergebnisse und dein Feedback werden
        endgültig gelöscht. Das lässt sich nicht rückgängig machen.
      </p>
      {error && (
        <p className="mt-3 text-sm text-tanne" role="alert">
          Das Löschen hat nicht geklappt. Bitte versuch es noch einmal.
        </p>
      )}
      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          className="btn-primary"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const r = await deleteAccount();
              if (r && !r.ok) setError(true);
            })
          }
        >
          {pending ? "Wird gelöscht …" : "Ja, endgültig löschen"}
        </button>
        <button type="button" className="btn-quiet" disabled={pending} onClick={() => setConfirming(false)}>
          Abbrechen
        </button>
      </div>
    </div>
  );
}
