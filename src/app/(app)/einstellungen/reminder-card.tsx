"use client";

import { useEffect, useState, useTransition } from "react";
import { Hinweis } from "@/components/hinweis";
import {
  IosInstallSteps,
  REMINDER_BLOCKED,
  REMINDER_ERRORS,
  REMINDER_INFO,
  REMINDER_UNSUPPORTED,
  ReminderTimeSelect,
  type ReminderError,
} from "@/components/reminder-parts";
import {
  currentSubscription,
  deviceTimeZone,
  logPushError,
  permissionDenied,
  pushSupport,
  subscribe,
} from "@/lib/push-client";
import { disableReminder, enableReminder, updateReminderTime } from "./actions";

type View = "loading" | "ready" | "ios-install" | "unsupported";

// Card "Erinnerung" (docs/erinnerungen.md): switch per device, time per user.
export function ReminderCard({
  enabled,
  time: initialTime,
  autoOff,
  endpoints,
}: {
  /** Reminders switched on for the user (on any device). */
  enabled: boolean;
  time: string;
  /** Switched off automatically after three ignored reminders. */
  autoOff: boolean;
  /** The user's registered devices. */
  endpoints: string[];
}) {
  const [view, setView] = useState<View>("loading");
  const [on, setOn] = useState(false);
  const [time, setTime] = useState(initialTime);
  const [blocked, setBlocked] = useState(false);
  const [showAutoOff, setShowAutoOff] = useState(autoOff);
  const [status, setStatus] = useState<"idle" | "saved" | "error" | ReminderError>("idle");
  const [busy, setBusy] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    (async () => {
      const support = pushSupport();
      if (support !== "ok") return active && setView(support);
      const denied = permissionDenied();
      let registered = false;
      try {
        const sub = denied ? null : await currentSubscription();
        registered = enabled && !!sub && endpoints.includes(sub.endpoint);
      } catch {
        registered = false;
      }
      if (!active) return;
      setBlocked(denied);
      setOn(registered);
      setView("ready");
    })();
    return () => {
      active = false;
    };
  }, [enabled, endpoints]);

  async function turnOn() {
    setStatus("idle");
    setBusy(true);
    // The permission prompt must follow the tap directly (Safari), so it comes first.
    const r = await subscribe();
    if (!r.ok) {
      setBusy(false);
      if (r.reason === "denied") setBlocked(true);
      else setStatus(r.reason);
      return;
    }
    let saved = { ok: false };
    try {
      saved = await enableReminder({ subscription: r.subscription, time, timeZone: deviceTimeZone() });
    } catch (e) {
      logPushError("save", e);
    }
    setBusy(false);
    if (!saved.ok) return setStatus("save-failed");
    setBlocked(false);
    setShowAutoOff(false);
    setOn(true);
    setStatus("saved");
  }

  async function turnOff() {
    setStatus("idle");
    setBusy(true);
    try {
      const sub = await currentSubscription();
      const r = await disableReminder(sub?.endpoint ?? null);
      if (!r.ok) return setStatus("error");
      await sub?.unsubscribe();
      setOn(false);
      setStatus("saved");
    } catch {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  }

  function changeTime(value: string) {
    setTime(value);
    setStatus("idle");
    startTransition(async () => {
      const r = await updateReminderTime(value, deviceTimeZone());
      setStatus(r.ok ? "saved" : "error");
    });
  }

  const working = busy || pending;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="font-display text-lg font-bold text-tanne">Erinnerung</h2>

      {view === "ios-install" && (
        <Hinweis>
          <p>Auf dem iPhone kommen Erinnerungen nur, wenn du Pink Relation zum Home-Bildschirm hinzufügst:</p>
          <div className="mt-2">
            <IosInstallSteps />
          </div>
        </Hinweis>
      )}

      {view === "unsupported" && <Hinweis>{REMINDER_UNSUPPORTED}</Hinweis>}

      {view === "ready" && (
        <>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            disabled={working}
            onClick={on ? turnOff : turnOn}
            className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-full border px-5 py-3 text-left text-base transition-colors disabled:opacity-60 ${
              on ? "border-salbei bg-salbei-leise text-tanne" : "border-gray-200 bg-white text-gray-900 hover:border-salbei"
            }`}
          >
            <span>Erinnerung auf diesem Gerät</span>
            <span className="shrink-0 font-bold">{on ? "✓ An" : "Aus"}</span>
          </button>

          {on && <ReminderTimeSelect value={time} onChange={changeTime} disabled={working} />}

          {blocked && !on && <Hinweis variant="fehler">{REMINDER_BLOCKED}</Hinweis>}
          {showAutoOff && !on && <Hinweis>Die Erinnerung ist aus. Du kannst sie jederzeit wieder einschalten.</Hinweis>}
          <Hinweis>{REMINDER_INFO}</Hinweis>
        </>
      )}

      <p className="min-h-5 text-sm text-gray-700" role="status">
        {working
          ? "Wird gespeichert …"
          : status === "saved"
            ? "Gespeichert."
            : status === "error"
              ? "Das hat nicht geklappt. Bitte versuch es noch einmal."
              : status === "idle"
                ? ""
                : REMINDER_ERRORS[status]}
      </p>
    </div>
  );
}
