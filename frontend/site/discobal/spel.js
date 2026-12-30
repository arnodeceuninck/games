{
const $=i=>document.getElementById(i), TAU=Math.PI*2;
const CAT={
 solo:['Groep of solo?',['Groep','of solo'],'Een duet of samenwerking telt als groep.'],
 pre:['Voor 2000?',['Voor','2000?'],'Schrijf ja of nee op. Het jaar 2000 zelf is nee.'],
 y4:['Jaar, 4 ernaast mag',['± 4','jaar'],'Schrijf een jaartal op, hoogstens 4 jaar ernaast.'],
 dec:['Decennium',['Decennium'],'Schrijf het decennium op, bijvoorbeeld jaren 80.'],
 y2:['Jaar, 2 ernaast mag',['± 2','jaar'],'Schrijf een jaartal op, hoogstens 2 jaar ernaast.'],
 title:['Titel',['Titel'],'Schrijf de titel van het nummer op.'],
 exact:['Exact jaar',['Exact','jaar'],'Alleen het juiste jaartal telt.'],
 name:['Artiest',['Artiest'],'Schrijf de naam van de groep of zanger op.'],
 y3:['Jaar, 3 ernaast mag',['± 3','jaar'],'Schrijf een jaartal op, hoogstens 3 jaar ernaast.']};
// clockwise from the top right, as on the board
const COL=[['Geel','#ffd23d'],['Groen','#4fd07f'],['Paars','#ab8bf5'],['Blauw','#45b4f2'],['Roze','#ff6bae']];
const A=['y4','solo','dec','y2','pre'];
let B=['name','title','dec','y3','exact'];
const BG='#1c131f',INK='#fbf3f7',DARK='#1c131f',RED='#c90f28';
let side='A',state='idle',ang=.6,win=-1,lamp=null,secs=25,sound=false,t0=0,steps=[],src='list',songs=[],played=new Set(),song=null,shown='',raf=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

try{const s=JSON.parse(localStorage.getItem('discobal')||'{}');
 if(s.side==='B')side='B';if([15,25,40].includes(s.secs))secs=s.secs;sound=!!s.sound;if(s.src==='cards')src='cards';
 if(Array.isArray(s.B)&&s.B.length===5&&s.B.every(k=>CAT[k]))B=s.B}catch(e){}
const save=()=>{try{localStorage.setItem('discobal',JSON.stringify({side,secs,sound,B,src}))}catch(e){}};
try{const p=JSON.parse(localStorage.getItem('discobal-gespeeld')||'[]');if(Array.isArray(p))played=new Set(p)}catch(e){}
const keep=()=>{try{localStorage.setItem('discobal-gespeeld',JSON.stringify([...played]))}catch(e){}};

// songs.json rows: [id, artist, title, year, 1 if group or collaboration, preview id]
// linked cards: they follow the ball, lock when the time is up and send their answer here
const Km=kamer('discobal',{gast:()=>kaarten(),net:()=>kaarten()});let eind=0,antw=null;
const pub=()=>{Km.set({f:state,w:win,side,B,b:Km.K.R,eind:state==='timer'?eind:0,ant:state==='answer'?antw:null,m:(laatsteM=alleKaarten())});for(const i of['sa','sb','open'])$(i).disabled=busy();kaarten()};
// everybody's card, for all phones; answers only once the time is up
let laatsteM=[];const alleKaarten=()=>Object.entries(Km.gasten).filter(([,g])=>g.on&&g.d&&/^[0-4]{25}$/.test(g.d.c)&&Number.isInteger(g.d.x)).slice(0,24).map(([i,g])=>[merk(i),String(g.d.naam||'Speler').slice(0,20),g.d.c,g.d.x&33554431,(state==='done'||state==='answer')&&g.d.b===Km.K.R&&typeof g.d.a==='string'?g.d.a.trim().slice(0,40):'']);
const gegeven=()=>Km.lijst().filter(g=>g.d.b===Km.K.R&&typeof g.d.a==='string'&&g.d.a.trim());
let gezienBingo=new Set();
function kaarten(){
 if(JSON.stringify(alleKaarten())!==JSON.stringify(laatsteM))return pub();minis($('kk'),laatsteM);
 const n=Km.lijst().length,l=gegeven(),toon=(state==='done'||state==='answer')&&n>0;$('ans').hidden=!toon;$('ans').textContent=`Antwoorden (${l.length} van ${n})`;
 $('kwie').textContent=Km.up?(n?'Verbonden: '+Km.lijst().map(g=>g.d.naam||'Speler').join(', '):'Nog geen kaarten verbonden.'):'Geen verbinding. De kaarten werken ook zo, maar volgen de bal dan niet.';
 $('lijst').replaceChildren(...l.map(g=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('b');a.textContent=g.d.naam||'Speler';b.textContent=g.d.a;li.append(a,b);return li}));
 for(const i in Km.gasten){const g=Km.gasten[i];if(g.d&&g.d.bingo&&g.on){if(!gezienBingo.has(i)){gezienBingo.add(i);$('bing').textContent=(g.d.naam||'Iemand')+' heeft bingo!';$('bing').hidden=false;buzz([100,60,100,60,300])}}else gezienBingo.delete(i)}
}
const player=new Audio();player.preload='auto';
const music=()=>src==='list'&&songs.length>0;
const todo=()=>songs.filter(x=>!played.has(x[0]));
const count=()=>{$('left').textContent=songs.length?`Nog ${todo().length} van ${songs.length} nummers niet gespeeld.`:'De nummers zijn niet geladen.'};
function pick(){let l=todo();if(!l.length){played.clear();keep();l=songs}
 const u=new Uint32Array(1);crypto.getRandomValues(u);song=l[u[0]%l.length];player.src='https://p.scdn.co/mp3-preview/'+song[5];player.loop=secs>28}
