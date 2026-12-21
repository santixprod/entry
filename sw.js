const CACHE = "entry-v9";
const CORE = ["./", "index.html", "style.css", "app.js", "data.js", "data2.js", "data3.js", "data4.js", "data5.js", "data6.js", "data7.js", "data8.js", "topics.js", "features.js", "manifest.webmanifest",
  "assets/happy.jpg", "assets/sad.jpg", "icons/ny-192.png", "icons/ny-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x !== "entry-state").map(x => caches.delete(x)))));
  self.clients.claim();
});
// network-first для своих файлов (чтобы обновления приходили), cache-first для шрифтов
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const font = /fonts\.(googleapis|gstatic)\.com/.test(r.url);
  if (font) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; })));
    return;
  }
  if (new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: "no-cache" }).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match("index.html"))));
});
// Фоновое напоминание (Chrome/Android, установленное приложение): если время пришло, а сегодня ещё не занимались
self.addEventListener("periodicsync", e => {
  if (e.tag !== "entry-remind") return;
  e.waitUntil((async () => {
    const c = await caches.open("entry-state"), res = await c.match("/__entry_state"); if (!res) return;
    const st = await res.json(), now = new Date(), today = now.toDateString();
    if (!st.on || now.getHours() < st.h || st.last === today || st.notified === today) return;
    await self.registration.showNotification("ЕНТ: пора потренироваться 📚", { body: "Задача дня ждёт — 10 вопросов за 5 минут. Не прерывай серию 🔥", icon: "icons/ny-192.png", badge: "icons/ny-192.png", tag: "entry-remind" });
    st.notified = today; await c.put("/__entry_state", new Response(JSON.stringify(st), { headers: { "content-type": "application/json" } }));
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(list => { for (const w of list) if ("focus" in w) return w.focus(); return self.clients.openWindow("./"); }));
});
