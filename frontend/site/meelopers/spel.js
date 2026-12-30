{
let n=load('mee-n',6),names=loadNames(),goal=8,S=load('meelopers',null),vraag,mee,uniek,scherm='',mijn='';
if(!Number.isInteger(n)||n<4||n>12)n=6;[n,names]=metPloeg('meelopers',n,names,4,12);
if(!(S&&Array.isArray(S.score)&&S.score.length>3&&S.score.length<13&&S.score.every(Number.isInteger)&&S.goal>0))S=null;
const link=()=>new URL('bordje/#'+H.r+'-'+N(),location.href).href;
const H=kamer('meelopers',{tv:x=>({...x,j:link(),vraag:x.f==='lobby'||!vraag?null:vraag,klaar:x.f==='vraag'&&S?lijst().map((_,k)=>k).filter(k=>antw(k)):[]}),gast:()=>ververs(),net:()=>ververs()});
verseKamer(H,'mee-gezien',meeVraag,15,VRAGEN.length);
const N=()=>S?S.score.length:n,ruw=k=>(names[k]||'').trim()||'Speler '+(k+1),nm=k=>esc(ruw(k)),lijst=()=>[...Array(N()).keys()].map(ruw),keep=()=>store('meelopers',S);
const pub=(f,x={})=>H.set({f,R:H.K.R,n:N(),names:lijst(),score:S?S.score:[],schaap:S?S.schaap:null,...x});
const stand=()=>`<ul class="stand">${[...S.score.keys()].sort((a,b)=>S.score[b]-S.score[a]).map(k=>`<li><span>${nm(k)}${S.schaap===k?'<span class="schaap">zwart schaap</span>':''}</span><b>${S.score[k]}</b></li>`).join('')}</ul>`;
const antw=k=>{const g=H.stoel(k);if(g&&g.d.R===H.K.R&&typeof g.d.a==='string'&&g.d.a.trim())return g.d.a.trim();return k===eigen()&&mijn.trim()?mijn.trim():''};
const eigen=()=>H.up&&H.lijst().length?[...Array(N()).keys()].find(k=>!H.stoel(k)):undefined;   // the owner of this phone
function ververs(){
 if(scherm==='koppel')wieDoetMee(H,lijst());
 if(scherm==='vraag'){const e=$('#klaar');if(e){const l=[...Array(N()).keys()],v=l.filter(k=>H.stoel(k)),k=v.filter(antw);e.textContent=H.up&&v.length?`${k.length} van ${v.length} gsm’s klaar`:''}
  const f=$('#eig'),x=eigen();if(f){f.hidden=x===undefined;if(x!==undefined)$('#eigl').textContent='Antwoord van '+ruw(x)}}
}
function setup(){
 scherm='';flood();pub('lobby');
 screen_(`<h1>Meelopers</h1><p>Schrijf hetzelfde antwoord als de meerderheid.</p>${uitleg('mee',['Iedereen schrijft in het geheim een antwoord op dezelfde vraag.','Hoor je bij de grootste groep, dan krijg je een schaap.','Heeft precies één speler een uniek antwoord, dan wordt die het zwarte schaap. Daarmee kun je niet winnen, tot iemand anders het wordt.'])}
 ${step('n','Spelers',n)}${nameInputs(n,names)}${step('goal','Schapen om te winnen',goal)}
 <div class="onder">${S?'<button class="alt" id="cont">Ga verder met het vorige spel</button>':''}<button class="big" id="go">Start</button></div>`,{
 '[data-step]':(e,b)=>{readNames(names);const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(4,Math.min(12,n+d));store('mee-n',n)}else goal=Math.max(3,Math.min(20,goal+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '#cont':()=>{readNames(names);vragen()},'#go':()=>{readNames(names);S={score:Array(n).fill(0),schaap:null,goal};keep();bordje()}});
}
function bordje(){
 pub('lobby');scherm='koppel';koppel(H,link(),'Scan de code voor een schrijfbordje op je eigen gsm. De antwoorden komen dan vanzelf hier binnen. Pen en papier kan ook.',vragen,lijst());$('#ok').textContent='Eerste vraag';
}
function vragen(){
 scherm='vraag';awake();mijn='';vraag=meeVraag(H.r,H.K.R);gezien('mee-gezien',vraag);pub('vraag');
 screen_(`<p>Vraag ${H.K.R+1}</p><div class="vraag">${esc(vraag)}</div><p>Schrijf je antwoord en toon het nog niet. Iedereen klaar? Tel af en toon alles tegelijk.</p><div class="names" id="eig" style="grid-template-columns:1fr" hidden><label for="mijn" id="eigl"></label><input id="mijn" type="password" autocomplete="off" maxlength="60"></div><p id="klaar" role="status"></p><button class="big" id="go">Toon de antwoorden</button><div class="row"><button class="link" id="stop">Stop</button><button class="link" id="qr">Toon code</button><button class="link" id="skip">Andere vraag</button></div>`,{'#go':()=>{mijn=$('#mijn').value;raadKudde();tel()},'#skip':()=>{H.K.R++;H.bewaar();vragen()},'#stop':setup,'#qr':bordje});ververs();
}
// a first proposal from the received answers; people have the last word
function raadKudde(){
 mee=new Set();uniek=null;const g={};for(let k=0;k<N();k++){const a=antw(k).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(de|het|een|the|a) /,'').replace(/[^a-z0-9]/g,'');if(a)(g[a]=g[a]||[]).push(k)}
 const l=Object.values(g).sort((a,b)=>b.length-a.length);if(l.length&&l[0].length>1&&(!l[1]||l[1].length<l[0].length))l[0].forEach(k=>mee.add(k));
 const e=l.filter(x=>x.length===1),alle=Object.values(g).flat().length===N();if(alle&&e.length===1)uniek=e[0][0];
}
function tel(){
 scherm='tel';const A=lijst().map((_,k)=>antw(k));pub('toon',{A});fx('onthul');
 screen_(`<p>${esc(vraag)}</p><h1>Wie hoort bij de kudde?</h1><p>${A.some(Boolean)?'Dit is een voorstel. Pas aan als twee antwoorden hetzelfde betekenen.':'Is er een gelijke stand tussen de grootste groepen? Dan krijgt niemand een schaap.'}</p>
 <div>${S.score.map((_,k)=>`<div class="rij"><span>${nm(k)}${A[k]?`<br><b>${esc(A[k])}</b>`:''}</span><button type="button" data-m="${k}" aria-label="${nm(k)} hoort bij de kudde">Kudde</button><button type="button" data-z="${k}" aria-label="${nm(k)} is het zwarte schaap">Enige</button></div>`).join('')}</div>
 <p>Duid “Enige” alleen aan als precies één speler een uniek antwoord heeft.</p><div class="onder"><button class="big" id="ok">Bewaar de punten</button></div>`,{
 '[data-m]':(e,b)=>{const k=+b.dataset.m;mee.has(k)?mee.delete(k):mee.add(k);if(uniek===k)uniek=null;sync()},
 '[data-z]':(e,b)=>{const k=+b.dataset.z;uniek=uniek===k?null:k;mee.delete(k);sync()},'#ok':bewaar});sync();
}
const sync=()=>{document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',mee.has(+b.dataset.m)));document.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',uniek===+b.dataset.z))};
function bewaar(){
 scherm='';const oud={score:[...S.score],schaap:S.schaap,goal:S.goal};mee.forEach(k=>S.score[k]++);if(uniek!==null)S.schaap=uniek;
 const top=Math.max(...S.score.map((s,k)=>k===S.schaap?-1:s)),w=S.score.flatMap((s,k)=>s===top&&k!==S.schaap?[k]:[]),win=top>=S.goal&&w.length===1;
 const h=win?nm(w[0])+' wint!':'Tussenstand',t=stand();pub('stand',{mee:[...mee],win:win?w[0]:null});H.K.R++;H.bewaar();buzz(win?[100,60,100,60,300]:30);fx(win?'win':'goed');if(win){flood('#4fd07f');S=null}keep();
 screen_(`<h1>${h}</h1>${!win&&top>=S.goal?'<p>Gelijke stand aan de top, dus nog een vraag.</p>':''}${t}<div class="onder"><button class="link" id="undo">Punten aanpassen</button><button class="big" id="v">${win?'Nieuw spel':'Volgende vraag'}</button></div>`,{'#v':win?setup:vragen,'#undo':()=>{const m=mee,u=uniek;S=oud;H.K.R--;H.bewaar();keep();flood();mee=m;uniek=u;tel()}});
}
setup();
}