// keep the lock screen and notifications from giving the song away
const hide=()=>{if('mediaSession'in navigator&&self.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:'Geheim nummer',artist:'Bingo discobal'})};
const load=()=>fetch('songs.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{songs=j;count()}).catch(count);
load();
const cats=()=>side==='A'?A:B;

let ac;
const beep=(f,len,v=.15,type='triangle')=>{if(!sound)return;try{ac=ac||new AudioContext();ac.resume();
 const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,n);
 g.gain.exponentialRampToValueAtTime(.001,n+len);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+len)}catch(e){}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let lock;const awake=async()=>{gespeeld();try{lock=lock&&!lock.released?lock:await navigator.wakeLock.request('screen')}catch(e){}};

const paint=(bg,ink)=>{document.body.style.setProperty('--bg',bg);document.body.style.setProperty('--ink',ink)};
const alt=x=>{$('alt').textContent=x||'Ander nummer';$('alt').classList.toggle('off',!x)};
const say=(h,p)=>{$('t').textContent=h;$('t').classList.toggle('long',h.length>17);$('p').textContent=p};
const btn=(x,dis=false)=>{$('go').textContent=x;$('go').disabled=dis};

const cv=$('c'),g=cv.getContext('2d');let W=0,H=0;
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hash=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5;return x-Math.floor(x)};
const seg=a=>Math.floor((((a%TAU)+TAU)%TAU)/(TAU/5));   // 0 = first clockwise from the top
const P=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];

