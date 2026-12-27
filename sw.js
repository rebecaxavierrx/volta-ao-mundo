// Busca sempre a versão mais nova; sem internet, usa a última guardada.
const C='volta';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method==='POST'&&u.pathname.endsWith('/recebe-capa')){e.respondWith((async()=>{const f=(await e.request.formData()).get('capa');if(f)await(await caches.open('volta-capa')).put('capa-recebida',new Response(f));return Response.redirect('./?capa=1',303)})());return}
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),fixo=/\/(capas|fontes|icones|leitor)\//.test(u.pathname);
  if(fixo){const g=await c.match(e.request);if(g)return g}
  try{const r=await fetch(e.request,fixo?{}:{cache:e.request.cache==='reload'?'reload':'no-cache'});if(r.ok&&!u.search)c.put(e.request,r.clone());return r}
  catch(x){const g=await c.match(e.request);if(g)return g;throw x}})())});
