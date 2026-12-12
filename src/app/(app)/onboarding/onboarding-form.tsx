"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { MODES, RHYTHMS, type Mode, type Rhythm } from "@/lib/constants";
import { saveOnboarding, type OnboardingState } from "./actions";

const initial: OnboardingState = {};

function Choice({
  name,
  value,
  checked,
  onChange,
  label,
  description,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
}) {
  return (
    <label
      className={`block cursor-pointer rounded-2xl border px-5 py-4 transition-colors ${
        checked ? "border-salbei bg-salbei-leise" : "border-gray-100 bg-white hover:border-salbei"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span className="block font-bold">{label}</span>
      {description && <span className="mt-1 block text-sm text-gray-700">{description}</span>}
    </label>
  );
}

export function OnboardingForm() {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [consent, setConsent] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);
  const [rhythm, setRhythm] = useState<Rhythm>("daily");
  const [state, action, pending] = useActionState(saveOnboarding, initial);

  return (
    <form action={action} className="flex flex-1 flex-col">
      <p className="text-sm text-gray-700">Schritt {step + 1} von 3</p>
      <input type="hidden" name="consent" value={consent ? "yes" : ""} />

      {step === 0 ? (
        <div className="mt-3 flex flex-col">
          <h1 className="font-display font-bold text-2xl leading-snug text-tanne">Bevor es losgeht</h1>
          <div className="mt-6 space-y-4 leading-relaxed text-gray-700">
            <p>
              Pink Relation hilft dir, dich in wenigen Minuten am Tag auf ein Gespräch
              vorzubereiten. Es ist ein Coaching und keine Therapie.
            </p>
            <p>
              Deine Gedanken und Ergebnisse sind privat. Andere Nutzer*innen sehen sie nicht, und du kannst sie
              jederzeit mit deinem Konto löschen.
            </p>
            <p>
              Wenn dich ein Thema sehr belastet, findest du auf der{" "}
              <Link href="/hilfe" className="text-tanne underline underline-offset-4">
                Hilfeseite
              </Link>{" "}
              Menschen, die dir zuhören.
            </p>
          </div>
          <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-4 text-sm leading-relaxed">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-salbei"
            />
            <span>
              Ich habe die{" "}
              <Link href="/datenschutz" target="_blank" className="text-tanne underline underline-offset-4">
                Datenschutzerklärung
              </Link>{" "}
              gelesen und willige ein, dass meine Antworten, auch sehr persönliche, für mich
              gespeichert werden. Mir ist klar, dass Pink Relation keine Therapie ersetzt.
            </span>
          </label>
          <button type="button" className="btn-primary mt-8" disabled={!consent} onClick={() => setStep(1)}>
            Weiter
          </button>
        </div>
      ) : step === 1 ? (
        <fieldset className="mt-3 flex flex-col gap-3">
          <legend className="mb-6 font-display font-bold text-2xl leading-snug text-tanne">
            Um welche Beziehung möchtest du dich kümmern?
          </legend>
          {MODES.map((m) => (
            <Choice
              key={m.value}
              name="mode-choice"
              value={m.value}
              checked={mode === m.value}
              onChange={() => setMode(m.value)}
              label={m.label}
              description={m.description}
            />
          ))}
          <button
            type="button"
            className="btn-primary mt-6"
            disabled={!mode}
            onClick={() => setStep(2)}
          >
            Weiter
          </button>
          <button type="button" className="btn-quiet" onClick={() => setStep(0)}>
            Zurück
          </button>
        </fieldset>
      ) : (
        <fieldset className="mt-3 flex flex-col gap-3">
          <legend className="mb-6 font-display font-bold text-2xl leading-snug text-tanne">
            Wie oft möchtest du eine neue Frage bekommen?
          </legend>
          {RHYTHMS.map((r) => (
            <Choice
              key={r.value}
              name="rhythm"
              value={r.value}
              checked={rhythm === r.value}
              onChange={() => setRhythm(r.value)}
              label={r.label}
            />
          ))}
          <p className="text-sm text-gray-700">Du kannst das später jederzeit ändern.</p>
          <input type="hidden" name="mode" value={mode ?? ""} />
          {state.error && (
            <p className="text-sm text-tanne" role="alert">
              {state.error}
            </p>
          )}
          <button type="submit" className="btn-primary mt-6" disabled={pending}>
            {pending ? "Wird gespeichert …" : "Los geht’s"}
          </button>
          <button type="button" className="btn-quiet" onClick={() => setStep(1)}>
            Zurück
          </button>
        </fieldset>
      )}
    </form>
  );
}