function draw(){
 if(!W)return;
 g.clearRect(0,0,W,H);g.save();g.translate(W/2,H/2);
 const R=Math.min(W-24,H-12)/2,rb=R*.44,sp=TAU/5,k=cats();
 for(let i=0;i<5;i++){
  const on=win<0||win===i;
  g.beginPath();g.moveTo(0,0);g.arc(0,0,R,i*sp-Math.PI/2,(i+1)*sp-Math.PI/2);g.closePath();
  g.fillStyle=on?COL[i][1]:'#33253a';g.fill();g.strokeStyle=DARK;g.lineWidth=5;g.stroke();
 }
 // light beam, under the labels
 g.beginPath();g.moveTo(0,0);g.arc(0,0,R,ang-.09-Math.PI/2,ang+.09-Math.PI/2);g.closePath();
 g.fillStyle='rgba(255,255,255,.5)';g.fill();
 for(let i=0;i<5;i++){
  const on=win<0||win===i;
  const [x,y]=P((i+.5)*sp,R*.755),L=CAT[k[i]][1],fs=Math.max(13,R*.098);
  g.fillStyle=on?DARK:COL[i][1];g.font='800 '+fs+'px Lexend,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  L.forEach((s,j)=>g.fillText(s,x,y+(j-(L.length-1)/2)*fs*1.12));
 }
 // foot
 g.beginPath();g.arc(0,0,rb*1.17,0,TAU);g.fillStyle='#120b14';g.fill();
 // pointer
 g.beginPath();g.moveTo(...P(ang,rb*1.36));g.lineTo(...P(ang-.17,rb*1.02));g.lineTo(...P(ang+.17,rb*1.02));g.closePath();
 g.fillStyle='#fff';g.fill();
 // mirrored ball from above
 g.beginPath();g.arc(0,0,rb,0,TAU);g.fillStyle='#4b4552';g.fill();
 const tint=lamp?rgb(lamp):[214,210,224],lo=mix(tint,[38,30,44],.72),n=8;
 for(let r=0;r<n;r++){
  const f0=r/n*Math.PI/2,f1=(r+1)/n*Math.PI/2,r0=Math.sin(f0)*rb,r1=Math.sin(f1)*rb-.8,m=Math.max(6,Math.round(Math.sin((f0+f1)/2)*34)),fm=(f0+f1)/2;
  for(let j=0;j<m;j++){
   const a0=ang+j/m*TAU,a1=ang+(j+1)/m*TAU,am=(a0+a1)/2,gap=.7/Math.max(r1,1),h=hash(r,j);
   const nx=Math.sin(fm)*Math.sin(am),ny=-Math.sin(fm)*Math.cos(am),nz=Math.cos(fm);
   const l=Math.max(0,-.45*nx-.55*ny+.7*nz),glint=Math.pow(Math.max(0,Math.sin(am*3+h*TAU)),9)*.75;
   const v=Math.min(1,l*l*.75+h*.16),c=mix(mix(lo,tint,v),[255,255,255],Math.min(1,glint+Math.pow(l,9)*.7));
   g.beginPath();g.moveTo(...P(a0+gap,r0));g.lineTo(...P(a0+gap,r1));g.lineTo(...P(a1-gap,r1));g.lineTo(...P(a1-gap,r0));g.closePath();
   g.fillStyle='rgb('+c+')';g.fill();
  }
 }
 g.restore();
}
const ro=new ResizeObserver(()=>{const b=cv.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,2.5);W=b.width;H=b.height;cv.width=W*q;cv.height=H*q;g.setTransform(q,0,0,q,0,0);draw()});
ro.observe($('stage'));document.fonts&&document.fonts.ready.then(draw);

function idle(){cancelAnimationFrame(raf);player.pause();alt();state='idle';win=-1;lamp=null;paint(BG,INK);say('Bingo discobal','Geef de bal een zwiep met je vinger.');btn('Draai');draw();pub()}

function spin(dir=1,power=.5){
 if(state==='spin'||state==='timer'||state==='load')return;
 cancelAnimationFrame(raf);awake();player.pause();alt();if(!songs.length&&src==='list')load();
 state='spin';Km.K.R++;Km.bewaar();win=-1;lamp=null;pub();paint(BG,INK);say('De bal draait','Waar stopt het licht?');btn('Draait',true);
 // every category is equally likely; stay off the lines between them
 const u=new Uint32Array(2);crypto.getRandomValues(u);
 const pick=u[0]%5,end=(pick+.1+.8*u[1]/2**32)*TAU/5;
 const from=ang,turns=calm?0:Math.round(3+power*5);
 let delta=(((end-from)*dir)%TAU+TAU)%TAU+turns*TAU;
 const dur=calm?700:3200+power*2200,s=performance.now();let last=seg(ang);
 const f=now=>{const x=Math.min(1,Math.max(0,(now-s)/dur));ang=from+dir*delta*(1-Math.pow(1-x,3));
  const q=seg(ang);if(q!==last){last=q;beep(900,.03,.06)}
  if(x<1){draw();raf=requestAnimationFrame(f)}else land(pick)};
 raf=requestAnimationFrame(f);
}
function land(i){state='result';ang%=TAU;win=i;lamp=COL[i][1];paint(COL[i][1],DARK);const c=CAT[cats()[i]];
 say(c[0],COL[i][0]+'. '+c[2]);ready();if(music())pick();buzz(60);beep(660,.25);draw();pub()}

