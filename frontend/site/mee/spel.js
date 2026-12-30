{
// The waiting room of the big screen: give a name once, then this phone opens every game by itself.
const h=location.hash.slice(1).toUpperCase(),oud=load('volg',null),r=/^[A-Z]{8}$/.test(h)?h:oud&&oud.r,ok=/^[A-Z]{8}$/.test(r||'');
let J=null,binnen=false,vorig='';const naam=()=>String(load('mijnnaam','')||'').trim().slice(0,20);
function vraag(){
 vorig='';screen_(`<h1>Hoe heet je?</h1><p>Je naam verschijnt op het grote scherm.</p><input id="nm" maxlength="20" autocomplete="given-name" autocapitalize="words" spellcheck="false" enterkeyhint="go" aria-label="Jouw naam" value="${esc(naam())}"><div class="onder"><button class="big" id="ok">Doe mee</button></div>`,{'#ok':klaar});
 const f=$('#nm'),b=$('#ok'),t=()=>b.disabled=!f.value.trim();f.addEventListener('input',t);t();f.addEventListener('keydown',e=>{if(e.key==='Enter'&&f.value.trim())klaar()});f.focus();if(f.value)f.select();
}
function klaar(){store('mijnnaam',$('#nm').value.trim().slice(0,20));store('volg',{r,t:Date.now(),j:null});binnen=true;start()}
function start(){if(!J)J=meedoen(r,{max:4000,stand:toon,net:()=>toon()});J.send({naam:naam()});toon()}
function toon(){
 if(!binnen)return;const s=J.s,k=JSON.stringify([s,J.up]);if(k===vorig)return;vorig=k;
 if(s&&s.f==='weg'){store('volg',null);screen_('<h1>Het spel is gestopt</h1><p>Begint iemand opnieuw? Scan dan de code op het grote scherm.</p>');return}
 const als=s&&Array.isArray(s.als)&&s.als.find(x=>x[0]===J.merk),mij=als?String(als[1]):naam();
 let n=null;try{n=s&&s.j?new URL(s.j):null}catch(e){}
 // wait until the leading phone knows this name, so the right seat is taken straight away
 if(n&&n.origin===location.origin&&n.pathname!==location.pathname&&als){store('volg',{r,t:Date.now(),j:n.href,als:mij});location.replace(n.href);return}
 const er=s&&Array.isArray(s.wie)?s.wie:[];
 screen_(`<h1>Je doet mee, ${esc(mij)}!</h1><p>${!J.up||!s?'Even verbinden met het spel.':s.f==='spel'||s.f==='lobby'&&!n?'Volg dit spel op het grote scherm.':'Kijk naar het grote scherm. Het spel opent hier vanzelf.'}</p>${er.length?`<h2>Wie is er al</h2><ul class="er">${er.map(x=>`<li class="${x===mij?'ik':''}">${esc(x)}</li>`).join('')}</ul>`:''}<button class="link push" id="anders">Andere naam</button>`,{'#anders':vraag});
}
addEventListener('hashchange',()=>location.reload());
if(!ok)screen_('<h1>Geen spel gevonden</h1><p>Scan de code op het grote scherm.</p>');else if(oud&&oud.r===r&&naam()){binnen=true;start()}else vraag();
}
