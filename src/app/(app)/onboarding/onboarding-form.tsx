"use client";

import Link from "next/link";
import { startTransition, useActionState, useRef, useState } from "react";
import { Hinweis } from "@/components/hinweis";
import {
  IosInstallSteps,
  REMINDER_BLOCKED,
  REMINDER_ERRORS,
  REMINDER_INFO,
  REMINDER_UNSUPPORTED,
  ReminderTimeSelect,
} from "@/components/reminder-parts";
import { MODES, RHYTHMS, type Mode, type Rhythm } from "@/lib/constants";
import { deviceTimeZone, pushSupport, subscribe } from "@/lib/push-client";
import { DEFAULT_REMINDER_TIME } from "@/lib/reminder";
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

/** Reminder step (milestone N1): ask, then time, then the browser prompt or the iPhone hint. */
type ReminderView = "ask" | "time" | "install" | "blocked" | "unsupported" | "no-key" | "subscribe-failed";

export function OnboardingForm() {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [consent, setConsent] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);
  const [rhythm, setRhythm] = useState<Rhythm>("daily");
  const [reminderView, setReminderView] = useState<ReminderView>("ask");
  const [time, setTime] = useState(DEFAULT_REMINDER_TIME);
  const [asking, setAsking] = useState(false);
  const [state, action, pending] = useActionState(saveOnboarding, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const busy = pending || asking;

  /** Saves the onboarding; with a time, the time is kept, with a subscription reminders are switched on. */
  function finish(reminder?: { subscription?: PushSubscriptionJSON }) {
    const fd = new FormData(formRef.current!);
    if (reminder) {
      fd.set("reminder_time", time);
      fd.set("reminder_timezone", deviceTimeZone());
      if (reminder.subscription) fd.set("subscription", JSON.stringify(reminder.subscription));
    }
    startTransition(() => action(fd));
  }

  async function confirmTime() {
    const support = pushSupport();
    if (support !== "ok") return setReminderView(support === "ios-install" ? "install" : "unsupported");
    setAsking(true);
    // The browser prompt appears only now, right after the tap (docs/erinnerungen.md).
    const r = await subscribe();
    setAsking(false);
    if (r.ok) return finish({ subscription: r.subscription });
    setReminderView(r.reason === "denied" ? "blocked" : r.reason);
  }

  return (
    <form ref={formRef} action={action} className="flex flex-1 flex-col">
      <p className="text-sm text-gray-700">Schritt {step + 1} von 4</p>
      <input type="hidden" name="consent" value={consent ? "yes" : ""} />
      <input type="hidden" name="mode" value={mode ?? ""} />
      <input type="hidden" name="rhythm" value={rhythm} />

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
      ) : step === 2 ? (
        <fieldset className="mt-3 flex flex-col gap-3">
          <legend className="mb-6 font-display font-bold text-2xl leading-snug text-tanne">
            Wie oft möchtest du eine neue Frage bekommen?
          </legend>
          {RHYTHMS.map((r) => (
            <Choice
              key={r.value}
              name="rhythm-choice"
              value={r.value}
              checked={rhythm === r.value}
              onChange={() => setRhythm(r.value)}
              label={r.label}
            />
          ))}
          <p className="text-sm text-gray-700">Du kannst das später jederzeit ändern.</p>
          <button type="button" className="btn-primary mt-6" onClick={() => setStep(3)}>
            Weiter
          </button>
          <button type="button" className="btn-quiet" onClick={() => setStep(1)}>
            Zurück
          </button>
        </fieldset>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {reminderView === "install" ? (
            <>
              <h1 className="mb-3 font-display font-bold text-2xl leading-snug text-tanne">
                App zum Home-Bildschirm hinzufügen
              </h1>
              <p className="leading-relaxed text-gray-700">
                Auf dem iPhone kommen Erinnerungen nur, wenn Pink Relation auf deinem Home-Bildschirm liegt.
              </p>
              <div className="rounded-2xl border border-gray-100 bg-white px-5 py-4 leading-relaxed text-gray-700">
                <IosInstallSteps />
              </div>
            </>
          ) : (
            <h1 className="mb-3 font-display font-bold text-2xl leading-snug text-tanne">
              Möchtest du eine Erinnerung?
            </h1>
          )}

          {reminderView === "ask" && (
            <>
              <p className="mb-3 leading-relaxed text-gray-700">
                Wir erinnern dich an deine Frage, wenn sie für dich bereitliegt. Das ist freiwillig.
              </p>
              <button type="button" className="btn-secondary" disabled={busy} onClick={() => setReminderView("time")}>
                Ja, erinnere mich
              </button>
              <button type="button" className="btn-secondary" disabled={busy} onClick={() => finish()}>
                {pending ? "Wird gespeichert …" : "Jetzt nicht"}
              </button>
              <Hinweis>{REMINDER_INFO}</Hinweis>
            </>
          )}

          {reminderView === "time" && (
            <>
              <p className="mb-3 leading-relaxed text-gray-700">Wann passt es dir am besten?</p>
              <ReminderTimeSelect value={time} onChange={setTime} disabled={busy} />
              <Hinweis>{REMINDER_INFO}</Hinweis>
              <button type="button" className="btn-primary mt-6" disabled={busy} onClick={confirmTime}>
                {busy ? "Einen Moment …" : "Weiter"}
              </button>
            </>
          )}

          {(reminderView === "blocked" ||
            reminderView === "unsupported" ||
            reminderView === "no-key" ||
            reminderView === "subscribe-failed") && (
            <>
              <Hinweis variant={reminderView === "blocked" ? "fehler" : "info"}>
                {reminderView === "blocked"
                  ? REMINDER_BLOCKED
                  : reminderView === "unsupported"
                    ? REMINDER_UNSUPPORTED
                    : `${REMINDER_ERRORS[reminderView]} Du kannst die Erinnerung später in den Einstellungen einschalten.`}
              </Hinweis>
              <button type="button" className="btn-primary mt-6" disabled={busy} onClick={() => finish({})}>
                {pending ? "Wird gespeichert …" : "Ohne Erinnerung weiter"}
              </button>
            </>
          )}

          {reminderView === "install" && (
            <button type="button" className="btn-primary mt-6" disabled={busy} onClick={() => finish({})}>
              {pending ? "Wird gespeichert …" : "Weiter"}
            </button>
          )}

          {state.error && (
            <p className="text-sm text-tanne" role="alert">
              {state.error}
            </p>
          )}
          <button
            type="button"
            className="btn-quiet"
            disabled={busy}
            onClick={() => (reminderView === "ask" ? setStep(2) : setReminderView(reminderView === "time" ? "ask" : "time"))}
          >
            Zurück
          </button>
        </div>
      )}
    </form>
  );
}
