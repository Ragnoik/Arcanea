// Monter VER à chaque mise à jour du jeu (garder la même valeur que VER dans index.html).
const VER=10,C='arcanea-v'+VER,F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./royaume.js','./son.js'];
// cache:'reload' : ne jamais remplir le cache hors ligne avec une copie périmée du cache HTTP du navigateur.
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='ver')e.source&&e.source.postMessage({ver:VER})});
// Réseau d'abord, toujours revalidé auprès du serveur ; cache seulement hors ligne.
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const same=new URL(q.url).origin===location.origin;
 e.respondWith((same?fetch(q.url,{cache:'no-cache',credentials:'same-origin'}):fetch(q)).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))))});
