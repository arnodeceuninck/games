{
let n=load('mee-n',6),names=loadNames(),goal=8,S=load('meelopers',null),vraag,mee,uniek;
if(!Number.isInteger(n)||n<4||n>12)n=6;
if(!(S&&Array.isArray(S.score)&&S.score.length>3&&S.score.length<13&&S.score.every(Number.isInteger)&&S.goal>0))S=null;
const nm=k=>esc((names[k]||'').trim()||'Speler '+(k+1)),keep=()=>store('meelopers',S);
const stand=()=>`<ul class="stand">${[...S.score.keys()].sort((a,b)=>S.score[b]-S.score[a]).map(k=>`<li><span>${nm(k)}${S.schaap===k?'<span class="schaap">zwart schaap</span>':''}</span><b>${S.score[k]}</b></li>`).join('')}</ul>`;
function setup(){
 flood();
 screen_(`<h1>Meelopers</h1><p>Iedereen schrijft in het geheim een antwoord op dezelfde vraag. Hoor je bij de meerderheid, dan krijg je een schaap.</p>
 <p>Heeft één iemand als enige een antwoord dat niemand anders heeft, dan wordt die het zwarte schaap. Daarmee kun je niet winnen, tot iemand anders het wordt.</p>
 ${step('n','Spelers',n)}${nameInputs(n,names)}${step('goal','Schapen om te winnen',goal)}
 ${S?'<button class="alt push" id="cont">Ga verder met het vorige spel</button>':''}<button class="big ${S?'':'push'}" id="go">Start</button>`,{
 '[data-step]':(e,b)=>{readNames(names);const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(4,Math.min(12,n+d));store('mee-n',n)}else goal=Math.max(3,Math.min(20,goal+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '#cont':()=>{readNames(names);vragen()},'#go':()=>{readNames(names);S={score:Array(n).fill(0),schaap:null,goal};keep();bordje()}});
}
function bordje(){
 screen_(`<h1>Waar schrijf je?</h1><p>Scan de code voor een schrijfbordje op je eigen gsm. Pen en papier kan ook.</p><div class="qr" id="q"></div><button class="big push" id="go">Eerste vraag</button>`,{'#go':vragen});qr($('#q'),new URL('bordje/',location.href).href);
}
function vragen(){
 awake();vraag=fresh('mee-vragen',VRAGEN);
 screen_(`<div class="vraag">${esc(vraag)}</div><p>Schrijf je antwoord en toon het nog niet. Iedereen klaar? Tel af en toon alles tegelijk.</p><button class="big" id="go">Antwoorden getoond</button><div class="row"><button class="link" id="stop">Stop dit spel</button><button class="link" id="skip">Andere vraag</button></div>`,{'#go':()=>{mee=new Set();uniek=null;tel()},'#skip':vragen,'#stop':setup});
}
function tel(){
 screen_(`<h1>Wie hoort bij de kudde?</h1><p>Is er een gelijke stand tussen de grootste groepen? Dan krijgt niemand een schaap.</p>
 <div>${S.score.map((_,k)=>`<div class="rij"><span>${nm(k)}</span><button type="button" data-m="${k}" aria-pressed="false" aria-label="${nm(k)} hoort bij de kudde">Kudde</button><button type="button" data-z="${k}" aria-pressed="false" aria-label="${nm(k)} is het zwarte schaap">Enige</button></div>`).join('')}</div>
 <p>Duid “Enige” alleen aan als precies één speler een uniek antwoord heeft.</p><button class="big push" id="ok">Bewaar</button>`,{
 '[data-m]':(e,b)=>{const k=+b.dataset.m;mee.has(k)?mee.delete(k):mee.add(k);if(uniek===k)uniek=null;sync()},
 '[data-z]':(e,b)=>{const k=+b.dataset.z;uniek=uniek===k?null:k;mee.delete(k);sync()},'#ok':bewaar});
}
const sync=()=>{document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',mee.has(+b.dataset.m)));document.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',uniek===+b.dataset.z))};
function bewaar(){
 mee.forEach(k=>S.score[k]++);if(uniek!==null)S.schaap=uniek;
 const top=Math.max(...S.score.map((s,k)=>k===S.schaap?-1:s)),w=S.score.flatMap((s,k)=>s===top&&k!==S.schaap?[k]:[]),win=top>=S.goal&&w.length===1;
 const h=win?nm(w[0])+' wint!':'Tussenstand',t=stand();buzz(win?[100,60,100,60,300]:30);if(win){flood('#4fd07f');S=null}keep();
 screen_(`<h1>${h}</h1>${!win&&top>=S.goal?'<p>Gelijke stand aan de top, dus nog een vraag.</p>':''}${t}<button class="big push" id="v">${win?'Nieuw spel':'Volgende vraag'}</button>`,{'#v':win?setup:vragen});
}
setup();
}
