const CACHE='nexora-shell-v63';
const BASE=new URL('./',self.registration.scope);
const CORE=[new URL('./',self.registration.scope).href,new URL('index.html',self.registration.scope).href,new URL('manifest.webmanifest',self.registration.scope).href,new URL('assets/nexora.svg',self.registration.scope).href,new URL('features.js',self.registration.scope).href,new URL('social-pack-02.js',self.registration.scope).href,new URL('social-pack-01.js',self.registration.scope).href,new URL('final-upgrade.js',self.registration.scope).href,new URL('features.css',self.registration.scope).href,new URL('premium.css',self.registration.scope).href,new URL('premium.js',self.registration.scope).href,new URL('orbital-3d.css',self.registration.scope).href,new URL('orbital-3d.js',self.registration.scope).href,new URL('global-chat.js',self.registration.scope).href,new URL('glass-global.css',self.registration.scope).href,new URL('inbox-redesign.js',self.registration.scope).href,new URL('platform-redesign.css',self.registration.scope).href,new URL('platform-redesign.js',self.registration.scope).href];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const requestUrl=new URL(event.request.url);
 if(requestUrl.origin!==location.origin)return;
 const isDocument=event.request.mode==='navigate'||requestUrl.pathname.endsWith('/index.html');
 if(isDocument){
  event.respondWith(fetch(event.request).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}
   return response;
  }).catch(()=>caches.match(event.request).then(cached=>cached||caches.match(new URL('index.html',self.registration.scope).href))));
  return;
 }
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}
  return response;
 }).catch(()=>caches.match(new URL('index.html',self.registration.scope).href))));
});
