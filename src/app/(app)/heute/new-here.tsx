"use client";

import Link from "next/link";
import { useState } from "react";

// Shown on /heute until the first question is answered or skipped (derived from existing data).
// Closing it hides it until the page is reloaded: kept in memory only, nothing is stored.
let closedThisSession = false;

export function NewHereCard() {
  const [hidden, setHidden] = useState(closedThisSession);
  if (hidden) return null;

  function close() {
    closedThisSession = true;
    setHidden(true);
  }

  return (
    <aside aria-labelledby="new-here-title" className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h2 id="new-here-title" className="font-display text-base font-semibold text-tanne">
          Neu hier?
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Hinweis schließen"
          className="-mt-3 -mr-3 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-lg text-gray-500 hover:text-tanne"
        >
          <span aria-hidden>×</span>
        </button>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-gray-700">
        Pro Tag höchstens eine Frage, ein Tipp für den Fall, dass du ihn brauchst, ein Platz für deine Gedanken.
        Deine Gedanken sind privat. Dein Tag mit Pink Relation dauert höchstens fünf Minuten.
      </p>
      <Link href="/anleitung" className="btn-quiet mt-2 -ml-4">
        So funktioniert&apos;s
      </Link>
    </aside>
  );
}
