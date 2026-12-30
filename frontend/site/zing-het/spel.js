{
let n=load('zing-n',4),names=loadNames(),goal=10,taal=load('zing-taal','beide'),score=[],uit=new Set(),word='',tick,T=0,scherm='',ds,laatst=null,G=load('zing-spel',null);
if(!(G&&Array.isArray(G.score)&&G.score.length>1&&G.score.length<7&&G.score.every(Number.isInteger)&&G.goal>0))G=null;
const keep=()=>{G=score.length?{score:[...score],goal}:null;store('zing-spel',G)};
if(![2,3,4,5,6].includes(n))n=4;[n,names]=metPloeg('zing',n,names,2,6);if(!['beide','nl','en'].includes(taal))taal='beide';
const ruw=k=>(names[k]||'').trim()||'Speler '+(k+1),nm=k=>esc(ruw(k)),kl=k=>KLEUR[k][1],lijst=()=>[...Array(n).keys()].map(ruw);
// T changes with every new chance to press, so a late press for an older word never counts; the server decides who was first
const link=()=>new URL('knop/#'+H.r,location.href).href;
const H=kamer('zing',{tv:x=>({...x,goal,j:link()}),gast(i,g){if(scherm==='koppel')wieDoetMee(H,lijst());const d=g.d;if(d&&scherm==='woord'&&d.T===T&&d.ds===ds&&Number.isInteger(d.stoel)&&d.stoel>=0&&d.stoel<n&&H.houdt(i,d.stoel)&&!uit.has(d.stoel))judge(d.stoel)},net(){if(scherm==='koppel')wieDoetMee(H,lijst())}});
ds=letters(4);const pub=(f,x={})=>H.set({f,T,ds,n,names:lijst(),score,uit:[...uit],...x});
function setup(){
 clearInterval(tick);scherm='';flood();uit=new Set();score=[];laatst=null;pub('lobby');
 screen_(`<h1>Zing het</h1><p>Zing als eerste een liedje met het woord erin.</p>${uitleg('zing',['Iedereen ziet hetzelfde woord.','Begin je als eerste te zingen? Tik op je naam of op je knop.','De anderen beslissen of het woord in het liedje zit. Juist is 1 punt.','Telt het niet, dan zingen de anderen verder. Elk liedje mag maar één keer.'])}
 ${step('n','Spelers of teams',n)}${nameInputs(n,names)}
 ${step('goal','Punten om te winnen',goal)}
 <div class="taal" role="group" aria-label="Taal van de woorden">${[['beide','Allebei'],['nl','Nederlands'],['en','Engels']].map(([v,l])=>`<button type="button" data-t="${v}" aria-pressed="${v===taal}">${l}</button>`).join('')}</div>
 <div class="onder">${G?'<button class="alt" id="cont">Ga verder met het vorige spel</button>':''}<div class="duo"><button class="alt" id="kop">Gsm’s koppelen</button><button class="big" id="go">Start</button></div></div>`,{
 '[data-step]':(e,b)=>{readNames(names);const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(2,Math.min(6,n+d));store('zing-n',n)}else goal=Math.max(3,Math.min(30,goal+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '[data-t]':(e,b)=>{readNames(names);taal=b.dataset.t;store('zing-taal',taal);setup();$(`[data-t="${taal}"]`).focus()},
 '#kop':()=>{readNames(names);pub('lobby');scherm='koppel';koppel(H,link(),'Wie scant, ziet het woord op zijn eigen gsm en krijgt een knop om als eerste te drukken. Zonder server speel je verder op deze ene gsm.',setup,lijst())},
 '#cont':()=>{readNames(names);n=G.score.length;goal=G.goal;score=[...G.score];count()},'#go':()=>{readNames(names);score=Array(n).fill(0);laatst=null;count()}});
}
function count(){
 scherm='tel';keep();awake();flood();clearInterval(tick);uit=new Set();T++;pub('tel');fx('tel');let c=3;
 screen_('<h1>Klaar?</h1><div class="woord tel"><b id="c">3</b></div>');
 tick=setInterval(()=>{if(--c)$('#c').textContent=c;else{clearInterval(tick);buzz(60);
  const pool=taal==='beide'?(rnd(2)?'nl':'en'):taal;word=fresh('zing-'+pool,WOORDEN[pool]);show()}},700);
}
function show(){
 scherm='woord';flood();T++;pub('woord',{word});
 screen_(`<div class="woord"><b>${esc(word)}</b></div><p>Wie zingt eerst? Tik op die naam.</p>
 <div class="zing">${score.map((s,k)=>`<button type="button" data-k="${k}" style="--k:${kl(k)}" ${uit.has(k)?'disabled':''}>${nm(k)}<small>${uit.has(k)?'Telt niet':s+(s===1?' punt':' punten')}</small></button>`).join('')}</div>
 <div class="row"><button class="link" id="stop">Stop</button>${laatst===null?'':`<button class="link" id="undo">Punt ${nm(laatst)} terug</button>`}<button class="link" id="skip">Ander woord</button></div>`,{
 '[data-k]':(e,b)=>judge(+b.dataset.k),'#skip':count,'#stop':setup,'#undo':terug});
}
function judge(k){
 scherm='zing';buzz(40);fx('bel');flood(kl(k));pub('zing',{word,k});
 screen_(`<h1>${nm(k)} zingt!</h1><div class="woord"><b>${esc(word)}</b></div><p>Zit het woord in het liedje? De anderen beslissen.</p>
 <button class="big" id="ja">Juist, 1 punt</button><button class="alt" id="nee">Telt niet</button><button class="link" id="terug">Verkeerde naam</button>`,{
 '#ja':()=>{score[k]++;laatst=k;if(score[k]<goal)fx('goed');if(score[k]>=goal)win(k);else count()},'#nee':()=>{uit.add(k);fx('fout');if(uit.size===n)count();else show()},'#terug':show});
}
const terug=()=>{score[laatst]--;laatst=null;keep();show()};
function win(k){
 G=null;store('zing-spel',null);
 scherm='win';pub('win',{k});fx('win');buzz([100,60,100,60,300]);const o=[...score.keys()].sort((a,b)=>score[b]-score[a]);
 screen_(`<h1>${nm(k)} wint!</h1><ul class="stand">${o.map(i=>`<li><span>${nm(i)}</span><b>${score[i]}</b></li>`).join('')}</ul><div class="onder"><button class="link" id="undo">Toch geen punt</button><button class="big" id="n">Nieuw spel</button></div>`,{'#n':setup,'#undo':terug});
}
setup();
}
