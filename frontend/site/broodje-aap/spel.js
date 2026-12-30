{
let n=load('aap-n',5),names=loadNames(),ronden=1,score,start=0,Z,i,weg,L,scherm='',kies=null,G=load('aap-spel',null);
if(!(G&&Array.isArray(G.score)&&G.score.length>3&&G.score.length<11&&G.score.every(Number.isInteger)&&G.ronden>0&&Number.isInteger(G.start)))G=null;
const keep=v=>store('aap-spel',G=v?{score:[...score],ronden,start,gedaan:H.K.R-start}:null);
if(!Number.isInteger(n)||n<4||n>10)n=5;[n,names]=metPloeg('aap',n,names,4,10);
const H=kamer('aap',{tv:x=>({...x,j:url(),...(x.f==='lobby'||!Z?{}:{rader:Z.rader,P:Z.P,wacht:x.f==='kijk'?Z.P.filter(k=>!keek(k)):[]}),...(x.f==='raad'||x.f==='einde'?{q:Z.q[0]}:{}),...(x.f==='einde'?{antw:Z.q[1],waar:Z.waar}:{})}),gast(){if(scherm==='koppel')wieDoetMee(H,lijst());if(scherm==='wacht')wacht()},net(){if(scherm==='koppel')wieDoetMee(H,lijst());if(scherm==='wacht'&&!H.up)verdeel()}});
verseKamer(H,'aap-gezien',(r,k)=>aapVraag(r,k)[0],10,VRAGEN.length);
const ruw=k=>(names[k]||'').trim()||'Speler '+(k+1),nm=k=>esc(ruw(k)),lijst=()=>[...Array(n).keys()].map(ruw);
const pub=(f,x={})=>H.set({f,R:H.K.R,n,names:lijst(),...x});
const url=()=>new URL('speler/#'+H.r+'-'+n,location.href).href;
const stand=()=>`<ul class="stand">${[...score.keys()].sort((a,b)=>score[b]-score[a]).map(k=>`<li><span>${nm(k)}</span><b>${score[k]}</b></li>`).join('')}</ul>`;
function setup(){
 scherm='';flood();pub('lobby');
 screen_(`<h1>Broodje aap</h1><p>Eén speler zegt de waarheid, de rest verzint iets. Wie liegt er?</p>${uitleg('aap',['Eén speler is de rader. De anderen kijken stiekem naar hun rol.','De rader leest de rare vraag voor. Iedereen geeft een antwoord: één echt, de rest verzonnen.','De rader ontmaskert de leugenaars één voor één. Elke juiste is 1 punt.','Wijst de rader de eerlijke speler aan, dan is alles kwijt. Stop dus op tijd.'])}
 ${step('n','Spelers',n)}${nameInputs(n,names)}${step('ronden','Keer rader per speler',ronden)}<div class="onder">${G?'<button class="alt" id="cont">Ga verder met het vorige spel</button>':''}<div class="duo"><button class="alt" id="kop">Gsm’s koppelen</button><button class="big" id="go">Start</button></div></div>`,{
 '[data-step]':(e,b)=>{readNames(names);const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(4,Math.min(10,n+d));store('aap-n',n)}else ronden=Math.max(1,Math.min(5,ronden+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '#kop':()=>{readNames(names);pub('lobby');scherm='koppel';koppel(H,url(),'Wie scant, ziet zijn geheime rol op zijn eigen gsm. Dat werkt ook zonder internetverbinding met de server, als iedereen dezelfde ronde kiest.',setup,lijst())},
 '#cont':()=>{readNames(names);n=G.score.length;ronden=G.ronden;start=H.K.R-(G.gedaan||0);score=[...G.score];nieuw()},'#go':()=>{readNames(names);score=Array(n).fill(0);start=H.K.R;nieuw()}});
}
function nieuw(){
 scherm='';keep(true);kies=null;awake();flood();Z=aapRonde(H.r,n,H.K.R);gezien('aap-gezien',Z.q[0]);i=0;weg=[];pub('kijk',{score});
 screen_(`<p>Ronde ${H.K.R+1}</p><h1>${nm(Z.rader)} is de rader</h1><p>${nm(Z.rader)} kijkt niet mee tot iedereen zijn rol kent.</p>${stand()}<button class="big push" id="go">Verdeel de rollen</button><button class="link" id="stop">Stop dit spel</button>`,{'#go':verdeel,'#stop':setup});
}
const keek=k=>{const g=H.stoel(k);return !!(g&&g.d.R===H.K.R)};
function verdeel(){L=Z.P.filter(k=>!H.up||!H.stoel(k));i=0;L.length?pass():wacht()}
function pass(){
 scherm='';const me=L[i],verder=()=>{if(++i<L.length)pass();else wacht()};
 screen_(`<h1>Geef de gsm aan ${nm(me)}</h1><button class="peek" type="button"></button><button class="link" id="eigen">${nm(me)} kijkt op een eigen gsm (ronde ${H.K.R+1})</button><button class="big" id="next" disabled>${i+1<L.length?'Volgende speler':'Klaar'}</button>`,{'#next':verder,'#eigen':verder});
 const rol=me===Z.waar;kijkKnop($('.peek'),aapRol(Z.q,!rol),rol?'waar':'',()=>{const x=$('#next');if(x)x.disabled=false});
}
function wacht(){
 const open=Z.P.filter(k=>!L.includes(k)&&!keek(k));if(!H.up||!open.length||scherm==='raad')return raad();scherm='wacht';
 screen_(`<h1>Kijk op je eigen gsm</h1><p>Wachten op ${open.map(nm).join(', ')}.</p><button class="big push" id="go">Toch beginnen</button>`,{'#go':raad});
}
function raad(){
 scherm='raad';pub('raad',{score,weg});
 screen_(`<h1 class="vraag">${esc(Z.q[0])}</h1><p>${nm(Z.rader)}, lees dit voor. Iedereen geeft een antwoord. Tik daarna op wie liegt.</p>
 <div class="wie">${Z.P.map(k=>`<button type="button" data-k="${k}" ${weg.includes(k)?'disabled':''} aria-pressed="${k===kies}">${nm(k)}${weg.includes(k)?'<small>Verzonnen</small>':''}</button>`).join('')}</div>
 <div class="onder">${weg.length?`<button class="alt" id="stop">Stop en pak ${weg.length} ${weg.length===1?'punt':'punten'}</button>`:''}<button class="big" id="ok" ${kies===null?'disabled':''}>${kies===null?'Tik op een naam':nm(kies)+' liegt!'}</button></div>`,{
 '[data-k]':(e,b)=>{kies=+b.dataset.k;raad();$(`[data-k="${kies}"]`).focus({preventScroll:true})},'#ok':()=>{const k=kies;kies=null;if(k===Z.waar)einde(true);else{weg.push(k);buzz(40);if(weg.length<Z.P.length-1)fx('goed');if(weg.length===Z.P.length-1)einde(false,true);else raad()}},'#stop':()=>einde(false)});
}
function einde(mis,alles){
 scherm='';const r=Z.rader,w8=Z.waar,over=Z.P.filter(k=>k!==w8&&!weg.includes(k)),p=mis?0:weg.length+(alles?1:0);
 score[r]+=p;over.forEach(k=>score[k]++);if(mis)score[w8]+=over.length;
 pub('einde',{score,weg,mis:!!mis,klaar:H.K.R+1-start>=n*ronden});fx(H.K.R+1-start>=n*ronden?'win':mis?'fout':'onthul');H.K.R++;H.bewaar();const klaar=H.K.R-start>=n*ronden;keep(!klaar);flood(mis?'#ff6bae':'#4fd07f');buzz(mis?[250,80,250]:80);
 const top=Math.max(...score),w=score.flatMap((s,k)=>s===top?[nm(k)]:[]);
 screen_(`<p>${esc(Z.q[0])}</p><h1>${esc(Z.q[1])}</h1><p>${nm(w8)} zei de waarheid.</p>
 <p><b>${mis?`Mis! ${nm(r)} krijgt niets. ${nm(w8)} krijgt ${over.length} ${over.length===1?'punt':'punten'}.`:`${nm(r)} krijgt ${p} ${p===1?'punt':'punten'}${alles?', met een bonus voor alle leugenaars':''}.`}</b>${over.length?' Elke leugenaar die niet betrapt werd, krijgt 1 punt.':''}</p>
 ${klaar?`<h2>${w.join(' en ')} ${w.length>1?'winnen':'wint'}!</h2>`:''}${stand()}<button class="big push" id="v">${klaar?'Nieuw spel':'Volgende rader'}</button>`,{'#v':klaar?setup:nieuw});
}
setup();
}
