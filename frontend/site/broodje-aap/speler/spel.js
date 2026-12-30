{
// The role follows from the room code and the round number, so this page also works without the server.
let [r,n]=location.hash.slice(1).toUpperCase().split('-');n=+n;let ik=mijnStoel(r),R=0,J;
const ok=/^[A-Z]{8}$/.test(r||'')&&n>=4&&n<=10,s=()=>J&&J.s,live=()=>!!(J&&J.up&&s()),ns=()=>s()?s().names:[...Array(n)].map((_,i)=>'Speler '+(i+1));
let vorig='';
function toon(dwing){
 if(!ok){screen_('<h1>Geen spel gevonden</h1><p>Scan de code op de gsm met het spel opnieuw.</p>');return}
 awake();if(s()){n=s().n;if(J.up)R=s().R}
 const nu=JSON.stringify([live(),ik,R,n,s()&&s().f,ns(),s()&&s().z]);if(!dwing&&nu===vorig)return;vorig=nu;
 if(ik!==null&&J.bezet(ik))ik=null;if(ik===null||ik>=n){flood();kiesStoel(r,ns(),i=>{ik=i;meld();toon(true)},i=>J.bezet(i));return}
 const Z=aapRonde(r,n,R),f=live()?s().f:'kijk',wie=`<div class="row"><b>${esc(ns()[ik])}</b><button class="link" id="wissel">Iemand anders</button></div>`,a={'#wissel':()=>{ik=null;toon(true)},'[data-step]':(e,b)=>{R=Math.max(0,R+ +b.dataset.d);toon(true)}};
 flood(f==='einde'?'#4fd07f':null);
 if(f==='lobby')return screen_(wie+'<div class="midden"><h1>Je doet mee!</h1><p>Wacht tot het spel start.</p></div>',a);
 if(f==='einde')return screen_(`${wie}<p>${esc(Z.q[0])}</p><h1>${esc(Z.q[1])}</h1><p>${esc(ns()[Z.waar])} zei de waarheid.</p><ul class="stand">${s().score.map((p,k)=>[p,k]).sort((x,y)=>y[0]-x[0]).map(([p,k])=>`<li><span>${esc(ns()[k])}</span><b>${p}</b></li>`).join('')}</ul>`,a);
 const kop=wie+(live()?`<p>Ronde ${R+1}</p>`:step('R','Ronde',R+1)+'<p>Zet dezelfde ronde als op de gsm met het spel.</p>');
 if(Z.rader===ik)return screen_(kop+'<div class="midden"><h1>Jij bent de rader</h1><p>Kijk niet mee bij de anderen.</p></div>',a);
 screen_(kop+'<button class="peek" type="button"></button>'+(f==='raad'?'<p>Geef je antwoord als het jouw beurt is.</p>':''),a);
 const rol=Z.waar===ik;kijkKnop($('.peek'),aapRol(Z.q,!rol),rol?'waar':'',()=>J.send({stoel:ik,R}));
}
const meld=()=>J&&J.send({stoel:ik});
if(ok)J=meedoen(r,{stand:()=>toon(),net:()=>toon()});if(ik!==null&&J)meld();
toon(true);
}
