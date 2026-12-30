{
// Makes this phone the remote of a big screen. The first phone that scans the code there gets it: the server keeps its key.
const doel=location.hash.slice(1).toUpperCase(),tvAdres=location.host+'/tv';
const vast=r=>{const t=Date.now();return {c:t,h:{},r,k:letters(24),t,R:0,aan:true}};
const kies=()=>location.replace('../');
// where the music plays, and why
const geluidstekst=()=>{const g=schermen()[0];return tvKlinkt()?'Muziek en geluid spelen daar.':load('muziekhier',false)?'Muziek en geluid spelen op '+DIT+'.':g&&g.d.cast?'De Chromecast speelt geen geluid af, dus de muziek speelt op '+DIT+'.':'Wil je daar ook geluid? Klik dan op dat scherm op “Geluid aan”.'};
function naamVraag(){
 screen_(`<h1>Hoe heet je?</h1><p>Je naam verschijnt op het grote scherm. Met ${DIT} bedien je ook het spel.</p><input id="nm" maxlength="20" autocomplete="given-name" autocapitalize="words" spellcheck="false" enterkeyhint="go" aria-label="Jouw naam" value="${esc(mijnNaam())}"><div class="onder"><button class="link" id="niet">Ik speel zelf niet mee</button><button class="big" id="ok">Doe mee</button></div>`,{'#ok':()=>door(true),'#niet':()=>door(false)});
 const f=$('#nm'),b=$('#ok'),t=()=>b.disabled=!f.value.trim(),door=m=>{if(m)store('mijnnaam',f.value.trim().slice(0,20));store('leidtmee',m);store('leider',TV.r);_ploeg();verbonden()};f.addEventListener('input',t);t();f.addEventListener('keydown',e=>{if(e.key==='Enter'&&f.value.trim())door(true)});f.focus();if(f.value)f.select();naarTv('',{f:'kies'});
}
function verbonden(){
 if(load('leider','')!==TV.r)return naamVraag();
 const sp=new Speler();let stop=0;
 const test=async(e,b)=>{const m=$('#proef'),klaar=()=>{sp.pause();b.disabled=false};b.disabled=true;m.textContent='De muziek start.';clearTimeout(stop);
  try{const l=await fetch('../discobal/songs.json').then(r=>r.json());sp.src='https://p.scdn.co/mp3-preview/'+l[rnd(l.length)][5];await sp.play();const g=schermen()[0];
   $('#proef').textContent=sp.op?'Het grote scherm speelt nu muziek. Hoor je niets? Kijk dan het volume van je tv na, of speel de muziek op '+DIT+'.':`De muziek speelt nu op ${DIT}.${Speler.weiger&&g?` Het grote scherm kon het niet${g.d.w?` (${String(g.d.w).slice(0,30)})`:''}.`:''}`;stop=setTimeout(klaar,8000)}
  catch(x){m.textContent='Het nummer laadt niet. Kijk je internet na en probeer opnieuw.';klaar()}};
 let gewacht=false;setTimeout(()=>{gewacht=true;if(!schermen().length)t()},6000);
 const t=()=>{const aan=schermen().length>0;
  screen_(`<h1>${aan?'Verbonden met '+schermNaam():gewacht?'Het grote scherm antwoordt niet':'Het grote scherm zoeken'}</h1><p>${aan?`Met ${DIT} bedien je het spel. Iedereen kan meedoen met de code op het grote scherm. ${geluidstekst()}`:'Staat het nog aan? Dan verbindt het vanzelf. Is het uit of gesloten, koppel dan los en begin opnieuw.'}</p>${aan?`<h2>Wie doet er mee?</h2><div class="wiel">${wieErIs().map(([n,on],k)=>{const p=ploeg().find(x=>x.n===n);return `<span class="${on?'aan':''}">${esc(n)}${p?`<button type="button" data-weg="${p.i}" aria-label="${esc(n)} verwijderen">×</button>`:''}</span>`}).join('')||'<p>Nog niemand. Laat iedereen de code op het grote scherm scannen.</p>'}</div><button class="link" id="mijnn">Mijn naam wijzigen</button><p id="proef" role="status"></p><button class="alt" id="test">Test de muziek</button><button class="link" id="waar">${load('muziekhier',false)?'Speel de muziek op het grote scherm':'Speel de muziek op '+DIT}</button>`:''}
  <div class="onder"><button class="alt" id="los">Loskoppelen</button><button class="big" id="kies">Kies een spel</button></div>`,{'[data-weg]':(e,b)=>uitPloeg(+b.dataset.weg),'#mijnn':()=>{store('leider','');location.reload()},'#test':test,'#waar':()=>{sp.pause();store('muziekhier',!load('muziekhier',false));Speler.weiger=false;t()},'#kies':()=>{sp.pause();kies()},'#los':(e,b)=>{b.disabled=true;sp.pause();loskoppelen()}})};
 naarTv('',{f:'kies'});t();addEventListener('schermerbij',()=>{if($('#test')&&$('#test').disabled)return;t()});addEventListener('schermweg',t);addEventListener('ploeg',()=>{if(!$('#kies')||$('#test')&&$('#test').disabled)return;t()});
}
async function koppelMet(r){
 const k=load('kamer-tv',null);if(k&&k.r===r&&k.aan){history.replaceState(null,'','./');return verbonden()}
 screen_('<h1>Verbinden</h1>');const n=vast(r);
 try{const x=await _post(r+'/state',{k:n.k,s:{spel:'',f:'kies'}});
  if(x.ok){for(const x of['kamer-lobby','ploeg'])store(x,null);store('kamer-tv',n);history.replaceState(null,'','./');return location.reload()}
  screen_(x.status===403?'<h1>Dit scherm heeft al een leider</h1><p>Een andere gsm bedient dit scherm. Wil je meespelen? Scan dan de code van het spel zodra die op het scherm staat.</p>':'<h1>Dat lukt nu niet</h1><p>Probeer het zo meteen opnieuw.</p>')}
 catch(e){screen_('<h1>Geen verbinding</h1><p>Kijk je internet na en scan de code opnieuw.</p>')}
}
// Chromecast, only from Chrome or Edge on Android or a computer. DashCast is a public receiver app that opens a web page on the TV
const DASHCAST='84912283',KANAAL='urn:x-cast:com.madmod.dashcast';
function cast(){
 const b=$('#cast'),m=$('#castm');
 window.__onGCastApiAvailable=ok=>{if(!ok||!window.cast)return;const c=cast_();c.setOptions({receiverApplicationId:DASHCAST,autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED});
  const t=()=>{const geen=c.getCastState()==='NO_DEVICES_AVAILABLE';b.disabled=geen;m.textContent=geen?'Geen Chromecast gevonden op dit wifinetwerk.':(LAPTOP?'Chrome':'Je gsm')+' vraagt welk toestel.'};
  c.addEventListener('caststatechanged',t);t()};
 const cast_=()=>window.cast.framework.CastContext.getInstance();
 b.addEventListener('click',async()=>{b.disabled=true;m.textContent='Verbinden met je tv.';
  try{await cast_().requestSession();const n=vast(letters(8));
   // from a phone, that phone is the remote. From a laptop the TV shows a code, so a phone can be the remote
   if(!LAPTOP){await _post(n.r+'/state',{k:n.k,s:{spel:'',f:'kies'}});store('kamer-tv',n)}
   const sessie=cast_().getCurrentSession();await Promise.race([sessie.sendMessage(KANAAL,{url:new URL('../tv/#'+n.r,location.href).href,force:true}).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
   if(LAPTOP)gecast(n);else location.reload()}
  catch(e){b.disabled=false;m.textContent=e==='cancel'?'':'Dat lukte niet. Probeer opnieuw, of gebruik een laptop zoals hierboven.'}});
 const s=document.createElement('script');s.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';s.onerror=()=>{m.textContent='Casten is hier niet beschikbaar.'};document.head.append(s);
}
// after casting from a laptop: who is going to be the remote?
function gecast(n){
 screen_(`<h1>Kijk op je tv</h1><p>Scan de code op je tv met je gsm. Die gsm bedient dan het spel, en deze laptop is niet meer nodig.</p><p>Liever met deze laptop? Dat kan ook.</p><p id="proef" role="status"></p>
 <div class="onder"><button class="alt" id="hier">Bedienen met deze laptop</button><button class="link" id="stop">Stop met casten</button></div>`,{
 '#hier':async(e,b)=>{b.disabled=true;const x=await _post(n.r+'/state',{k:n.k,s:{spel:'',f:'kies'}}).catch(()=>null);if(x&&x.ok){for(const x of['kamer-lobby','ploeg'])store(x,null);store('kamer-tv',n);location.replace('./');location.reload()}else{b.disabled=false;$('#proef').textContent=x&&x.status===403?'Een gsm bedient het spel al.':'Dat lukt nu niet. Kijk je internet na.'}},
 '#stop':()=>{try{window.cast.framework.CastContext.getInstance().endCurrentSession(true)}catch(e){}location.reload()}});
}
function start(){
 const kan=!!window.chrome&&!/iPhone|iPad/.test(navigator.userAgent);
 const chroom=`<h2>Chromecast</h2>${kan?'<button class="alt" id="cast" disabled>Naar mijn Chromecast</button><p id="castm" role="status">Chromecasts zoeken.</p>':''}<p>${kan?'Lukt dat niet? ':'Met deze browser kan je niet rechtstreeks casten. '}Open ${esc(tvAdres)} in Chrome op een laptop en kies in het menu van Chrome “Casten” en dan dat tabblad.</p>`;
 screen_(`<h1>Speel op een groot scherm</h1><p>Het spel, de muziek en de punten staan op het grote scherm. Een gsm is de afstandsbediening.</p>${LAPTOP?`
 <h2>Deze laptop</h2><button class="big" id="hier">Dit scherm als groot scherm</button><p>Er verschijnt een code. Scan die met je gsm.</p>${chroom}`:`
 <h2>Laptop of tv met een browser</h2><ol><li>Open daar <br><b class="adres">${esc(tvAdres)}</b></li><li>Scan met deze gsm de code op dat scherm.</li></ol>${chroom}`}`,{'#hier':()=>location.assign('../tv/')});
 if(kan)cast();
}
addEventListener('hashchange',()=>location.reload());
if(/^[A-Z]{8}$/.test(doel))koppelMet(doel);else if(TV)verbonden();else start();
}
