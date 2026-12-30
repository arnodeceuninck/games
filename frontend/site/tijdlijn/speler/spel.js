{
// A player's own phone. The phone that runs the game plays the music, keeps the score and checks every message.
const r=location.hash.slice(1).toUpperCase(),ok=/^[A-Z]{8}$/.test(r);let ik=ok?mijnStoel(r):null,J,vorig='',pick=null,pickP=null,klaar=false,stuk=false;
const doe=(a,x={})=>J.send({stoel:ik,p:J.s.p,a,...x});
const geldig=s=>s&&Array.isArray(s.names)&&Array.isArray(s.lines)&&s.lines.every(l=>Array.isArray(l)&&l.every(x=>by[x]))&&(!s.u||by[s.u.id]);
function toon(dwing){
 const s=J&&J.s;awake();if(ik!==null&&ok&&J.bezet(ik))ik=null;
 const nu=JSON.stringify([s&&{...s,z:ik===null?s.z:0},ik,J&&J.up,klaar,stuk]);if(!dwing&&nu===vorig)return;vorig=nu;
 if(!ok){flood();screen_('<h1>Geen spel gevonden</h1><p>Scan de code op de gsm met het spel opnieuw.</p>');return}
 if(stuk){flood();screen_('<h1>De nummers laden niet</h1><p>Kijk je internet na en probeer opnieuw.</p><button class="big push" id="x">Probeer opnieuw</button>',{'#x':laad});return}
 if(!klaar||!geldig(s)||!J.up){flood();screen_(`<h1>Even wachten</h1><p>Deze gsm zoekt het spel. Lukt dat niet, speel dan verder op de gsm met het spel en geef die door.</p>${klaar&&geldig(s)&&s.lines.length?standen(s,ik):''}`);return}
 if(ik===null||ik>=s.names.length){flood();kiesStoel(r,s.names,i=>{ik=i;J.send({stoel:i});toon(true)},i=>J.bezet(i));return}
 if(pickP!==s.p){pick=null;pickP=s.p}
 const t=s.t,mijn=t===ik,wie=wieIs(s,t),kop=`<div class="row"><b>${wieIs(s,ik)}</b><button class="link" id="wissel">Iemand anders</button></div>`,A={'#wissel':()=>{ik=null;toon(true)},'[data-g]':(e,b)=>{document.querySelectorAll('.gat').forEach(x=>x.setAttribute('aria-pressed',x===b));pick=+b.dataset.g;const o=$('#ok');o.disabled=false;o.textContent=b.textContent}};
 const klik=(id,a,x)=>A[id]=(e,b)=>{b.disabled=true;buzz(30);doe(a,x&&x()).then(g=>{if(!g&&b.isConnected)b.disabled=false})};
 const kies=`<button class="big" id="ok" style="background:${kl(ik)}" ${pick===null?'disabled':''}>${pick===null?'Kies eerst een plek':label(s.lines[t],pick)}</button>`,rest=()=>`<h2 class="tus">Alle tijdlijnen</h2>${standen(s,ik)}`;
 flood(s.f==='antw'?(s.u.w>=0?kl(s.u.w):'#fbf3f7'):null);
 if(s.f==='beurt'){klik('#speel','speel');screen_(kop+(mijn?`<h1>Jij bent aan de beurt</h1>${lijnVan(s,t)}${rest()}<div class="onder"><button class="big" id="speel" style="background:${kl(ik)}">Speel een nummer</button></div>`:`<h1>${wie} is aan de beurt</h1>${rest()}`),A)}
 else if(s.f==='kies'){klik('#ok','leg',()=>({g:pick}));klik('#an','ander');screen_(kop+(mijn?`<h1>Waar hoort dit nummer?</h1><div class="row"><p>Kies een plek in je tijdlijn.</p><button class="link" id="an">Ander nummer</button></div>${lijnVan(s,t,true,pick)}${rest()}<div class="onder">${kies}</div>`:`<h1>${wie} kiest een plek</h1><p>Luister mee. Waar zou jij het leggen?</p>${lijnVan(s,t)}${rest()}`),A)}
 else if(s.f==='twijfel'){klik('#mis','mis');klik('#eens','ok');const al=Array.isArray(s.akk)&&s.akk.includes(ik),op=label(s.lines[t],s.placed).toLowerCase();
  screen_(kop+(mijn?`<h1>Jij zegt: ${op}</h1><p>De anderen kunnen nu “Mis!” roepen.</p>${lijnVan(s,t)}`:`<h1>${wie} zegt: ${op}</h1>${lijnVan(s,t)}<div class="onder"><div class="duo"><button class="alt" id="eens" ${al?'disabled':''}>${al?'Je gaat akkoord':'Akkoord'}</button><button class="big" id="mis" style="background:${kl(ik)}">Mis!</button></div></div>`),A)}
 else if(s.f==='mis'&&s.c){klik('#ok','leg',()=>({g:pick}));klik('#niet','niet');screen_(kop+(s.c.k===ik?`<h1>Waar hoort het dan wel?</h1><p>Kies een andere plek dan ${wie}.</p>${lijnVan(s,t,true,pick)}<div class="onder">${kies}<button class="link" id="niet">Toch niet</button></div>`:`<h1>${wieIs(s,s.c.k)} roept “Mis!”</h1><p>En kiest een andere plek.</p>${lijnVan(s,t)}`),A)}
 else if(s.f==='antw'&&s.u){klik('#speel','speel');screen_(uitslag(s)+(s.u.won?'<p>Een nieuw spel start op de gsm met het spel.</p>':mijn?'':`<p>${wie} is aan de beurt.</p>`)+rest()+(mijn&&!s.u.won?'<div class="onder"><button class="big" id="speel">Jouw beurt: speel een nummer</button></div>':''),A)}
 else screen_(kop+`<div class="midden"><h1>Je doet mee!</h1><p>Wacht tot het spel start. De muziek speelt op de andere gsm.</p></div>`,A);
}
const laad=()=>{stuk=false;laadNummers('../../discobal/songs.json').then(()=>{klaar=true;toon()},()=>{stuk=true;toon()})};
if(ok){J=meedoen(r,{stand:()=>toon(),net:()=>toon()});if(ik!==null)J.send({stoel:ik});laad()}
toon(true);
}
