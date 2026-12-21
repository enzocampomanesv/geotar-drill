// Service worker: saves every file on install, then serves from the cache (works fully offline).
const CACHE = 'gtd-0917d97e4e';
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "pyodide/numpy-1.26.4-cp312-cp312-pyodide_2024_0_wasm32.whl", "pyodide/pandas-2.2.0-cp312-cp312-pyodide_2024_0_wasm32.whl", "pyodide/pyodide-lock.json", "pyodide/pyodide.asm.js", "pyodide/pyodide.asm.wasm", "pyodide/pyodide.js", "pyodide/python_dateutil-2.9.0.post0-py2.py3-none-any.whl", "pyodide/python_stdlib.zip", "pyodide/pytz-2024.1-py2.py3-none-any.whl", "pyodide/six-1.16.0-py2.py3-none-any.whl"];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const f of FILES) {            // one by one, so the page can show progress
      if (await c.match(f)) continue;
      for (let i = 0; i < 3; i++) { try { await c.add(f); break; } catch (err) { if (i === 2) throw err; } }
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gtd-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreSearch: true }) ||
                (e.request.mode === 'navigate' ? await c.match('index.html') : null);
    return hit || fetch(e.request);
  })());
});
