{
const r=location.hash.slice(1).toUpperCase(),ok=/^[A-Z]{8}$/.test(r);let ik=ok?mijnStoel(r):null,J,vorig='';
function toon(dwing){
 const s=J&&J.s;awake();const nu=JSON.stringify([s&&{...s,z:ik===null||J.bezet(ik)?s.z:0},ik,J&&J.up]);if(!dwing&&nu===vorig)return;vorig=nu;
 if(!ok||!s||!J.up){flood();screen_(ok?'<div class="midden"><h1>Even wachten</h1><p>Deze gsm zoekt de server. Lukt dat niet, speel dan verder op de gsm met het spel: roep of zing gewoon als eerste.</p></div>':'<h1>Geen spel gevonden</h1><p>Scan de code op de gsm met het spel opnieuw.</p>');return}
 if(ik!==null&&J.bezet(ik))ik=null;if(ik===null||ik>=s.n){flood();kiesStoel(r,s.names,i=>{ik=i;J.send({stoel:i});toon(true)},i=>J.bezet(i));return}
 const wie=`<div class="row"><b>${esc(s.names[ik])}${s.score.length?', '+s.score[ik]+(s.score[ik]===1?' punt':' punten'):''}</b><button class="link" id="wissel">Iemand anders</button></div>`,a={'#wissel':()=>{ik=null;toon(true)},'#zing':(e,b)=>{b.disabled=true;b.textContent='Gedrukt';buzz(40);J.send({stoel:ik,T:s.T,ds:s.ds})}},w=s.word?`<div class="woord"><b>${esc(s.word)}</b></div>`:'';
 flood(s.f==='zing'||s.f==='win'?KLEUR[s.k][1]:s.f==='woord'?KLEUR[ik][1]:null);
 screen_(wie+({lobby:'<div class="midden"><h1>Je doet mee!</h1><p>Wacht tot het spel start.</p></div>',tel:'<div class="midden"><h1>Klaar?</h1><p>Het woord komt eraan.</p></div>',
  woord:w+(s.uit.includes(ik)?'<div class="midden"><p>Jouw liedje telde niet. Wacht op het volgende woord.</p></div>':'<button class="big" id="zing">Ik zing!</button>'),
  zing:w+`<div class="midden"><h1>${s.k===ik?'Zing!':esc(s.names[s.k])+' zingt'}</h1></div>`,win:`<div class="midden"><h1>${s.k===ik?'Jij wint!':esc(s.names[s.k])+' wint!'}</h1></div>`}[s.f]||''),a);
}
if(ok){J=meedoen(r,{stand:()=>toon(),net:()=>toon()});if(ik!==null)J.send({stoel:ik})}
toon(true);
}
