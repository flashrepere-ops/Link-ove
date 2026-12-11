const C="linklove-v9",F=["./","index.html","real.js","firebase-config.js","manifest.json","icon-192.png","logo.png","theme.css","ui.js","ui2.js","app3.js","desk.js","app3.css","desk.css","icons2.js","hero.jpg","adminbanner.jpg","herologo.png","city.jpg","icons.js","m1.png","m2.png","m3.png","m4.png","m5.png","logo_s.png","banner.jpg","couple.jpg","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});
