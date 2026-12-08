/* Service worker do app MH: lembretes de suplementos e de retorno */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  const retorno = d.tipo === "retorno", selo = d.tipo === "selo", aviso = d.tipo === "aviso";
  e.waitUntil(
    self.registration.showNotification(d.title || "Lembrete", {
      body: d.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: retorno ? "retorno" : d.tipo === "checkin" ? "checkin" : d.tipo === "vespera" ? "vespera" : selo ? "selo" : aviso ? "aviso-" + d.id : "supl-" + (d.dia || ""),
      renotify: true,
      data: d,
      actions: retorno && !d.confirmado
        ? [{ action: "confirmo", title: "Confirmo" }, { action: "remarcar", title: "Preciso remarcar" }]
        : aviso && d.botoes && (d.pid || d.wa) ? [{ action: "r0", title: d.botoes[0] }, { action: "r1", title: d.botoes[1] }]
        : retorno || selo || aviso || d.tipo === "checkin" || d.tipo === "vespera" ? []
        : [{ action: "tomei", title: "Já tomei" }, { action: "depois", title: "Me lembre mais tarde" }],
    })
  );
});

function abrir(url) {
  return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if ("focus" in w) { w.navigate && w.navigate(url); return w.focus(); }
    return self.clients.openWindow(url);
  });
}

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const d = e.notification.data || {};
  if (d.tipo === "retorno") {
    if (e.action === "confirmo" || e.action === "remarcar") {
      e.waitUntil((async () => {
        await fetch("/api/confirmar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pid: d.pid, resposta: e.action }) });
        if (e.action === "remarcar") await abrir("/#remarcar");
      })());
      return;
    }
    e.waitUntil(abrir("/#acomp"));
    return;
  }
  if (d.tipo === "selo") { e.waitUntil(abrir("/#acomp")); return; }
  if (d.tipo === "aviso") {
    if (e.action === "r0" || e.action === "r1") {
      const i = e.action === "r0" ? 0 : 1, link = d.wa && d.wa[i];
      e.waitUntil(Promise.all([
        d.pid ? fetch("/api/aviso/responder", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pid: d.pid, id: d.id, resposta: i }) }).catch(() => {}) : null,
        link ? self.clients.openWindow(link) : null,
      ]));
      return;
    }
    e.waitUntil(abrir("/#avisos")); return;
  }
  if (d.tipo === "checkin") { e.waitUntil(abrir("/#checkin")); return; }
  if (d.tipo === "resposta") { e.waitUntil(abrir("/#resposta")); return; }
  if (d.tipo === "vespera") { e.waitUntil(abrir("/painel")); return; }
  if (e.action === "depois") return; // o lembrete das 20:00 vem se ainda faltar
  if (e.action === "tomei") {
    e.waitUntil((async () => {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/status", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sub: sub.toJSON(), dia: d.dia, todos: true }),
        });
      }
    })());
    return;
  }
  e.waitUntil(abrir("/#acomp"));
});

/* Sempre busca a página mais nova (sem cache) */
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request, { cache: "no-store" }).catch(() => fetch(e.request)));
});
