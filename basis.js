// Shared by all games. No server: everything stays on this phone.
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>{const u=new Uint32Array(1);crypto.getRandomValues(u);return u[0]%n};
const shuffle=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=rnd(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('spel-'+k))??d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem('spel-'+k,JSON.stringify(v))}catch(e){}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let _lock;const awake=async()=>{try{if(!_lock||_lock.released)_lock=await navigator.wakeLock.request('screen')}catch(e){}};
const KLEUR=[['Roze','#ff6bae'],['Blauw','#45b4f2'],['Geel','#ffd23d'],['Groen','#4fd07f'],['Paars','#ab8bf5'],['Oranje','#ff9a4d']];
const flood=c=>{document.body.classList.toggle('flood',!!c);if(c)document.body.style.setProperty('--c',c);else document.body.style.removeProperty('--c')};
// draw a screen and wire its buttons: actions is {selector: handler}
const screen_=(html,actions={})=>{const m=$('main');m.innerHTML=html;for(const s in actions)m.querySelectorAll(s).forEach(b=>b.addEventListener('click',e=>actions[s](e,b)));scrollTo(0,0)};
const step=(id,label,v)=>`<div class="row"><span>${label}</span><div class="step"><button type="button" data-step="${id}" data-d="-1" aria-label="${label}, minder">−</button><output id="${id}">${v}</output><button type="button" data-step="${id}" data-d="1" aria-label="${label}, meer">+</button></div></div>`;
// pick something not used before on this phone; start over when all are gone
const fresh=(key,list,name=x=>x)=>{let used=new Set(load(key,[]));let l=list.filter(x=>!used.has(name(x)));if(!l.length){used=new Set();l=list}const x=l[rnd(l.length)];used.add(name(x));store(key,[...used]);return x};
const qr=(el,url)=>{try{const q=qrcode(0,'M');q.addData(url);q.make();el.innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true})}catch(e){el.textContent=url}};
const nameInputs=(n,names)=>`<div class="names">${[...Array(n)].map((_,k)=>`<input id="s${k}" maxlength="20" autocomplete="off" aria-label="Naam ${k+1}" placeholder="Speler ${k+1}" value="${esc(names[k]||'')}">`).join('')}</div>`;
const readNames=names=>{document.querySelectorAll('.names input').forEach((e,k)=>names[k]=e.value.slice(0,20));store('namen',names)};
const loadNames=()=>{const l=load('namen',[]);return Array.isArray(l)?l:[]};
