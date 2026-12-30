// Network first, so a new version shows at once; the saved copy is only for when there is no connection.
// Add new files here. Music previews are never saved.
const C='spelletjes-11',F=['','manifest.webmanifest','icoon-192.png','icoon-512.png','basis.css','basis.js','sync.js','icoon.svg','geluid.js','hub.js','volg.js','mee/','mee/spel.js','scherm.js','confetti.js','tv/','tv/spel.js','tv/tv.css','scherm/','scherm/spel.js','discobal/bal.js',
 'discobal/','discobal/spel.js','discobal/kaart/spel.js','discobal/qrcode.js','discobal/songs.json','discobal/kaart/','tijdlijn/','tijdlijn/spel.js','tijdlijn/lijn.js','tijdlijn/lijn.css','tijdlijn/speler/','tijdlijn/speler/spel.js','discobal/mini.js','discobal/mini.css','kort-van-stof/','kort-van-stof/kaarten.js','kort-van-stof/spel.js',
 'zing-het/','zing-het/woorden.js','zing-het/spel.js','zing-het/knop/','zing-het/knop/spel.js',
 'codewoord/','codewoord/woorden.js','codewoord/spel.js','codewoord/sleutel/','codewoord/sleutel/spel.js','codewoord/meekijken/','codewoord/meekijken/spel.js',
 'broodje-aap/','broodje-aap/vragen.js','broodje-aap/spel.js','broodje-aap/speler/','broodje-aap/speler/spel.js',
 'meelopers/','meelopers/vragen.js','meelopers/spel.js','meelopers/bordje/','meelopers/bordje/spel.js','handjeklap/','handjeklap/spel.js'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(new URL(f,registration.scope),{cache:'no-cache'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(e.request.method!=='GET'||!(font||u.href.startsWith(registration.scope))||u.pathname.endsWith('/sw.js'))return;
 e.respondWith((async()=>{const c=await caches.open(C),oud=()=>c.match(e.request,{ignoreSearch:!font});
  const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});net.catch(()=>{});
  const kopie=await oud();if(!kopie)return net;if(font)return kopie;
  return Promise.race([net.then(r=>r.ok?r:kopie,()=>kopie),new Promise(k=>setTimeout(()=>k(kopie),2500))]);
 })())});
