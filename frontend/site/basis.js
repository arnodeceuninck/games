// Shared by all games.
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>{const u=new Uint32Array(1);crypto.getRandomValues(u);return u[0]%n};
const shuffle=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=rnd(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('spel-'+k))??d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem('spel-'+k,JSON.stringify(v))}catch(e){}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let gespeeld=()=>{},_lock;const awake=async()=>{gespeeld();try{if(!_lock||_lock.released)_lock=await navigator.wakeLock.request('screen')}catch(e){}};
const KLEUR=[['Roze','#ff6bae'],['Blauw','#45b4f2'],['Geel','#ffd23d'],['Groen','#4fd07f'],['Paars','#ab8bf5'],['Oranje','#ff9a4d']];
const flood=c=>{document.body.classList.toggle('flood',!!c);if(c)document.body.style.setProperty('--c',c);else document.body.style.removeProperty('--c')};
// draw a screen and wire its buttons: actions is {selector: handler}
const screen_=(html,actions={})=>{const m=$('main'),t=m.querySelector('h1')?.textContent,y=scrollY;m.innerHTML=html;const zelfde=t!==undefined&&t===m.querySelector('h1')?.textContent;   // same title: an update, so keep place and focus calm
 if(!zelfde){m.classList.remove('nieuw');void m.offsetWidth;m.classList.add('nieuw')}else m.classList.remove('nieuw');for(const s in actions)m.querySelectorAll(s).forEach(b=>b.addEventListener('click',e=>actions[s](e,b)));scrollTo(0,zelfde?y:0);const h=m.querySelector('h1');if(h&&!zelfde&&document.hasFocus()){h.tabIndex=-1;h.focus({preventScroll:true})}};
// rules: open the first time someone plays a game on this phone, folded after that
const _uit=new Set();
document.addEventListener('toggle',e=>{const d=e.target.dataset?.spel;if(d)e.target.open?_uit.add(d):_uit.delete(d)},true);
const uitleg=(spel,regels)=>{const al=load('uitleg-'+spel,false);store('uitleg-'+spel,true);if(!al)_uit.add(spel);return `<details class="uitleg" data-spel="${spel}" ${_uit.has(spel)?'open':''}><summary>Zo speel je</summary><ol>${regels.map(r=>`<li>${r}</li>`).join('')}</ol></details>`};
const step=(id,label,v)=>`<div class="row"><span>${label}</span><div class="step"><button type="button" data-step="${id}" data-d="-1" aria-label="${label}, minder">−</button><output id="${id}">${v}</output><button type="button" data-step="${id}" data-d="1" aria-label="${label}, meer">+</button></div></div>`;
// pick something not used before on this phone; start over when all are gone
const fresh=(key,list,name=x=>x)=>{let used=new Set(load(key,[]));let l=list.filter(x=>!used.has(name(x)));if(!l.length){used=new Set();l=list}const x=l[rnd(l.length)];used.add(name(x));store(key,[...used]);return x};
const qr=(el,url)=>{try{const q=qrcode(0,'M');q.addData(url);q.make();el.innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true})}catch(e){el.textContent=url}};
const nameInputs=(n,names)=>`<div class="names">${[...Array(n)].map((_,k)=>`<input id="s${k}" maxlength="20" autocomplete="off" aria-label="Naam ${k+1}" placeholder="Speler ${k+1}" value="${esc(names[k]||'')}">`).join('')}</div>`;
const readNames=names=>{document.querySelectorAll('.names input').forEach((e,k)=>names[k]=e.value.slice(0,20));store('namen',names)};
const loadNames=()=>{const l=load('namen',[]);return Array.isArray(l)?l:[]};
// the same text gives the same numbers on every phone, so phones agree without a connection
const zaai=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return()=>{h=(h+0x6D2B79F5)>>>0;let x=Math.imul(h^h>>>15,1|h);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};
const schudMet=(r,l)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
// a button that shows its secret only while held
const kijkKnop=(b,html,klasse,gezien)=>{
 const uit='<b>Houd vast</b><span>om nog eens te kijken</span>';
 const on=()=>{b.classList.add('on');if(klasse)b.classList.add(klasse);b.innerHTML=html};
 const off=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');if(klasse)b.classList.remove(klasse);b.innerHTML=uit;gezien&&gezien()};
 b.innerHTML='<b>Houd vast</b><span>om stiekem te kijken</span>';
 b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(x){}on()});for(const t of['pointerup','pointercancel','blur'])b.addEventListener(t,off);
 b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();on()}});b.addEventListener('keyup',off);b.addEventListener('contextmenu',e=>e.preventDefault());
};
// works without internet after a first visit
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register(new URL('sw.js',document.currentScript.src)).catch(()=>{});
// Counts visits on my own server, without cookies. Only the page is sent, never a room code, name or answer.
// Open games.arnodece.com/#ignore-me once to leave your own visits out.

(()=>{
 if(location.hostname!=='games.arnodece.com')return;
 try{if(location.hash==='#ignore-me')localStorage.ignoreMe='yes';if(localStorage.ignoreMe)return}catch(e){}
 const send=m=>fetch('https://status.arnodece.com/visit',{method:'POST',mode:'no-cors',credentials:'omit',keepalive:true,body:JSON.stringify({...m,driven:navigator.webdriver})}).catch(()=>{});
 const tekens=['pointermove','touchstart','keydown','wheel'],leeft=e=>{if(!e.isTrusted)return;tekens.forEach(n=>removeEventListener(n,leeft));send({active:true})};
 send({page:location.pathname,from:document.referrer});tekens.forEach(n=>addEventListener(n,leeft,{passive:true}));
 let al=false;gespeeld=()=>{if(!al){al=true;send({link:'played '+location.pathname})}};
})();
// a number that counts: every digit gets the same width, because in this font a 0 is much wider than a 2
const cijfers=(e,t)=>{t=String(t);if(e.dataset.c===t&&e.childElementCount)return;e.dataset.c=t;if(!/^\d+$/.test(t)){e.textContent=t;return}
 e.replaceChildren(...[...t].map(d=>{const s=document.createElement('span');s.style.cssText='display:inline-block;width:.71em;text-align:center';s.textContent=d;return s}))};
