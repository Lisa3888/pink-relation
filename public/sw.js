// Service worker for reminders (milestone N1, docs/erinnerungen.md).
// Only receives push messages and opens /heute on tap. No caching, no offline mode.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const title = data.title || "Pink Relation";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "Deine Frage für heute wartet. Fünf Minuten genügen.",
      icon: "/icons/app-icon-192.png",
      lang: "de",
      tag: "daily-reminder", // a new reminder replaces an old one, never a pile
      data: { url: data.url || "/heute" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/heute", self.location.origin);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if (new URL(client.url).origin === url.origin && "focus" in client) {
          await client.focus();
          if ("navigate" in client) await client.navigate(url.href);
          return;
        }
      }
      await self.clients.openWindow(url.href);
    })(),
  );
});
