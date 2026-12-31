// FRIFAS BRASIL — service worker leve.
// Matérias novas todo dia: navegação é network-first (sempre a versão fresca
// quando há internet); cache só entra como reserva offline.
const VERSION='frifas-v52-20261231';
const CORE=['/','/index.html','/noticias.html','/sobre.html','/contato.html',
 '/site-design.css?v=20261231-v52','/home-polish.css?v=20261231-v52',
'/style.css?v=20261231-v52',
 '/script.js?v=20261231-v52','/feed.xml','/favicon.svg','/site.webmanifest',
 '/assets/img/frifas-logo.svg','/assets/img/icon-192.svg','/assets/img/icon-512.svg','/assets/img/icon-maskable.svg','/assets/img/apple-touch-icon.svg'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return; // anúncios/fontes externas: direto na rede
 const isCode=/\.(?:css|js)$/.test(url.pathname);
 const versioned=isCode&&url.search.includes('v=');
 if(versioned){
  // CSS/JS com ?v= na URL: a versao muda a cada publicacao, entao cache
  // primeiro nao serve codigo velho e evita baixar de novo a cada visita.
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{
   if(res.ok){const copy=res.clone();caches.open(VERSION).then(cache=>cache.put(req,copy));}
   return res;
  })));
  return;
 }
 if(req.mode==='navigate'||isCode){
  event.respondWith(fetch(req).then(res=>{
   const copy=res.clone();
   caches.open(VERSION).then(cache=>cache.put(req,copy));
   return res;
  }).catch(()=>caches.match(req).then(hit=>hit||caches.match('/index.html'))));
  return;
 }
 event.respondWith(caches.match(req).then(hit=>{
  const network=fetch(req).then(res=>{
   if(res.ok){const copy=res.clone();caches.open(VERSION).then(cache=>cache.put(req,copy));}
   return res;
  }).catch(()=>hit);
  return hit||network;
 }));
});
