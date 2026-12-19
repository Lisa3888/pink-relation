// Shared pieces of the reminder setup (settings and onboarding, milestone N1).

import { REMINDER_TIMES } from "@/lib/reminder";

/** Three short steps for iPhone and iPad: reminders only work from the Home Screen. */
export function IosInstallSteps() {
  return (
    <ol className="list-decimal space-y-1 pl-5">
      <li>Tippe in Safari auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).</li>
      <li>Wähle „Zum Home-Bildschirm“.</li>
      <li>Öffne Pink Relation vom Home-Bildschirm und schalte die Erinnerung unter Einstellungen ein.</li>
    </ol>
  );
}

export const REMINDER_INFO = "Du bekommst höchstens eine Nachricht pro Frage. In der Nachricht steht kein Inhalt aus der App.";
export const REMINDER_BLOCKED =
  "Mitteilungen sind in deinem Browser gesperrt. Erlaube sie in den Einstellungen deines Browsers und schalte die Erinnerung dann wieder ein.";
export const REMINDER_UNSUPPORTED = "Dieser Browser kann leider keine Erinnerungen anzeigen.";

/** Error per cause, with a short code (only the error type, no keys or content). */
export const REMINDER_ERRORS = {
  "no-key": "Die Erinnerung ist noch nicht eingerichtet. (Code E1)",
  "subscribe-failed": "Dein Gerät konnte nicht angemeldet werden. (Code E2)",
  "save-failed": "Das Speichern hat nicht geklappt. (Code E3)",
} as const;
export type ReminderError = keyof typeof REMINDER_ERRORS;

/** Single-line select, fully rounded, quarter-hour steps. */
export function ReminderTimeSelect({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (time: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="reminder-time" className="text-sm font-bold">
        Uhrzeit
      </label>
      <select
        id="reminder-time"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-full border border-gray-200 bg-white px-4 py-3 font-sans text-base text-gray-900"
      >
        {REMINDER_TIMES.map((t) => (
          <option key={t} value={t}>
            {t} Uhr
          </option>
        ))}
      </select>
    </div>
  );
}
