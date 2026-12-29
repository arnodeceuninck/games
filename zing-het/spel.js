{
let n=load('zing-n',4),names=load('namen',[]),goal=10,taal=load('zing-taal','beide'),score,uit,word,tick;
if(![2,3,4,5,6].includes(n))n=4;if(!Array.isArray(names))names=[];if(!['beide','nl','en'].includes(taal))taal='beide';
const nm=k=>esc((names[k]||'').trim()||'Speler '+(k+1)),kl=k=>KLEUR[k][1];
const keepNames=()=>{document.querySelectorAll('.names input').forEach((e,k)=>names[k]=e.value.slice(0,20));store('namen',names)};
function setup(){
 clearInterval(tick);flood();
 screen_(`<h1>Zing het</h1><p>Iedereen ziet hetzelfde woord. Begin als eerste een liedje te zingen waarin dat woord voorkomt en pak het punt. Elk liedje telt maar één keer.</p>
 ${step('n','Spelers of teams',n)}<div class="names">${[...Array(n)].map((_,k)=>`<input id="s${k}" maxlength="20" autocomplete="off" aria-label="Naam ${k+1}" placeholder="Speler ${k+1}" value="${esc(names[k]||'')}">`).join('')}</div>
 ${step('goal','Punten om te winnen',goal)}
 <div class="taal" role="group" aria-label="Taal van de woorden">${[['beide','Allebei'],['nl','Nederlands'],['en','Engels']].map(([v,l])=>`<button type="button" data-t="${v}" aria-pressed="${v===taal}">${l}</button>`).join('')}</div>
 <button class="big push" id="go">Start</button>`,{
 '[data-step]':(e,b)=>{keepNames();const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(2,Math.min(6,n+d));store('zing-n',n)}else goal=Math.max(3,Math.min(30,goal+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '[data-t]':(e,b)=>{keepNames();taal=b.dataset.t;store('zing-taal',taal);setup();$(`[data-t="${taal}"]`).focus()},
 '#go':()=>{keepNames();score=Array(n).fill(0);count()}});
}
function count(){
 awake();flood();clearInterval(tick);uit=new Set();let c=3;
 screen_('<h1>Klaar?</h1><div class="woord tel"><b id="c">3</b></div>');
 tick=setInterval(()=>{if(--c)$('#c').textContent=c;else{clearInterval(tick);buzz(60);
  const pool=taal==='beide'?(rnd(2)?'nl':'en'):taal;word=fresh('zing-'+pool,WOORDEN[pool]);show()}},700);
}
function show(){
 flood();
 screen_(`<div class="woord"><b>${esc(word)}</b></div><p>Wie zingt eerst? Tik op die naam.</p>
 <div class="zing">${score.map((s,k)=>`<button type="button" data-k="${k}" style="--k:${kl(k)}" ${uit.has(k)?'disabled':''}>${nm(k)}<small>${uit.has(k)?'Telt niet':s+(s===1?' punt':' punten')}</small></button>`).join('')}</div>
 <div class="row"><button class="link" id="stop">Stop dit spel</button><button class="link" id="skip">Ander woord</button></div>`,{
 '[data-k]':(e,b)=>judge(+b.dataset.k),'#skip':count,'#stop':setup});
}
function judge(k){
 buzz(40);flood(kl(k));
 screen_(`<h1>${nm(k)} zingt!</h1><div class="woord"><b>${esc(word)}</b></div><p>Zit het woord in het liedje? De anderen beslissen.</p>
 <button class="big" id="ja">Juist, 1 punt</button><button class="alt" id="nee">Telt niet</button><button class="link" id="terug">Verkeerde naam</button>`,{
 '#ja':()=>{score[k]++;if(score[k]>=goal)win(k);else count()},'#nee':()=>{uit.add(k);if(uit.size===n)count();else show()},'#terug':show});
}
function win(k){
 buzz([100,60,100,60,300]);const o=[...score.keys()].sort((a,b)=>score[b]-score[a]);
 screen_(`<h1>${nm(k)} wint!</h1><p>${o.map(i=>nm(i)+': '+score[i]).join(', ')}.</p><button class="big push" id="n">Nieuw spel</button>`,{'#n':setup});
}
setup();
}
