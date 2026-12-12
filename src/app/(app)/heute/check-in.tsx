"use client";

import Link from "next/link";
import { useState } from "react";

// A calm pause before the next question after repeated or hard skips.
export function CheckIn({ children }: { children: React.ReactNode }) {
  const [continued, setContinued] = useState(false);
  if (continued) return <>{children}</>;

  return (
    <section className="flex flex-1 flex-col">
      <h1 className="font-display font-bold text-2xl leading-snug text-tanne">Wie geht es dir gerade?</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-gray-700">
        <p>
          Die letzten Fragen hast du übersprungen. Das ist völlig in Ordnung. Manche Themen
          brauchen Zeit, und manchmal ist einfach nicht der richtige Moment.
        </p>
        <p>
          Wenn dich gerade etwas sehr belastet, musst du das nicht allein tragen. Es gibt
          Menschen, die dir zuhören, anonym und kostenfrei.
        </p>
      </div>
      <Link href="/hilfe" className="btn-secondary mt-8">
        Hilfsangebote ansehen
      </Link>
      <button type="button" className="btn-primary mt-3" onClick={() => setContinued(true)}>
        Ich möchte weitermachen
      </button>
      <Link href="/verlauf" className="btn-quiet mt-2">
        Für heute pausieren
      </Link>
    </section>
  );
}
