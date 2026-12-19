// Browser side of reminders (milestone N1): service worker, permission, push subscription.
// Only used in client components.

export type PushSupport = "ok" | "ios-install" | "unsupported";

const isIos = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  // iPadOS reports itself as a Mac with touch
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** Can this device receive reminders? iPhone and iPad only after "Add to Home Screen". */
export function pushSupport(): PushSupport {
  const capable = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (capable) return "ok";
  if (isIos() && !isStandalone()) return "ios-install";
  return "unsupported";
}

export const permissionDenied = () => "Notification" in window && Notification.permission === "denied";

export const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function registration() {
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

/** The push subscription of this browser, if any (registers the service worker if needed). */
export async function currentSubscription(): Promise<PushSubscription | null> {
  const reg = await registration();
  return reg.pushManager.getSubscription();
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** Why subscribing failed: blocked by user/browser, public key missing in the build, or the browser threw. */
export type SubscribeFailure = "denied" | "no-key" | "subscribe-failed";

/** Logs only the error type and message: never keys or the endpoint (personal data). */
export function logPushError(step: string, e: unknown) {
  const err = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  console.error(`[reminder] ${step} failed`, err);
}

/**
 * Asks for permission (call directly from a tap, before any other await, for Safari)
 * and subscribes this browser.
 */
export async function subscribe(): Promise<
  { ok: true; subscription: PushSubscriptionJSON } | { ok: false; reason: SubscribeFailure }
> {
  let permission: NotificationPermission;
  try {
    permission = await Notification.requestPermission();
  } catch (e) {
    logPushError("permission request", e);
    return { ok: false, reason: "subscribe-failed" };
  }
  if (permission !== "granted") return { ok: false, reason: "denied" };
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  if (!key) {
    console.error("[reminder] NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing in this build");
    return { ok: false, reason: "no-key" };
  }
  try {
    const reg = await registration();
    await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    const sub =
      existing ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) }));
    return { ok: true, subscription: sub.toJSON() };
  } catch (e) {
    logPushError("subscribe", e);
    return { ok: false, reason: "subscribe-failed" };
  }
}
