// Optional link between phones through the backend. Every game must also work when this never connects.
const SYNC='';                    // same address: nginx passes /r/ on to the backend
const letters=n=>Array.from({length:n},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join('');
// received text can never become markup, whatever a page does with it
const schoon=v=>typeof v==='string'?v.replace(/[<>]/g,c=>c==='<'?'‹':'›'):Array.isArray(v)?v.map(schoon):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[schoon(k),schoon(x)])):v;
// a public mark of a phone. Its real id stays secret, because that id is what lets it speak for its player
const merk=id=>Math.floor(zaai('merk'+id)()*1e9);
// when the server is busy (429, 503) the message goes again a little later; b can be a function, to send what is newest then
const _post=async(pad,b)=>{for(let k=0;;k++){const x=await fetch(SYNC+'/r/'+pad,{method:'POST',body:JSON.stringify(typeof b==='function'?b():b)});if(k>4||x.status!==429&&x.status!==503)return x;await new Promise(r=>setTimeout(r,300*(k+1)+rnd(200)))}};
const _link=(url,ev,cb)=>{       // EventSource that never gives up
 let es,t,pauze=1500,weg=false;
 const open=async()=>{clearTimeout(t);if(weg)return;es&&es.close();es=null;
  if(cb.voor&&!await cb.voor())return later();if(weg)return;
  es=new EventSource(url);
  for(const n of ev)es.addEventListener(n,e=>{pauze=1500;const d=schoon(JSON.parse(e.data));cb.uur(d.now);cb[n](d)});
  es.onerror=()=>{cb.down();if(!es||es.readyState===2)later()}};
 const later=()=>{cb.down();clearTimeout(t);t=setTimeout(open,pauze+rnd(500));pauze=Math.min(cb.max||20000,pauze*1.7)};
 addEventListener('online',()=>{pauze=1500;open()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!es||es.readyState===2)){pauze=1500;open()}});
 open();return()=>{weg=true;clearTimeout(t);es&&es.close()};
};
const netTeken=up=>{let e=$('#net');if(!e){const h=document.querySelector('.app>header');if(!h)return;e=document.createElement('span');e.id='net';h.append(e)}
 e.className=up?'aan':'';e.textContent=up?'Verbonden':'Niet verbonden'};

// The phone that runs the game. cb.gast(id,guest) on every guest change, cb.net(up).
function kamer(spel,cb={}){
 let K=load('kamer-'+spel,null);if(!K||!/^[A-Z]{8}$/.test(K.r)||Date.now()-K.t>12*36e5||Date.now()-(K.c||0)>24*36e5)K={c:Date.now(),h:{},r:letters(8),k:letters(24),t:0,R:0,aan:false};
 let off=0,s=null,z=[],bezig=false,vuil=false,aan=false;
 const H={K,r:K.r,up:false,gasten:{},nu:()=>Date.now()+off,bewaar(){K.t=Date.now();store('kamer-'+spel,K)},
  // what the big screen may see: cb.tv turns the state into that, plus which players have their own phone
  tv(){if(cb.tv&&typeof naarTv==='function'&&TV)naarTv(spel,{...cb.tv(s||{}),aan:Object.keys(K.h).map(Number).filter(i=>H.stoel(i))})},
  set(x){s=x;if(aan)stuur();H.tv()},bezet:()=>Object.entries(K.h).map(([i,x])=>[+i,merk(x.id)]),
  // the first phone to choose a name keeps it; it comes free when that phone chooses another, stays away for 2 minutes, or is released here
  houdt:(id,i)=>K.h[i]?.id===id,los(i){const x=K.h[i];if(!x)return;delete K.h[i];const g=H.gasten[x.id];if(g)g.d={...g.d,stoel:null};stoelen()},
  vernieuw(){store('kamer-'+spel,null);location.reload()},open(){if(aan)return;aan=K.aan=true;H.bewaar();
   _link(`${SYNC}/r/${K.r}/host?k=${K.k}`,['hello','guest'],{voor:stuur,uur:n=>off=n-Date.now(),down:()=>net(false),
    hello(d){H.gasten=d.g;net(true);stoelen();for(const i in d.g)cb.gast&&cb.gast(i,d.g[i]);H.tv()},guest(d){H.gasten[d.i]={d:d.d,on:d.on,q:d.q};stoelen();cb.gast&&cb.gast(d.i,H.gasten[d.i]);H.tv()}})},
  lijst:()=>Object.values(H.gasten).filter(g=>g.on&&g.d),
  stoel(i){const g=K.h[i]&&H.gasten[K.h[i].id];return g&&g.on&&g.d?g:null}};
 const stoelen=()=>{const nu=Date.now();
  for(const i in K.h){const x=K.h[i],g=H.gasten[x.id];if(g&&g.on)x.t=nu;if((g&&g.d&&Number.isInteger(g.d.stoel)&&g.d.stoel!==+i)||nu-x.t>12e4)delete K.h[i]}
  for(const id in H.gasten){const g=H.gasten[id],i=g.d&&g.d.stoel;if(g.on&&Number.isInteger(i)&&i>=0&&i<20&&!K.h[i])K.h[i]={id,t:nu}}
  H.bewaar();if(s&&H.bezet().join()!==z.join())stuur()};setInterval(()=>{if(H.up)stoelen()},2e4);
 const net=u=>{const v=H.up;H.up=u;if(!cb.stil)netTeken(u);if(v!==u&&cb.net)cb.net(u)};
 async function stuur(){if(bezig){vuil=true;return true}bezig=true;let ok=false;
  try{do{vuil=false;const r=await _post(K.r+'/state',()=>({k:K.k,s:s&&typeof s==='object'?{...s,z:(z=H.bezet())}:s}));ok=r.ok}while(vuil)}catch(e){}bezig=false;return ok}
 H.bewaar();if(K.aan||(spel!=='tv'&&typeof naarTv==='function'&&TV))setTimeout(H.open);return H;   // with a big screen, players join from the code shown there
}
// A phone that joins. cb.stand(state) on every change, cb.net(up). send() keeps only the last message.
function meedoen(r,cb={}){
 let id=load('toestel','');if(!/^[A-Z]{12}$/.test(id)){id=letters(12);store('toestel',id)}
 let off=0,laatst,druk=false;const rij=[];const J={up:false,s:null,merk:merk(id),bezet:i=>!!(J.s&&Array.isArray(J.s.z)&&J.s.z.some(([a,m])=>a===i&&m!==J.merk)),nu:()=>Date.now()+off,send(d){laatst=d;return new Promise(ok=>{rij.push([d,ok]);while(rij.length>10)rij.shift()[1](false);if(!druk)leeg()})}};
 // one at a time: two requests at once can arrive in the wrong order, and then an old answer would replace the new one
 const leeg=async()=>{druk=true;while(rij.length){const [d,ok]=rij.shift();ok(await _post(r+'/msg',{i:id,d}).then(x=>x.ok,()=>false))}druk=false};
 const net=u=>{const v=J.up;J.up=u;if(!cb.stil)netTeken(u);if(v!==u&&cb.net)cb.net(u)};
 if(!cb.stil)netTeken(false);
 _link(`${SYNC}/r/${r}/guest?i=${id}`,['state'],{max:cb.max,uur:n=>off=n-Date.now(),down:()=>net(false),state(d){J.s=d.s;const nieuw=!J.up;net(true);if(nieuw&&laatst!==undefined)J.send(laatst);cb.stand&&cb.stand(d.s)}});
 return J;
}
// host: a screen with the QR code and who has joined
const wieDoetMee=(H,namen)=>{const e=$('#wie');if(!e)return;const l=namen?namen.map((n,i)=>H.stoel(i)?n:null).filter(Boolean):H.lijst().map(g=>g.d.naam||'Speler');
 const L=$('#los');if(L&&namen){L.innerHTML=namen.map((n,i)=>H.K.h[i]?`<button type="button" data-los="${i}">${esc(n)}<small>Losmaken</small></button>`:'').join('');L.querySelectorAll('[data-los]').forEach(b=>b.addEventListener('click',()=>{H.los(+b.dataset.los);wieDoetMee(H,namen)}))}
 e.textContent=l.length?'Verbonden: '+l.join(', '):H.up?'Nog geen gsm’s verbonden.':'Geen verbinding. De spelers kunnen toch meedoen met de code.'};
