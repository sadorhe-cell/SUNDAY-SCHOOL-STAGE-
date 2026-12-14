/* BK/B/N — የሰ/ት/ቤቶች መረጃ እና ትምህርት መለዋወጫ — Service Worker (ከመስመር ውጪ መጠቀሚያ)
 * ደህንነት፦ የሚይዘው ከዚሁ አድራሻ (same-origin) የመጡ GET ጥያቄዎችን ብቻ ነው። ወደ Google Apps Script/ውጫዊ አድራሻ የሚሄድ ማንኛውም ጥያቄ
 * (የግል ዳታ፣ POST) በፍጹም አይያዝም/አይቀመጥም። */
const VERSION='bkbn-v5';
const SHELL=['./','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('bkbn-')===0&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==self.location.origin)return;
  if(r.headers.has('range')||u.search.indexOf('nocache')>=0)return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put('index.html',cp))}return res}).catch(()=>caches.match('index.html').then(m=>m||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(m=>{
    const net=fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>m);
    return m||net;
  }));
});