const ready=()=>btn(music()?'Speel het nummer':'Muziek speelt: start '+secs+' seconden');
let tries=0,wait=0;
function start(){
 if(!music())return timer();
 if(!song)pick();
 state='load';alt();btn('Nummer laadt',true);tries=0;go();
}
function go(){
 clearTimeout(wait);wait=setTimeout(fail,9000);
 const p=player.play();if(p)p.catch(e=>{if(state!=='load'||e.name==='AbortError')return;if(e.name==='NotAllowedError'){clearTimeout(wait);state='result';ready()}else if(!player.error||tries===0)fail()});
}
function fail(){
 if(state!=='load')return;clearTimeout(wait);
 if(++tries>3){state='result';player.pause();$('p').textContent='Het nummer laadt niet. Kijk je internet na en probeer opnieuw.';ready();return}
 pick();go();
}
player.addEventListener('error',fail);
player.addEventListener('playing',()=>{hide();if(state!=='load')return;clearTimeout(wait);played.add(song[0]);keep();count();timer();alt('Ander nummer')});
function skip(){
 if(state==='timer'){cancelAnimationFrame(raf);player.pause();pick();state='load';lamp=COL[win][1];paint(lamp,DARK);pub();say(CAT[cats()[win]][0],'Een ander nummer komt eraan.');alt();btn('Nummer laadt',true);tries=0;draw();go()}
 else if(state==='done'||state==='answer'){player.currentTime=0;player.play().catch(()=>{})}
}
$('alt').addEventListener('click',skip);
function answer(){
 state='answer';const [,a,t,y,grp]=song,k=cats()[win],n={y4:4,y3:3,y2:2}[k],d=Math.floor(y/10)*10;
 const h={solo:grp?'Groep':'Solo',pre:y<2000?'Ja, voor 2000':'Nee, niet voor 2000',dec:'Jaren '+(d<2000?String(d).slice(2):d),title:t,name:a}[k]||String(y);
 lamp=COL[win][1];paint(lamp,DARK);
 say(h,(n?`Goed van ${y-n} tot en met ${y+n}. `:'')+`${t}, ${a} (${y})`);
 btn('Volgende beurt: draai');alt('Nog eens horen');draw();antw={h,p:`${t}, ${a} (${y})`};pub();
}
function timer(){
 state='timer';t0=Date.now();steps=[];awake();eind=Km.nu()+secs*1000;pub();
 // colour changes slow down; never faster than about 2.5 a second
 for(let t=0,i=win;t<secs;){steps.push([t,i%5]);t+=.4+1.9*Math.pow(t/secs,1.4);i++}
 shown='';btn('Stop timer');$('say').setAttribute('aria-live','off');say(String(secs),CAT[cats()[win]][0]);beep(880,.12);
 cancelAnimationFrame(raf);let cur=-1;
 const f=()=>{if(state!=='timer')return;const e=(Date.now()-t0)/1000;if(e>=secs)return done();
  const left=String(Math.ceil(secs-e));if(left!==shown){shown=left;$('t').textContent=left}
  let s=0;while(s+1<steps.length&&steps[s+1][0]<=e)s++;
  if(s!==cur){cur=s;lamp=COL[steps[s][1]][1];paint(lamp,DARK);if(s)beep(520,.05,.07);draw()}
  raf=requestAnimationFrame(f)};
 raf=requestAnimationFrame(f);
}
function done(){
 cancelAnimationFrame(raf);state='done';lamp=RED;paint(RED,'#ffffff');$('say').setAttribute('aria-live','assertive');
 say('Tijd is om',music()?'Stiften neer.':'Stiften neer en draai de kaart om.');btn(music()?'Toon het antwoord':'Volgende beurt: draai');alt(music()?'Nog eens horen':'');draw();pub();
 buzz([250,120,250,120,500]);beep(180,.9,.25,'sawtooth');
}
function next(){if(state==='done'&&music()&&song)answer();else if(state==='idle'||state==='done'||state==='answer')spin(1,.4+Math.random()*.6);else if(state==='result')start();else if(state==='timer')done()}
$('go').addEventListener('click',next);

// flick or tap the ball
let grab=null;const busy=()=>state==='spin'||state==='timer'||state==='load';
const at=e=>{const b=cv.getBoundingClientRect();return Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))};
cv.addEventListener('pointerdown',e=>{if(busy())return;try{cv.setPointerCapture(e.pointerId)}catch(x){}
 grab={a:at(e),x:e.clientX,y:e.clientY,far:0,h:[[performance.now(),0]],sum:0,start:ang}});