const nieuweCode='<button class="link" id="nc">Nieuwe code maken</button>',codeActie=H=>({'#nc':(e,b)=>{if(b.dataset.zeker)return H.vernieuw();b.dataset.zeker=1;b.textContent='Zeker? Iedereen moet dan opnieuw scannen'}});
function koppel(H,url,uitleg,terug,namen){
 H.open();screen_(`<h1>Eigen gsm’s</h1><p>${uitleg}</p><div class="qr" id="q"></div><p id="wie" role="status" style="text-align:center"></p>${namen?'<div class="stoelen" id="los"></div>':''}${nieuweCode}<div class="onder"><button class="big" id="ok">Klaar</button></div>`,{'#ok':terug,...codeActie(H)});
 qr($('#q'),url);wieDoetMee(H,namen);
}
// guest: choose who you are; remembered for this room
const mijnStoel=r=>{const z=load('zetel',null);return z&&z.r===r&&Number.isInteger(z.i)?z.i:null};
let _vanzelf=false;
const kiesStoel=(r,namen,klaar,bezet=()=>false)=>{
 // came in with a name through the big screen: take the seat with that name, once
 const v=load('volg',null),mij=v?String(v.als||load('mijnnaam','')||'').trim():'',k=!_vanzelf&&mij?namen.findIndex((n,i)=>n===mij&&!bezet(i)):-1;if(k>=0){_vanzelf=true;store('zetel',{r,i:k});klaar(k);return}
 screen_(`<h1>Wie ben jij?</h1>${namen.some((n,i)=>bezet(i))?'<p>Staat jouw naam al vast? Vraag wie het spel leidt om hem los te maken.</p>':''}<div class="stoelen">${namen.map((n,i)=>`<button type="button" data-i="${i}" ${bezet(i)?'disabled':''}>${esc(n)}${bezet(i)?'<small>Al gekozen</small>':''}</button>`).join('')}</div>`,{'[data-i]':(e,b)=>{store('zetel',{r,i:+b.dataset.i});klaar(+b.dataset.i)}})};
// new room: prefer a code whose first questions have not been seen on this phone
const verseKamer=(H,sleutel,vraag,aantal,totaal)=>{if(H.K.R||H.K.aan)return;let used=load(sleutel,[]);if(!Array.isArray(used)||used.length>totaal-aantal){used=[];store(sleutel,used)}
 const u=new Set(used),tel=r=>{let t=0;for(let i=0;i<aantal;i++)if(u.has(vraag(r,i)))t++;return t};let best=H.K.r,b=tel(best);
 for(let i=0;i<150&&b;i++){const r=letters(8),t=tel(r);if(t<b){b=t;best=r}}H.r=H.K.r=best;H.bewaar()};
const gezien=(sleutel,x)=>{const l=load(sleutel,[]);if(Array.isArray(l)&&!l.includes(x)){l.push(x);store(sleutel,l)}};
