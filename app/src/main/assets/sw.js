const C='crewroster-v2',F=['CrewRoster.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
/* Save every file separately, so one missing file can never stop the app from installing */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Open instantly from the phone's copy, then look for a newer version in the background. */
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
  const net=fetch(e.request).then(r=>{
   if(r&&r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));
    const a=hit&&(hit.headers.get('etag')||hit.headers.get('last-modified')),b=r.headers.get('etag')||r.headers.get('last-modified');
    if(a&&b&&a!==b)e.waitUntil(new Promise(z=>setTimeout(z,3000)).then(()=>self.clients.matchAll().then(l=>l.forEach(c=>c.postMessage({type:'updated'})))))}
   return r}).catch(()=>null);
  e.waitUntil(net);
  return hit||net.then(r=>r||caches.match('CrewRoster.html'));
 }));
});
