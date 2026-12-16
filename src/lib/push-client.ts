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

/**
 * Asks for permission (call directly from a tap, before any other await, for Safari)
 * and subscribes this browser. Returns "denied" if the user or browser blocks notifications.
 */
export async function subscribe(): Promise<{ ok: true; subscription: PushSubscriptionJSON } | { ok: false; reason: "denied" | "error" }> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return { ok: false, reason: "denied" };
    const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!key) return { ok: false, reason: "error" };
    const reg = await registration();
    await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    const sub =
      existing ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) }));
    return { ok: true, subscription: sub.toJSON() };
  } catch {
    return { ok: false, reason: "error" };
  }
}
