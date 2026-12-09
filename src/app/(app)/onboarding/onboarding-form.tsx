"use client";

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
        checked ? "border-berry bg-blush" : "border-rose/40 bg-white hover:border-rose"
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
      <span className="block font-medium">{label}</span>
      {description && <span className="mt-1 block text-sm text-muted">{description}</span>}
    </label>
  );
}

export function OnboardingForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [mode, setMode] = useState<Mode | null>(null);
  const [rhythm, setRhythm] = useState<Rhythm>("daily");
  const [state, action, pending] = useActionState(saveOnboarding, initial);

  return (
    <form action={action} className="flex flex-1 flex-col">
      <p className="text-sm text-muted">Schritt {step} von 2</p>

      {step === 1 ? (
        <fieldset className="mt-3 flex flex-col gap-3">
          <legend className="mb-6 font-serif text-2xl leading-snug text-berry">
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
        </fieldset>
      ) : (
        <fieldset className="mt-3 flex flex-col gap-3">
          <legend className="mb-6 font-serif text-2xl leading-snug text-berry">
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
          <p className="text-sm text-muted">Du kannst das später jederzeit ändern.</p>
          <input type="hidden" name="mode" value={mode ?? ""} />
          {state.error && (
            <p className="text-sm text-berry" role="alert">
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
