{
let n=load('aap-n',5),names=loadNames(),ronden=1,score,beurt,q,P,waar,i,weg;
if(!Number.isInteger(n)||n<4||n>10)n=5;
const nm=k=>esc((names[k]||'').trim()||'Speler '+(k+1));
const stand=()=>`<ul class="stand">${[...score.keys()].sort((a,b)=>score[b]-score[a]).map(k=>`<li><span>${nm(k)}</span><b>${score[k]}</b></li>`).join('')}</ul>`;
function setup(){
 flood();
 screen_(`<h1>Broodje aap</h1><p>Eén speler is de rader. De rest geeft antwoord op een rare vraag: één iemand zegt de waarheid, alle anderen verzinnen iets.</p><p>De rader wijst de leugenaars aan, één voor één, en stopt op tijd.</p>
 ${step('n','Spelers',n)}${nameInputs(n,names)}${step('ronden','Keer rader per speler',ronden)}<button class="big push" id="go">Start</button>`,{
 '[data-step]':(e,b)=>{readNames(names);const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(4,Math.min(10,n+d));store('aap-n',n)}else ronden=Math.max(1,Math.min(5,ronden+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '#go':()=>{readNames(names);score=Array(n).fill(0);beurt=0;nieuw()}});
}
function nieuw(){
 awake();flood();const r=beurt%n;q=fresh('aap-vragen',VRAGEN,x=>x[0]);P=[...Array(n).keys()].slice(1).map(x=>(r+x)%n);waar=P[rnd(P.length)];i=0;weg=[];
 screen_(`<h1>${nm(r)} is de rader</h1><p>De gsm gaat eerst rond bij alle anderen. ${nm(r)} kijkt niet mee.</p>${stand()}<button class="big push" id="go">Begin</button><button class="link" id="stop">Stop dit spel</button>`,{'#go':pass,'#stop':setup});
}
function pass(){
 const me=P[i];
 screen_(`<h1>Geef de gsm aan ${nm(me)}</h1><button class="peek" type="button"><b>Houd vast</b><span>om stiekem te kijken</span></button><button class="big" id="next" disabled>${i+1<P.length?'Volgende speler':'Naar de rader'}</button>`,{'#next':()=>{if(++i<P.length)pass();else raad()}});
 const b=$('.peek'),rol=me===waar;
 const on=()=>{b.classList.add('on');b.classList.toggle('waar',rol);b.innerHTML=`<span>${esc(q[0])}</span><b>${rol?'Jij zegt de waarheid':'Jij verzint iets'}</b><span>Echt antwoord: <strong>${esc(q[1])}</strong></span>`};
 const off=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on','waar');b.innerHTML='<b>Houd vast</b><span>om nog eens te kijken</span>';const x=$('#next');if(x)x.disabled=false};
 b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(x){}on()});for(const t of['pointerup','pointercancel','blur'])b.addEventListener(t,off);
 b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();on()}});b.addEventListener('keyup',off);b.addEventListener('contextmenu',e=>e.preventDefault());
}
function raad(){
 const r=beurt%n;
 screen_(`<h1 class="vraag">${esc(q[0])}</h1><p>${nm(r)}, lees dit voor. Iedereen geeft een antwoord. Tik daarna op wie volgens jou liegt.</p>
 <div class="wie">${P.map(k=>`<button type="button" data-k="${k}" ${weg.includes(k)?'disabled':''}>${nm(k)}${weg.includes(k)?'<small>Verzonnen</small>':''}</button>`).join('')}</div>
 <button class="big push" id="stop" ${weg.length?'':'disabled'}>${weg.length?`Stop en pak ${weg.length} ${weg.length===1?'punt':'punten'}`:'Wijs eerst een leugenaar aan'}</button>`,{
 '[data-k]':(e,b)=>{const k=+b.dataset.k;if(k===waar)einde(true);else{weg.push(k);buzz(40);if(weg.length===P.length-1)einde(false,true);else raad()}},'#stop':()=>einde(false)});
}
function einde(mis,alles){
 const r=beurt%n,over=P.filter(k=>k!==waar&&!weg.includes(k)),p=mis?0:weg.length+(alles?1:0);
 score[r]+=p;over.forEach(k=>score[k]++);if(mis)score[waar]+=over.length;
 beurt++;const klaar=beurt>=n*ronden;flood(mis?'#ff6bae':'#4fd07f');buzz(mis?[250,80,250]:80);
 const top=Math.max(...score),w=score.flatMap((s,k)=>s===top?[nm(k)]:[]);
 screen_(`<p>${esc(q[0])}</p><h1>${esc(q[1])}</h1><p>${nm(waar)} zei de waarheid.</p>
 <p><b>${mis?`Mis! ${nm(r)} krijgt niets. ${nm(waar)} krijgt ${over.length} ${over.length===1?'punt':'punten'}.`:`${nm(r)} krijgt ${p} ${p===1?'punt':'punten'}${alles?', met een bonus voor alle leugenaars':''}.`}</b>${over.length?' Elke leugenaar die niet betrapt werd, krijgt 1 punt.':''}</p>
 ${klaar?`<h2>${w.join(' en ')} ${w.length>1?'winnen':'wint'}!</h2>`:''}${stand()}<button class="big push" id="v">${klaar?'Nieuw spel':'Volgende rader'}</button>`,{'#v':klaar?setup:nieuw});
}
setup();
}
