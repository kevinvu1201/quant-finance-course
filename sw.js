// The build fills in the version. Cache names carry a qf- prefix: the CFA trainer (shell-*) and the
// French trainer (fr-*) share this origin, and each app deletes only its own old caches.
const SHELL='qf-shell-2ed9545e4726';
const FILES=['./','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('qf-shell-')&&n!==SHELL)await caches.delete(n);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const scope=new URL(self.registration.scope).pathname;
  if(r.mode==='navigate'){if(u.pathname===scope||u.pathname===scope+'index.html')e.respondWith(caches.match('./',{cacheName:SHELL}).then(h=>h||fetch(r)));return}
  e.respondWith(caches.match(r,{cacheName:SHELL}).then(h=>h||fetch(r)))});
