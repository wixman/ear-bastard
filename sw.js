/* Offline support. The app's own pages come from the network first, so updates always arrive whole; the cache is for offline.
   Sounds and fonts never change, so they come from the cache first. Bump the number here and in index.html when publishing. */
const V=2, CACHE="ear-bastard-v"+V, SOUNDS="ear-bastard-sounds"; // sounds are kept across updates
const N=(p,a)=>a.map(x=>`./audio/${p}${x}.mp3`);
const CORE=["./","./index.html",`./styles.css?v=${V}`,`./music.js?v=${V}`,`./course.js?v=${V}`,`./app.js?v=${V}`,"./manifest.json","./icon.svg","./icon-192.png",
  ];
// the starting piano and the band; other pianos are saved the first time they are played
const AUDIO=[...N("steinway",[44,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,82,84,86]),...N("bass",[24,27,31,34,38,41,45,48,52,55,57]),...N("ride",[1,2,3,4]),...N("hh",[1,2])];
self.addEventListener("install",e=>{ e.waitUntil(Promise.all([caches.open(CACHE).then(c=>c.addAll(CORE)),caches.open(SOUNDS).then(async c=>c.addAll((await Promise.all(AUDIO.map(async u=>await c.match(u)?null:u))).filter(Boolean)))])); self.skipWaiting(); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("ear-bastard-")&&k!==CACHE&&k!==SOUNDS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{ const req=e.request; if(req.method!=="GET") return; const u=new URL(req.url), own=u.origin===self.location.origin;
  const keep=name=>r=>{ if(r.ok||r.type==="opaque"){ const cp=r.clone(); caches.open(name).then(c=>c.put(req,cp)); } return r; };
  if(own&&!u.pathname.includes("/audio/")) e.respondWith(fetch(req,{cache:"no-cache"}).then(keep(CACHE)).catch(()=>caches.match(req).then(h=>h||caches.match("./index.html"))));
  else e.respondWith(caches.match(req).then(h=>h||fetch(req).then(keep(SOUNDS)))); });
