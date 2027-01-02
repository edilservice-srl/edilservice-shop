/* EDILSERVICE Shop: fa funzionare l'app anche con poca rete.
   Pagina e catalogo vengono sempre chiesti prima a internet, quindi i prezzi restano aggiornati. */
const V='es-1',FOTO='es-foto',MAX=400;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','data.json','manifest.json','icona-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('es-')&&x!==V&&x!==FOTO).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const primaRete=async(req,key)=>{const c=await caches.open(V);
  try{const r=await fetch(req,{cache:'no-cache'});if(r.ok)c.put(key,r.clone());return r}
  catch(e){const m=await c.match(key);if(m)return m;throw e}};
const foto=async(req,e)=>{const c=await caches.open(FOTO),m=await c.match(req);
  const n=fetch(req).then(async r=>{if(r.ok||r.type==='opaque'){await c.put(req,r.clone());const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-MAX)))await c.delete(x)}return r});
  if(m){e.waitUntil(n.catch(()=>{}));return m}return n};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(q.mode==='navigate'&&u.origin===location.origin)e.respondWith(primaRete(q.url,'./'));
  else if(u.origin===location.origin&&u.pathname.endsWith('/data.json'))e.respondWith(primaRete(q.url,'data.json'));
  else if(q.destination==='image'&&u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(foto(q,e))});
