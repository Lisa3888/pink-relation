"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { kindLabel, NOT_A_DIAGNOSIS, SCS_ITEMS, SCS_SOURCE, STATEMENTS, type AssessmentKind } from "@/lib/assessment";
import { saveAssessment, setAssessmentConsent } from "./actions";

type Item = { text: string; low: string; high: string; intro?: string };

const STATEMENT_ITEMS: Item[] = STATEMENTS.map((s, i) => ({
  text: s.text,
  low: "stimmt gar nicht",
  high: "stimmt völlig",
  intro: i === 0 ? "Wie sehr stimmt diese Aussage für dich gerade?" : undefined,
}));

const SCS_STEPS: Item[] = SCS_ITEMS.map((s, i) => ({
  text: s.text,
  low: "Fast niemals",
  high: "Fast immer",
  intro:
    i === 0
      ? "Wie gehst du typischerweise mit dir selbst in schwierigen Zeiten um? Lies jede Aussage in Ruhe und wähle, wie oft du dich so verhältst."
      : undefined,
}));

const ITEMS = [...STATEMENT_ITEMS, ...SCS_STEPS];

export function AssessmentFlow({ kind, needsConsent }: { kind: AssessmentKind; needsConsent: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [consented, setConsented] = useState(!needsConsent);
  const [values, setValues] = useState<(number | null)[]>(() => ITEMS.map(() => null));
  const [index, setIndex] = useState(-1); // -1 = intro

  const fail = () => setError("Das hat gerade nicht geklappt. Bitte versuch es noch einmal.");

  function consent(yes: boolean) {
    setError(null);
    startTransition(async () => {
      const r = await setAssessmentConsent(yes);
      if (!r.ok) return fail();
      if (yes) setConsented(true);
      else router.push("/heute");
    });
  }

  function choose(n: number) {
    const next = values.map((v, i) => (i === index ? n : v));
    setValues(next);
    if (index < ITEMS.length - 1) {
      setIndex(index + 1);
      return;
    }
    setError(null);
    startTransition(async () => {
      const answers = {
        statements: Object.fromEntries(STATEMENTS.map((s, i) => [s.theme, next[i]])),
        scs: next.slice(STATEMENTS.length),
      };
      const r = await saveAssessment({ kind, answers });
      if (r.ok) router.push("/heute");
      else fail();
    });
  }

  const errorLine = error && (
    <p className="mt-4 text-sm text-red-600" role="alert">
      ! {error}
    </p>
  );

  if (!consented) {
    return (
      <section>
        <p className="text-sm text-gray-700">Selbsteinschätzung</p>
        <h1 className="mt-2 font-display font-bold text-3xl leading-snug text-tanne">Magst du festhalten, wo du gerade stehst?</h1>
        <div className="mt-4 space-y-3 leading-relaxed text-gray-700">
          <p>
            Zu Beginn, nach 15 Fragen und am Ende beantwortest du 19 kurze Aussagen über dich, mit je einem Antippen.
            Wenn du danach weitermachst, kannst du das nach jeder zweiten Staffel wiederholen. Das dauert etwa drei Minuten.
          </p>
          <p>
            Später siehst du im Verlauf, wie sich deine Antworten gegenüber deinem Start verändert haben. Es gibt keine
            Bewertung und keinen Vergleich mit anderen.
          </p>
          <p>
            Deine Antworten können Rückschlüsse auf deine Gesundheit erlauben. Wir speichern sie nur mit deiner
            Einwilligung, andere Nutzer*innen sehen sie nicht, und du kannst sie in den Einstellungen jederzeit widerrufen. Dann werden
            die Antworten gelöscht.
          </p>
          <p className="text-sm">{NOT_A_DIAGNOSIS}</p>
        </div>
        {errorLine}
        <button type="button" className="btn-primary mt-8 w-full" disabled={pending} onClick={() => consent(true)}>
          Ja, ich mache mit
        </button>
        <button type="button" className="btn-quiet mt-3 w-full" disabled={pending} onClick={() => consent(false)}>
          Nein, danke
        </button>
      </section>
    );
  }

  if (index === -1) {
    return (
      <section>
        <p className="text-sm text-gray-700">Selbsteinschätzung · {kindLabel(kind)}</p>
        <h1 className="mt-2 font-display font-bold text-3xl leading-snug text-tanne">
          {kind === "start" ? "Bevor es losgeht" : kind === "midpoint" ? "Halbzeit" : kind === "end" ? "Zum Abschluss" : `Nach ${kindLabel(kind)}`}
        </h1>
        <p className="mt-4 leading-relaxed text-gray-700">
          19 kurze Aussagen, eine nach der anderen. Es gibt kein richtig oder falsch. Antworte so, wie es für dich
          gerade ist.
        </p>
        <p className="mt-3 text-sm text-gray-700">{NOT_A_DIAGNOSIS}</p>
        <button type="button" className="btn-primary mt-8 w-full" onClick={() => setIndex(0)}>
          Los geht&apos;s
        </button>
      </section>
    );
  }

  const item = ITEMS[index];
  const value = values[index];
  return (
    <section>
      <p className="text-sm text-gray-700">
        Aussage {index + 1} von {ITEMS.length}
      </p>
      {item.intro && <p className="mt-4 leading-relaxed text-gray-700">{item.intro}</p>}
      <h1 className="mt-4 font-display font-bold text-2xl leading-snug text-tanne">{item.text}</h1>
      <div role="radiogroup" aria-label={`${item.low} bis ${item.high}`} className="mt-8 flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            disabled={pending}
            onClick={() => choose(n)}
            className={`h-12 min-w-11 flex-1 rounded-xl border text-base ${
              value === n ? "border-salbei bg-salbei-leise font-bold text-tanne" : "border-gray-200 bg-white"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-gray-500">
        <span>{item.low}</span>
        <span>{item.high}</span>
      </div>
      {errorLine}
      {pending && <p className="mt-4 text-sm text-gray-700">Einen Moment …</p>}
      <button type="button" className="btn-quiet mt-8" disabled={pending} onClick={() => setIndex(index - 1)}>
        Zurück
      </button>
      {index >= STATEMENTS.length && <p className="mt-10 text-xs leading-relaxed text-gray-500">{SCS_SOURCE}</p>}
    </section>
  );
}