cv.addEventListener('pointermove',e=>{if(!grab)return;const a=at(e);let d=a-grab.a;d-=Math.round(d/TAU)*TAU;grab.a=a;grab.sum+=d;
 grab.far=Math.max(grab.far,Math.hypot(e.clientX-grab.x,e.clientY-grab.y));
 const n=performance.now();grab.h.push([n,grab.sum]);while(grab.h.length>2&&n-grab.h[0][0]>120)grab.h.shift();
 if(grab.far>10){ang=grab.start+grab.sum;draw()}});
cv.addEventListener('pointerup',()=>{if(!grab)return;const q=grab,n=performance.now();grab=null;
 if(q.far<=10){ang=q.start;next();return}
 const v=(q.sum-q.h[0][1])/Math.max(16,n-q.h[0][0])*1000;
 if(Math.abs(v)>1.2)spin(Math.sign(v),Math.min(1,Math.abs(v)/14));else{if(state==='result')ang=q.start;draw()}});
cv.addEventListener('pointercancel',()=>{if(grab){ang=grab.start;grab=null;draw()}});

const setSide=s=>{side=s;$('sa').setAttribute('aria-pressed',s==='A');$('sb').setAttribute('aria-pressed',s==='B');save()};
for(const [id,s] of [['sa','A'],['sb','B']])$(id).addEventListener('click',()=>{if(busy()||side===s)return;setSide(s);idle()});
$('map').innerHTML=COL.map((c,i)=>`<label><span><i class="dot" style="background:${c[1]}"></i>${c[0]}</span><select id="m${i}">${['title','exact','name','dec','y3'].map(k=>`<option value="${k}">${CAT[k][0]}</option>`).join('')}</select></label>`).join('');
const sync=()=>B.forEach((k,i)=>$('m'+i).value=k);
B.forEach((_,i)=>$('m'+i).addEventListener('change',e=>{const j=B.indexOf(e.target.value),old=B[i];if(j>=0)B[j]=old;B[i]=e.target.value;sync();save();if(side==='B'&&!busy())idle()}));
const WIPE='Alle nummers weer laten meedoen';let sure=false;
$('wipe').addEventListener('click',()=>{sure=!sure;if(sure){$('wipe').textContent='Zeker? Tik nog eens om te wissen';return}played.clear();keep();count();$('wipe').textContent='Gewist'});
$('src').value=src;$('src').addEventListener('change',e=>{src=e.target.value;save();idle()});
$('secs').value=secs;$('snd').checked=sound;sync();
$('secs').addEventListener('change',e=>{secs=+e.target.value;save();player.loop=secs>28;if(state==='result')ready()});
$('snd').addEventListener('change',e=>{sound=e.target.checked;save();beep(660,.2)});
$('open').addEventListener('click',()=>{if(!busy()){count();sure=false;$('wipe').textContent=WIPE;$('d').showModal()}});
// the link carries the side and the colours of side B, so every card matches this ball
$('cards').addEventListener('click',()=>{Km.open();kaarten();const u=new URL('kaart/#'+(side==='B'?'B-'+B.join('-'):'A')+'-'+Km.r,location.href).href;
 $('klink').href=u;$('share').textContent='Deel de link';
 try{const q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true})}catch(e){$('qr').textContent=''}
 $('k').showModal()});
$('share').addEventListener('click',async()=>{const u=$('klink').href;try{if(navigator.share)await navigator.share({title:'Bingokaart',url:u});else{await navigator.clipboard.writeText(u);$('share').textContent='Link gekopieerd'}}catch(e){if(e.name!=='AbortError')$('share').textContent='Delen lukt niet, scan de code'}});
$('ans').addEventListener('click',()=>$('al').showModal());$('aclose').addEventListener('click',()=>$('al').close());$('bing').addEventListener('click',()=>$('bing').hidden=true);
$('knc').addEventListener('click',e=>{const b=e.currentTarget;if(b.dataset.zeker)return Km.vernieuw();b.dataset.zeker=1;b.textContent='Zeker? Iedereen moet dan opnieuw scannen'});
$('kclose').addEventListener('click',()=>$('k').close());
$('close').addEventListener('click',()=>$('d').close());
setSide(side);idle();
}
