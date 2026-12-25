/* Opens the app from the phone itself, so it starts fast and works offline. Change the version to ship an update. */
const C='icard-v6',A=['./','index.html','style.css','card.js','app.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>{let old=false;e.waitUntil(caches.keys().then(k=>{old=k.some(x=>/^icard-v[1-4]$/.test(x));return Promise.all(k.filter(x=>x.indexOf('icard-')===0&&x!==C).map(x=>caches.delete(x)))}).then(()=>self.clients.claim()).then(async()=>{
  /* versions up to 4 could not reload themselves, so reload their open pages here; the draft is already saved */
  if(!old)return;const w=await self.clients.matchAll({type:'window'});for(const c of w)if(c.navigate)c.navigate(c.url.split('#')[0]).catch(()=>{})}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
