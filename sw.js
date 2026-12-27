// Busca sempre a versão mais nova; sem internet, usa a última guardada.
const C='volta';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),fixo=/\/(capas|fontes|icones)\//.test(u.pathname);
  if(fixo){const g=await c.match(e.request);if(g)return g}
  try{const r=await fetch(e.request,fixo?{}:{cache:'no-cache'});if(r.ok)c.put(e.request,r.clone());return r}
  catch(x){const g=await c.match(e.request);if(g)return g;throw x}})())});
