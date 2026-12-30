// Optional link between phones through the backend. Every game must also work when this never connects.
const SYNC='';                    // same address: nginx passes /r/ on to the backend
const letters=n=>Array.from({length:n},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join('');
const _post=(pad,b)=>fetch(SYNC+'/r/'+pad,{method:'POST',body:JSON.stringify(b)});
const _link=(url,ev,cb)=>{       // EventSource that never gives up
 let es,t,pauze=1500,weg=false;
 const open=async()=>{clearTimeout(t);if(weg)return;es&&es.close();es=null;
  if(cb.voor&&!await cb.voor())return later();if(weg)return;
  es=new EventSource(url);
  for(const n of ev)es.addEventListener(n,e=>{pauze=1500;const d=JSON.parse(e.data);cb.uur(d.now);cb[n](d)});
  es.onerror=()=>{cb.down();if(!es||es.readyState===2)later()}};
 const later=()=>{cb.down();clearTimeout(t);t=setTimeout(open,pauze+rnd(500));pauze=Math.min(20000,pauze*1.7)};
 addEventListener('online',()=>{pauze=1500;open()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!es||es.readyState===2)){pauze=1500;open()}});
 open();return()=>{weg=true;clearTimeout(t);es&&es.close()};
};
const netTeken=up=>{let e=$('#net');if(!e){const h=document.querySelector('.app>header');if(!h)return;e=document.createElement('span');e.id='net';h.append(e)}
 e.className=up?'aan':'';e.textContent=up?'Verbonden':'Niet verbonden'};

// The phone that runs the game. cb.gast(id,guest) on every guest change, cb.net(up).
function kamer(spel,cb={}){
 let K=load('kamer-'+spel,null);if(!K||!/^[A-Z]{8}$/.test(K.r)||Date.now()-K.t>12*36e5)K={r:letters(8),k:letters(24),t:0,R:0,aan:false};
 let off=0,s=null,z=[],bezig=false,vuil=false,aan=false;
 const H={K,r:K.r,up:false,gasten:{},nu:()=>Date.now()+off,bewaar(){K.t=Date.now();store('kamer-'+spel,K)},
  set(x){s=x;if(aan)stuur()},bezet:()=>[...new Set(H.lijst().map(g=>g.d.stoel).filter(Number.isInteger))].sort((a,b)=>a-b),open(){if(aan)return;aan=K.aan=true;H.bewaar();
   _link(`${SYNC}/r/${K.r}/host?k=${K.k}`,['hello','guest'],{voor:stuur,uur:n=>off=n-Date.now(),down:()=>net(false),
    hello(d){H.gasten=d.g;net(true);stoelen();for(const i in d.g)cb.gast&&cb.gast(i,d.g[i])},guest(d){H.gasten[d.i]={d:d.d,on:d.on,q:d.q};stoelen();cb.gast&&cb.gast(d.i,H.gasten[d.i])}})},
  lijst:()=>Object.values(H.gasten).filter(g=>g.on&&g.d),
  stoel(i){return H.lijst().filter(g=>g.d.stoel===i).sort((a,b)=>b.q-a.q)[0]||null}};
 const stoelen=()=>{if(s&&H.bezet().join()!==z.join())stuur()};
 const net=u=>{const v=H.up;H.up=u;netTeken(u);if(v!==u&&cb.net)cb.net(u)};
 async function stuur(){if(bezig){vuil=true;return true}bezig=true;let ok=false;
  try{do{vuil=false;const r=await _post(K.r+'/state',{k:K.k,s:s&&typeof s==='object'?{...s,z:(z=H.bezet())}:s});ok=r.ok}while(vuil)}catch(e){}bezig=false;return ok}
 H.bewaar();if(K.aan)setTimeout(H.open);return H;
}
// A phone that joins. cb.stand(state) on every change, cb.net(up). send() keeps only the last message.
function meedoen(r,cb={}){
 let id=load('toestel','');if(!/^[A-Z]{12}$/.test(id)){id=letters(12);store('toestel',id)}
 let off=0,laatst;const J={up:false,s:null,nu:()=>Date.now()+off,send(d){laatst=d;return _post(r+'/msg',{i:id,d}).then(x=>x.ok,()=>false)}};
 const net=u=>{const v=J.up;J.up=u;netTeken(u);if(v!==u&&cb.net)cb.net(u)};
 netTeken(false);
 _link(`${SYNC}/r/${r}/guest?i=${id}`,['state'],{uur:n=>off=n-Date.now(),down:()=>net(false),state(d){J.s=d.s;const nieuw=!J.up;net(true);if(nieuw&&laatst!==undefined)J.send(laatst);cb.stand&&cb.stand(d.s)}});
 return J;
}
// host: a screen with the QR code and who has joined
const wieDoetMee=(H,namen)=>{const e=$('#wie');if(!e)return;const l=namen?namen.map((n,i)=>H.stoel(i)?n:null).filter(Boolean):H.lijst().map(g=>g.d.naam||'Speler');
 e.textContent=l.length?'Verbonden: '+l.join(', '):H.up?'Nog geen gsm’s verbonden.':'Geen verbinding. De spelers kunnen toch meedoen met de code.'};
function koppel(H,url,uitleg,terug,namen){
 H.open();screen_(`<h1>Eigen gsm’s</h1><p>${uitleg}</p><div class="qr" id="q"></div><p id="wie" role="status" style="text-align:center"></p><div class="onder"><button class="big" id="ok">Klaar</button></div>`,{'#ok':terug});
 qr($('#q'),url);wieDoetMee(H,namen);
}
// guest: choose who you are; remembered for this room
const mijnStoel=r=>{const z=load('zetel',null);return z&&z.r===r&&Number.isInteger(z.i)?z.i:null};
const kiesStoel=(r,namen,klaar,bezet=[])=>screen_(`<h1>Wie ben jij?</h1><div class="stoelen">${namen.map((n,i)=>`<button type="button" data-i="${i}">${esc(n)}${bezet.includes(i)?'<small>Al gekozen</small>':''}</button>`).join('')}</div>`,{'[data-i]':(e,b)=>{store('zetel',{r,i:+b.dataset.i});klaar(+b.dataset.i)}});
// new room: prefer a code whose first questions have not been seen on this phone
const verseKamer=(H,sleutel,vraag,aantal,totaal)=>{if(H.K.R||H.K.aan)return;let used=load(sleutel,[]);if(!Array.isArray(used)||used.length>totaal-aantal){used=[];store(sleutel,used)}
 const u=new Set(used),tel=r=>{let t=0;for(let i=0;i<aantal;i++)if(u.has(vraag(r,i)))t++;return t};let best=H.K.r,b=tel(best);
 for(let i=0;i<150&&b;i++){const r=letters(8),t=tel(r);if(t<b){b=t;best=r}}H.r=H.K.r=best;H.bewaar()};
const gezien=(sleutel,x)=>{const l=load(sleutel,[]);if(Array.isArray(l)&&!l.includes(x)){l.push(x);store(sleutel,l)}};
