{
// With a room code: shows the question and sends the answer. Without the server it is a plain board with the same questions.
let [r,n]=location.hash.slice(1).toUpperCase().split('-');n=+n;const ok=/^[A-Z]{8}$/.test(r||'')&&n>=4&&n<=12;
let ik=ok?mijnStoel(r):null,R=ok?0:-1,J=null,weg=false,vorig='',kiezen=false;const s=()=>J&&J.s,live=()=>!!(J&&J.up&&s());
const ns=()=>s()?s().names:[...Array(n)].map((_,i)=>'Speler '+(i+1));
const stuur=()=>J&&ik!==null&&J.send({stoel:ik,R,a:weg?$('#a').value.slice(0,60):''});
function toon(dwing){
 awake();if(s()){n=s().n;if(J.up&&s().R!==R){R=s().R;store('bordje','');weg=false}}
 const f=live()?s().f:'los',nu=JSON.stringify([f,R,ik,live(),ok&&ns(),s()&&s().z]);if(!dwing&&nu===vorig)return;const oud=$('#a')?$('#a').value:null;vorig=nu;if(oud!==null&&dwing!=='leeg'&&load('bordje','')!=='')store('bordje',oud);
 if(ok&&ik!==null&&live()&&J.bezet(ik))ik=null;
 if(ok&&live()&&(ik===null||ik>=n||kiezen)){kiesStoel(r,ns(),i=>{ik=i;kiezen=false;weg=false;J.send({stoel:i});toon(true)},i=>J.bezet(i));return}
 const wie=live()?`<div class="row"><b>${esc(ns()[ik])}</b><button class="link" id="wissel">Iemand anders</button></div>`:'',a={'#wissel':()=>{kiezen=true;toon(true)},'[data-step]':(e,b)=>{R=Math.max(0,R+ +b.dataset.d);store('bordje','');weg=false;toon('leeg')},
  '#v':()=>zet(!weg),'#w':()=>{store('bordje','');weg=false;toon('leeg');$('#a').focus()}};
 flood(f==='stand'&&s().mee.includes(ik)?'#4fd07f':null);
 if(f==='lobby')return screen_(wie+'<div class="midden"><h1>Je doet mee!</h1><p>Wacht op de eerste vraag.</p></div>',a);
 if(f==='stand')return screen_(`${wie}<h1>${s().win!==null?esc(ns()[s().win])+' wint!':s().mee.includes(ik)?'Een schaap erbij!':s().schaap===ik?'Jij bent het zwarte schaap':'Geen schaap'}</h1><ul class="stand">${s().score.map((p,k)=>[p,k]).sort((x,y)=>y[0]-x[0]).map(([p,k])=>`<li><span>${esc(ns()[k])}${s().schaap===k?' (zwart schaap)':''}</span><b>${p}</b></li>`).join('')}</ul>`,a);
 if(f==='toon')return screen_(`${wie}<h1 class="vraag">${esc(meeVraag(r,R))}</h1><ul class="stand">${s().A.map((x,k)=>`<li><span>${esc(ns()[k])}</span><b>${x?esc(x):'–'}</b></li>`).join('')}</ul>`,a);
 screen_(`${wie}${ok?(live()?`<p>Vraag ${R+1}</p>`:step('R','Vraag',R+1))+`<h1 class="vraag">${esc(meeVraag(r,R))}</h1>`:''}<textarea id="a" maxlength="60" aria-label="Jouw antwoord" placeholder="Schrijf hier" spellcheck="false" autocomplete="off"></textarea><button class="big" id="v"></button>${live()?'':'<button class="link" id="w">Wis voor de volgende vraag</button>'}`,a);
 $('#a').value=String(load('bordje','')).slice(0,60);$('#a').addEventListener('input',()=>store('bordje',$('#a').value));zet(weg,true);
}
function zet(v,stil){weg=v;const a=$('#a');a.classList.toggle('weg',v);a.readOnly=v;a.placeholder=v?'':'Schrijf hier';if(v)a.blur();$('#v').textContent=v?(live()?'Verstuurd. Toch aanpassen':'Toon mijn antwoord'):live()?'Verstuur en verberg':'Verberg mijn antwoord';if(!stil)stuur()}
if(ok){J=meedoen(r,{stand:()=>toon(),net:()=>toon()});if(ik!==null)J.send({stoel:ik})}
toon(true);
}
