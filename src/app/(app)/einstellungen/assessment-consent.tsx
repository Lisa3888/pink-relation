"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setAssessmentConsent } from "../selbsteinschaetzung/actions";

export function AssessmentConsent({ consent }: { consent: boolean | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  const [confirm, setConfirm] = useState(false);

  function set(value: boolean) {
    setError(false);
    startTransition(async () => {
      const r = await setAssessmentConsent(value);
      if (!r.ok) return setError(true);
      setConfirm(false);
      router.refresh();
    });
  }

  return (
    <div>
      {consent ? (
        <>
          <p className="text-sm leading-relaxed text-gray-700">
            Du machst mit. Wenn du die Einwilligung widerrufst, werden alle deine Selbsteinschätzungen gelöscht.
          </p>
          {confirm ? (
            <div className="mt-4 flex flex-col gap-2">
              <button type="button" className="btn-secondary" disabled={pending} onClick={() => set(false)}>
                Ja, widerrufen und löschen
              </button>
              <button type="button" className="btn-quiet" disabled={pending} onClick={() => setConfirm(false)}>
                Abbrechen
              </button>
            </div>
          ) : (
            <button type="button" className="btn-quiet mt-2 px-0" onClick={() => setConfirm(true)}>
              Einwilligung widerrufen
            </button>
          )}
        </>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-gray-700">
            {consent === false ? "Du machst derzeit nicht mit." : "Du hast noch nicht entschieden."} Mit deiner
            Einwilligung beantwortest du zu Beginn, nach 15 und nach 30 Fragen kurze Aussagen über dich und siehst im
            Verlauf, was sich verändert hat. Wenn du danach weitermachst, kannst du das nach jeder zweiten Staffel
            wiederholen.
          </p>
          <button type="button" className="btn-secondary mt-4" disabled={pending} onClick={() => set(true)}>
            Ich möchte mitmachen
          </button>
        </>
      )}
      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          ! Das hat gerade nicht geklappt. Bitte versuch es noch einmal.
        </p>
      )}
    </div>
  );
}
