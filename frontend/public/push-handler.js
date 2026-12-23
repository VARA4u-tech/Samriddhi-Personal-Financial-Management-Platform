/* global self */
// The existing Workbox worker owns the subscription. Handle Web Push once, including
// Firebase Console notification messages, without copying sender text onto lock screens.
(() => {
  const templates = new Map([
    ["budget", ["Time to review your budget.", "/dashboard/budgets"]],
    ["recurring", ["You have a reminder to review.", "/dashboard/recurring"]],
    ["savings", ["Check in on your savings goals.", "/dashboard/savings"]],
    ["test", ["Notifications are working on this device.", "/dashboard/profile"]],
  ]);

  self.addEventListener("push", (event) => {
    let kind;
    try {
      kind = event.data?.json()?.data?.kind;
    } catch {
      // Empty and non-JSON pushes use the same private fallback.
    }
    const [body, path] = templates.get(kind) ?? [
      "Open Samriddhi to see your update.",
      "/dashboard",
    ];
    event.waitUntil(
      self.registration.showNotification("Samriddhi", {
        body,
        icon: "/pwa-192x192.png",
        data: { path },
      }),
    );
  });

  self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const requested = event.notification.data?.path;
    const path = [...templates.values()].some(([, route]) => route === requested)
      ? requested
      : "/dashboard";
    const url = new URL(path, self.location.origin).href;
    event.waitUntil(
      (async () => {
        const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        const existing = windows.find((client) => client.url === url);
        if (existing) return existing.focus();
        return self.clients.openWindow(url);
      })(),
    );
  });
})();
