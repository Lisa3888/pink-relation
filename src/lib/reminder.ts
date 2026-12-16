// Reminder settings shared by client and server (milestone N1, docs/erinnerungen.md).

export const DEFAULT_REMINDER_TIME = "18:00";

/** Every quarter hour of the day: "00:00", "00:15", … "23:45". */
export const REMINDER_TIMES: string[] = Array.from({ length: 96 }, (_, i) => {
  const h = String(Math.floor(i / 4)).padStart(2, "0");
  const m = String((i % 4) * 15).padStart(2, "0");
  return `${h}:${m}`;
});

export const isReminderTime = (v: unknown): v is string => typeof v === "string" && REMINDER_TIMES.includes(v);

/** "18:00:00" from the database → "18:00". */
export const toReminderTime = (dbTime: string | null | undefined): string => {
  const t = (dbTime ?? "").slice(0, 5);
  return isReminderTime(t) ? t : DEFAULT_REMINDER_TIME;
};

/** Valid IANA time zone such as "Europe/Berlin". */
export function isTimeZone(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: v });
    return true;
  } catch {
    return false;
  }
}

/** Serialised PushSubscription as sent from the browser. */
export type PushSubscriptionData = { endpoint: string; p256dh: string; auth: string };

export function parseSubscription(v: unknown): PushSubscriptionData | null {
  if (!v || typeof v !== "object") return null;
  const s = v as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  const endpoint = s.endpoint;
  const p256dh = s.keys?.p256dh;
  const auth = s.keys?.auth;
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://") || endpoint.length > 1000) return null;
  if (typeof p256dh !== "string" || typeof auth !== "string" || p256dh.length > 200 || auth.length > 100) return null;
  return { endpoint, p256dh, auth };
}
