// Pre-shop push reminders open the weekly plan in the installed app.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  const payload = event.data ? event.data.json() : {};
  const title = payload.title || "E-lunch Musk";
  const options = {
    body: payload.body || "Time to check your weekly lunch plan and groceries.",
    icon: "/icons/elunchmusk.jpeg",
    badge: "/icons/elunchmusk.jpeg",
    tag: payload.tag,
    data: { url: "/plan" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = new URL("/plan", self.location.origin).href;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            return client.navigate(targetUrl).then(tab => tab?.focus());
          }
        }
        return self.clients.openWindow(targetUrl);
      }),
  );
});
