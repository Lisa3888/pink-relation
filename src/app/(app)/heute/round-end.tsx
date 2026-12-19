"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AutoTextarea } from "@/components/auto-textarea";
import { Hinweis } from "@/components/hinweis";
import { declineRoundAssessment, finishRound } from "./round-actions";

const FAILED = "Das hat leider nicht geklappt. Bitte versuch es noch einmal.";

/** End of a round: one optional look back, then the three ways again (docs/vertiefen.md). */
export function RoundEnd({ roundId }: { roundId: string }) {
  const [reflection, setReflection] = useState("");
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  function finish() {
    setError(false);
    startTransition(async () => {
      const r = await finishRound({ roundId, reflection });
      if (!r.ok) setError(true);
    });
  }

  return (
    <section className="flex flex-col">
      <h1 className="font-display font-bold text-3xl leading-snug text-tanne">Deine Staffel ist geschafft.</h1>
      <label htmlFor="round-reflection" className="mt-8 font-bold">
        Was hat sich verändert? <span className="font-normal text-gray-500">(freiwillig)</span>
      </label>
      <AutoTextarea
        id="round-reflection"
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        minRows={3}
        maxLength={5000}
        className="mt-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-salbei"
      />
      <p className="mt-2 text-xs text-gray-500">Andere Nutzer*innen sehen das nicht.</p>
      {error && (
        <div className="mt-4">
          <Hinweis variant="fehler">{FAILED}</Hinweis>
        </div>
      )}
      <button type="button" className="btn-primary mt-8" onClick={finish} disabled={pending}>
        {pending ? "Wird gespeichert …" : "Weiter"}
      </button>
    </section>
  );
}

/** After every second round, self mode, only with consent: optional self-assessment. */
export function RoundAssessmentOffer({ roundId }: { roundId: string }) {
  const router = useRouter();
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  function decline() {
    setError(false);
    startTransition(async () => {
      const r = await declineRoundAssessment(roundId);
      if (!r.ok) setError(true);
    });
  }

  return (
    <section>
      <p className="text-sm text-gray-700">Selbsteinschätzung</p>
      <h1 className="mt-2 font-display font-bold text-3xl leading-snug text-tanne">
        Magst du noch einmal festhalten, wo du gerade stehst?
      </h1>
      <p className="mt-4 leading-relaxed text-gray-700">
        Das ist freiwillig und dauert etwa drei Minuten. Deine Einwilligung kannst du jederzeit in den Einstellungen
        widerrufen.
      </p>
      {error && (
        <div className="mt-4">
          <Hinweis variant="fehler">{FAILED}</Hinweis>
        </div>
      )}
      <button type="button" className="btn-primary mt-8 w-full" disabled={pending} onClick={() => router.push("/selbsteinschaetzung")}>
        Ja, gern
      </button>
      <button type="button" className="btn-quiet mt-3 w-full" disabled={pending} onClick={decline}>
        Jetzt nicht
      </button>
    </section>
  );
}
