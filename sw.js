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
// Avisos no celular. Com o app aberto na tela, o sino já mostra: não repete.
self.addEventListener('push',e=>e.waitUntil((async()=>{let d={};try{d=e.data.json()}catch(x){}const l=await clients.matchAll({type:'window',includeUncontrolled:true});if(d.k!=='teste'&&l.some(c=>c.visibilityState==='visible'))return;
 await self.registration.showNotification(d.t||'Volta ao mundo em livros',{body:d.c||'Tem novidade para você.',icon:'icones/app-192.png',tag:d.k||'novo',renotify:true,lang:'pt-BR'})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const l=await clients.matchAll({type:'window',includeUncontrolled:true}),c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();c.postMessage('sino')}else await clients.openWindow('./?sino=1')})())});
