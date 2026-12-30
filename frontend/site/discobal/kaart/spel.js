{
const $=i=>document.getElementById(i);
const COL=[['Geel','#ffd23d'],['Groen','#4fd07f'],['Paars','#ab8bf5'],['Blauw','#45b4f2'],['Roze','#ff6bae']];
const LAB={y4:['± 4','jaar'],solo:['Groep','of solo'],dec:['Decen-','nium'],y2:['± 2','jaar'],pre:['Voor','2000?'],title:['Titel'],exact:['Exact','jaar'],name:['Artiest'],y3:['± 3','jaar']};
const A=['y4','solo','dec','y2','pre'],BK=['title','exact','name','dec','y3'];
let s={side:'A',B:['name','title','dec','y3','exact'],card:null,x:[],a:''};
const okB=b=>Array.isArray(b)&&b.length===5&&BK.every(k=>b.includes(k));
const ints=(v,n)=>Array.isArray(v)&&v.every(i=>Number.isInteger(i)&&i>=0&&i<n);
try{const o=JSON.parse(localStorage.getItem('discobal-kaart')||'{}');
 if(o.side==='B')s.side='B';if(okB(o.B))s.B=o.B;
 if(ints(o.card,5)&&o.card.length===25){s.card=o.card;if(ints(o.x,25))s.x=o.x}
 if(typeof o.a==='string')s.a=o.a}catch(e){}
// the QR code on the disco ball page passes the side and its colours, such as #B-name-title-dec-y3-exact
// and a room code at the end
let room='';try{const o=JSON.parse(localStorage.getItem('discobal-kaart')||'{}');if(/^[A-Z]{8}$/.test(o.r)&&Date.now()-o.rt<12*36e5){room=o.r;s.r=o.r;s.rt=o.rt}if(Number.isInteger(o.b))s.b=o.b}catch(e){}
{const h=location.hash.slice(1).split('-');if(h[0]==='A'||h[0]==='B'){s.side=h[0];if(okB(h.slice(1,6)))s.B=h.slice(1,6);const r=h[h.length-1];if(/^[A-Z]{8}$/.test(r)){room=s.r=r;s.rt=Date.now()}history.replaceState(null,'',location.pathname)}}
const save=()=>{try{localStorage.setItem('discobal-kaart',JSON.stringify(s))}catch(e){}};
const mix=l=>{l=[...l];const u=new Uint32Array(l.length);crypto.getRandomValues(u);for(let i=l.length-1;i>0;i--){const j=u[i]%(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
// every row and every column holds each colour once
const fresh=()=>{const r=mix([0,1,2,3,4]),c=mix([0,1,2,3,4]),k=mix([0,1,2,3,4]),m=crypto.getRandomValues(new Uint8Array(1))[0]%4+1;
 s.card=r.flatMap(i=>c.map(j=>k[(i*m+j)%5]));s.x=[]};
if(!s.card)fresh();
const N=[0,1,2,3,4],LINES=[...N.map(r=>N.map(c=>r*5+c)),...N.map(c=>N.map(r=>r*5+c)),N.map(i=>i*6),N.map(i=>4+i*4)];
$('grid').innerHTML=s.card.map((_,i)=>`<button type="button" data-i="${i}"></button>`).join('');
let bingo=false,J=null,klok=0,st=0;
function show(){
 const cats=s.side==='A'?A:s.B,won=LINES.filter(l=>l.every(i=>s.x.includes(i))),hit=new Set(won.flat());
 [...$('grid').children].forEach((b,i)=>{const c=s.card[i],on=s.x.includes(i),l=LAB[cats[c]];
  b.style.setProperty('--c',COL[c][1]);b.setAttribute('aria-pressed',on);b.classList.toggle('line',hit.has(i));
  b.setAttribute('aria-label',`${COL[c][0]}, ${l.join(' ').replace('- ','')}, rij ${Math.floor(i/5)+1}, kolom ${i%5+1}`);
  b.innerHTML='<span>'+l.join('<br>')+'</span>'});
 $('msg').classList.toggle('win',won.length>0);
 $('msg').textContent=won.length?'Bingo! Roep het luid.':'Juist? Kruis één vakje aan in de kleur van de bal.';
 $('sa').setAttribute('aria-pressed',s.side==='A');$('sb').setAttribute('aria-pressed',s.side==='B');
 if(bingo!==(won.length>0)){bingo=won.length>0;stuur()}
}
$('grid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;
 s.x=s.x.includes(i)?s.x.filter(k=>k!==i):[...s.x,i];try{navigator.vibrate&&navigator.vibrate(LINES.some(l=>l.every(k=>s.x.includes(k)))?[120,80,240]:25)}catch(x){}
 save();show();stuur()});
$('a').value=s.a;
$('a').addEventListener('input',()=>{s.a=$('a').value;save();clearTimeout(st);st=setTimeout(stuur,500)});
$('a').addEventListener('keydown',e=>{if(e.key==='Enter')$('a').blur()});
$('clear').addEventListener('click',()=>{if($('a').readOnly)return;s.a=$('a').value='';save();$('a').focus()});
for(const k of ['A','B'])$('s'+k.toLowerCase()).addEventListener('click',()=>{s.side=k;save();show()});
let sure=0;const calm=()=>{clearTimeout(sure);sure=0;$('new').textContent='Nieuwe kaart'};
$('new').addEventListener('click',()=>{if(!sure&&s.x.length){$('new').textContent='Zeker? Tik nog eens';sure=setTimeout(calm,4000);return}
 calm();fresh();s.a=$('a').value='';save();show();stuur()});
// optional: follow the ball. Without the server the card works on its own.
const VOL={solo:'Groep of solo?',pre:'Voor 2000?',y4:'Jaar, 4 ernaast mag',dec:'Decennium',y2:'Jaar, 2 ernaast mag',title:'Titel',exact:'Exact jaar',name:'Artiest',y3:'Jaar, 3 ernaast mag'};
let naam='';try{naam=String(JSON.parse(localStorage.getItem('spel-mijnnaam')||'""'))}catch(e){}
function stuur(){if(J&&naam.trim())J.send({naam:naam.trim().slice(0,20),a:s.a,b:s.b,bingo,c:s.card.join(''),x:s.x.reduce((m,i)=>m|1<<i,0)})}
function volg(){
 document.body.classList.toggle('om',J.up&&!!J.s&&(J.s.f==='done'||J.s.f==='answer'));   // the own answer is in the list then
 clearInterval(klok);antwoorden($('antw'),J.up&&J.s&&(J.s.f==='done'||J.s.f==='answer')?J.s.m:[],J.merk);minis($('rest'),J.up&&J.s&&J.s.m,J.merk);$('net2').textContent=J.up?'Verbonden':'Niet verbonden';const h=J.s,L=$('live');
 if(!J.up||!h){L.hidden=true;$('a').readOnly=false;return}
 if(h.side!==s.side||okB(h.B)&&h.B.join()!==s.B.join()){s.side=h.side==='B'?'B':'A';if(okB(h.B))s.B=h.B;save();show()}
 if(h.b!==s.b){const eerst=s.b===undefined;s.b=h.b;if(!eerst)s.a=$('a').value='';save()}
 const dicht=h.f==='done'||h.f==='answer';if(dicht&&!$('a').readOnly){clearTimeout(st);stuur()}$('a').readOnly=dicht;
 const kl=COL[h.w];L.hidden=false;L.classList.toggle('leeg',!kl);L.style.setProperty('--k',kl?kl[1]:'#33253a');
 const vraag=kl?VOL[(s.side==='A'?A:s.B)[h.w]]:'',zet=(t,p)=>{$('lt').textContent=t;$('lp').textContent=p};
 if(!kl)zet(h.f==='spin'?'De bal draait':'Wacht op de bal','');
 else if(h.f==='timer'){zet('',kl[0]+'. Schrijf je antwoord.');const t=document.createElement('span');t.style.cssText='display:inline-block;min-width:1.5em';$('lt').append(t,' ',vraag);const f=()=>cijfers(t,Math.max(0,Math.ceil((h.eind-J.nu())/1000)));f();klok=setInterval(f,200)}
 else if(h.f==='done')zet('Tijd is om',vraag);
 else if(h.f==='answer'&&h.ant)zet(h.ant.h,h.ant.p+'. Juist? Kruis een vakje in '+kl[0].toLowerCase()+' aan.');
 else zet(vraag,kl[0]+'. Straks speelt het nummer.');
}
if(room){J=meedoen(room,{stand:volg,net:volg});$('wie').hidden=false;$('naam').value=naam;$('net2').textContent='Niet verbonden';$('naam').addEventListener('input',()=>{naam=$('naam').value;try{localStorage.setItem('spel-mijnnaam',JSON.stringify(naam))}catch(e){}clearTimeout(st);st=setTimeout(stuur,500)});stuur()
 // a linked card has a name, so that everybody knows whose it is. The leading phone may have asked it already
 const v=load('volg',null);if(v&&v.als){naam=String(v.als);$('naam').value=naam;stuur()}
 if(!naam.trim()){document.body.classList.add('poort');$('poort').hidden=false;const f=$('pn'),t=()=>$('pk').disabled=!f.value.trim();t();f.addEventListener('input',t);if(self===top)f.focus();
  $('poort').addEventListener('submit',e=>{e.preventDefault();if(!f.value.trim())return;naam=$('naam').value=f.value.trim();store('mijnnaam',naam);$('poort').hidden=true;document.body.classList.remove('poort');stuur()})}
}
// inside the remote of the big screen: the ball and the side are already shown around it
if(self!==top){document.body.classList.add('in');$('a').placeholder='Jouw antwoord';$('a').setAttribute('aria-label','Jouw antwoord')}
save();show();
}
