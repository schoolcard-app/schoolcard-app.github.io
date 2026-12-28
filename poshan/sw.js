const C='poshan-v12',A=['./','index.html','app.js','guard.js','lic.js','pwa.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('poshan-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* फाइल एकत्रच बदलाव्यात म्हणून नेहमी जतन केलेली प्रत; नवीन आवृत्ती C बदलल्यावर येते */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
