const V="peachpit-v4",F=["./","index.html","dashboard.html","today.js","today.css","ideas.html","review.html","backup.html","war.html","war.css","war.js","stats.js","app.css","app.js","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();if(r.ok||r.type==="opaque")caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
