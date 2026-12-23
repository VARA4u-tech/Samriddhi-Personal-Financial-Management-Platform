/* global self */
// One Web Push handler displays notifications whether the app is focused or closed.
(() => {
  const templates = new Map([
    ["budget", ["Time to review your budget.", "/dashboard/budgets"]],
    ["recurring", ["You have a reminder to review.", "/dashboard/recurring"]],
    ["savings", ["Check in on your savings goals.", "/dashboard/savings"]],
    ["test", ["Notifications are working on this device.", "/dashboard/profile"]],
  ]);

  self.addEventListener("push", (event) => {
    let payload;
    try {
      payload = event.data?.json();
    } catch {
      // Empty and non-JSON pushes use the same private fallback.
    }
    const kind = payload?.data?.kind;
    const [fallbackBody, path] = templates.get(kind) ?? [
      "Open Samriddhi to see your update.",
      "/dashboard",
    ];
    // Only explicitly public campaigns may put sender text on the lock screen.
    const campaign = kind === "campaign" ? payload.notification : null;
    const title = typeof campaign?.title === "string" ? campaign.title.trim() : "";
    const body = typeof campaign?.body === "string" ? campaign.body.trim() : "";
    event.waitUntil(
      self.registration.showNotification(title || "Samriddhi", {
        body: body || fallbackBody,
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
