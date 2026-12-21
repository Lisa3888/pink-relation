"use client";

import { useState, useTransition } from "react";
import { continueToday } from "./actions";

/** Quiet link on "Für heute bist du fertig": the next question now, once per day (docs/nachholen.md). */
export function ContinueEarly() {
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  function go() {
    setError(false);
    startTransition(async () => {
      const r = await continueToday();
      if (!r.ok) setError(true);
    });
  }

  return (
    <>
      <button type="button" className="btn-quiet mt-2" onClick={go} disabled={pending}>
        {pending ? "Einen Moment …" : "Heute schon weitermachen"}
      </button>
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          ! Das hat leider nicht geklappt. Bitte versuch es noch einmal.
        </p>
      )}
    </>
  );
}
