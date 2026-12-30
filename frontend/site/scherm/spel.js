{
// Makes this phone the remote of a big screen. The first phone that scans the code there gets it: the server keeps its key.
const doel=location.hash.slice(1).toUpperCase(),tvAdres=location.host+'/tv';
const vast=r=>{const t=Date.now();return {c:t,h:{},r,k:letters(24),t,R:0,aan:true}};
const kies=()=>location.replace('../');
// where the music plays, and why
const geluidstekst=()=>{const g=schermen()[0];return tvKlinkt()?'Muziek en geluid spelen daar.':load('muziekhier',false)?'Muziek en geluid spelen op deze gsm.':g&&g.d.cast?'De Chromecast speelt geen geluid af, dus de muziek speelt op deze gsm.':'Wil je daar ook geluid? Klik dan op dat scherm op “Geluid aan”.'};
function verbonden(){
 const sp=new Speler();let stop=0;
 const test=async(e,b)=>{const m=$('#proef'),klaar=()=>{sp.pause();b.disabled=false};b.disabled=true;m.textContent='De muziek start.';clearTimeout(stop);
  try{const l=await fetch('../discobal/songs.json').then(r=>r.json());sp.src='https://p.scdn.co/mp3-preview/'+l[rnd(l.length)][5];await sp.play();const g=schermen()[0];
   $('#proef').textContent=sp.op?'Het grote scherm speelt nu muziek. Hoor je niets? Kijk dan het volume van je tv na, of speel de muziek op deze gsm.':`De muziek speelt nu op deze gsm.${Speler.weiger&&g?` Het grote scherm kon het niet${g.d.w?` (${String(g.d.w).slice(0,30)})`:''}.`:''}`;stop=setTimeout(klaar,8000)}
  catch(x){m.textContent='Het nummer laadt niet. Kijk je internet na en probeer opnieuw.';klaar()}};
 const t=()=>{const aan=schermen().length>0;
  screen_(`<h1>${aan?'Je scherm is verbonden':'Wachten op het scherm'}</h1><p>${aan?`Kies een spel op deze gsm. Iedereen kan dan meedoen met de code op het grote scherm. ${geluidstekst()}`:'Staat het scherm nog aan? Dan verbindt het vanzelf.'}</p>${aan?`<p id="proef" role="status"></p><button class="alt" id="test">Test de muziek</button><button class="link" id="waar">${load('muziekhier',false)?'Speel de muziek op het grote scherm':'Speel de muziek op deze gsm'}</button>`:''}
  <div class="onder"><button class="alt" id="los">Loskoppelen</button><button class="big" id="kies">Kies een spel</button></div>`,{'#test':test,'#waar':()=>{sp.pause();store('muziekhier',!load('muziekhier',false));Speler.weiger=false;t()},'#kies':()=>{sp.pause();kies()},'#los':async()=>{naarTv('',{f:'weg'});await _post(TV.r+'/state',{k:TV.K.k,s:{spel:'',f:'weg'}}).catch(()=>{});store('kamer-tv',null);location.replace('./')}})};
 naarTv('',{f:'kies'});t();addEventListener('schermerbij',()=>{if($('#test')&&$('#test').disabled)return;t()});addEventListener('schermweg',t);
}
async function koppelMet(r){
 const k=load('kamer-tv',null);if(k&&k.r===r&&k.aan){history.replaceState(null,'','./');return verbonden()}
 screen_('<h1>Verbinden</h1>');const n=vast(r);
 try{const x=await _post(r+'/state',{k:n.k,s:{spel:'',f:'kies'}});
  if(x.ok){store('kamer-tv',n);history.replaceState(null,'','./');return location.reload()}
  screen_(x.status===403?'<h1>Dit scherm heeft al een leider</h1><p>Een andere gsm bedient dit scherm. Wil je meespelen? Scan dan de code van het spel zodra die op het scherm staat.</p>':'<h1>Dat lukt nu niet</h1><p>Probeer het zo meteen opnieuw.</p>')}
 catch(e){screen_('<h1>Geen verbinding</h1><p>Kijk je internet na en scan de code opnieuw.</p>')}
}
// Chromecast, only from Chrome or Edge on Android or a computer. DashCast is a public receiver app that opens a web page on the TV
const DASHCAST='84912283',KANAAL='urn:x-cast:com.madmod.dashcast';
function cast(){
 const b=$('#cast'),m=$('#castm');
 window.__onGCastApiAvailable=ok=>{if(!ok||!window.cast)return;const c=cast_();c.setOptions({receiverApplicationId:DASHCAST,autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED});
  const t=()=>{const geen=c.getCastState()==='NO_DEVICES_AVAILABLE';b.disabled=geen;m.textContent=geen?'Geen Chromecast gevonden op dit wifinetwerk.':'Je gsm vraagt welk toestel. De code verschijnt daarna op je tv.'};
  c.addEventListener('caststatechanged',t);t()};
 const cast_=()=>window.cast.framework.CastContext.getInstance();
 b.addEventListener('click',async()=>{b.disabled=true;m.textContent='Verbinden met je tv.';
  try{await cast_().requestSession();const n=vast(letters(8));await _post(n.r+'/state',{k:n.k,s:{spel:'',f:'kies'}});store('kamer-tv',n);
   await Promise.race([cast_().getCurrentSession().sendMessage(KANAAL,{url:new URL('../tv/#'+n.r,location.href).href,force:true}).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);location.reload()}
  catch(e){b.disabled=false;m.textContent=e==='cancel'?'':'Dat lukte niet. Probeer opnieuw, of gebruik een laptop zoals hierboven.'}});
 const s=document.createElement('script');s.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';s.onerror=()=>{m.textContent='Casten is hier niet beschikbaar.'};document.head.append(s);
}
function start(){
 const kan=!!window.chrome&&!/iPhone|iPad/.test(navigator.userAgent);
 screen_(`<h1>Speel op een groot scherm</h1><p>Het spel, de muziek en de punten staan op je laptop of tv. Deze gsm wordt de afstandsbediening.</p>
 <h2>Laptop of tv met een browser</h2><ol><li>Open daar <br><b class="adres">${esc(tvAdres)}</b></li><li>Scan met deze gsm de code op dat scherm.</li></ol>
 <h2>Chromecast</h2>${kan?'<button class="alt" id="cast" disabled>Naar mijn Chromecast</button><p id="castm" role="status">Chromecasts zoeken.</p>':''}<p>${kan?'Lukt dat niet? ':'Met deze browser kan je niet rechtstreeks casten. '}Open ${esc(tvAdres)} in Chrome op een laptop en kies in het menu “Casten”.</p>`);
 if(kan)cast();
}
addEventListener('hashchange',()=>location.reload());
if(/^[A-Z]{8}$/.test(doel))koppelMet(doel);else if(TV)verbonden();else start();
}
