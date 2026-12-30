{
// The big screen only shows. It gets nothing that a player may not see yet, and takes no decisions.
const GEEN=new URL('../',location.href),UUR=36e5;let oudWie=null,r='',J=null,S=null,cur='',geluid=false,laatsteX=0,scene='',oudAan=[],klok=0,raf=0;
const NAAM={'':'Spelletjes aan tafel',tijdlijn:'Tijdlijn',zing:'Zing het','kort-van-stof':'Kort van stof',codewoord:'Codewoord',aap:'Broodje aap',meelopers:'Meelopers',handjeklap:'Handjeklap',discobal:'Bingo'};
const ZIN={tijdlijn:'Luister naar het nummer en leg het op de juiste plek in je tijdlijn.',zing:'Zing als eerste een liedje met het woord erin.','kort-van-stof':'Laat je team woorden raden. Je mag alleen woorden van één lettergreep gebruiken.',codewoord:'Vind alle woorden van je team met hints van één woord.',aap:'Eén speler zegt de waarheid. De rest verzint iets.',meelopers:'Schrijf hetzelfde antwoord als de meerderheid.',handjeklap:'Roep je actie en speel als eerste je stapel weg.'};
const T2=[['Roze','#ff6bae'],['Blauw','#45b4f2']],arr=x=>Array.isArray(x)?x:[],nm=k=>esc(arr(S.names)[k]||'Speler '+(+k+1)),kleur=k=>(KLEUR[k%6]||KLEUR[0])[1];
const veilig=u=>{try{const x=new URL(u);return x.origin===location.origin?x.href:null}catch(e){return null}};
// ---- waiting for a phone
function wachten(){
 r=letters(8);store('tv-r',{r,t:Date.now()});begin()}
function begin(){
 if(J){location.replace('./');return}
 J=meedoen(r,{max:2500,stand:s=>{if(s&&s.f==='wacht'){stil();cur='';if(S)return;s={spel:'',f:'kies'}}S=s&&typeof s==='object'?s:null;teken()}   // 'wacht': the phone is opening another page
 ,net:up=>{up_=up;lijn();if(up)meld()}});teken();
}
let up_=false;const lijn=()=>{$('#lijn').textContent=!S?'':up_?'Bediend met een gsm of laptop':'Even geen verbinding'};
const cast=/CrKey/.test(navigator.userAgent);let reden='';const meld=(x={})=>{if(J)J.send({tv:1,geluid,cast,w:reden,...x})};
const qrs=(id,u)=>{const e=$(id);if(e&&u&&e.dataset.u!==u){e.dataset.u=u;qr(e,u)}};
// ---- one scene per game and moment; the same scene updates in place
function toon(naam,html,vloed){
 const m=$('main'),nieuw=naam!==scene;$('#bal').hidden=true;m.hidden=false;if(nieuw){clearInterval(klok);cancelAnimationFrame(raf);balKey=''}scene=naam;
 flood(vloed||null);document.body.classList.toggle('vloed',!!vloed);
 if(m.dataset.h!==html){m.dataset.h=html;m.innerHTML=html}m.classList.remove('nieuw');if(nieuw){void m.offsetWidth;m.classList.add('nieuw')}pas()
}
// a full scene (many players, a long question) shrinks until it fits
const pas=(m=$('#bal').hidden?$('main'):$('#balt'))=>{let z=1;const zet=()=>{m.style.zoom=z;m.style.setProperty('--z',z)};zet();for(let i=0;i<8&&(m.scrollHeight>m.clientHeight+2||m.scrollWidth>m.clientWidth+2)&&z>.35;i++){z*=Math.max(.6,Math.min(.95,m.clientHeight/m.scrollHeight+.01));zet()}};
addEventListener('resize',()=>pas());document.fonts&&document.fonts.ready.then(()=>pas());
const spelers=()=>{const a=arr(S.aan),er=arr(S.wie).filter(x=>x&&x[1]).map(x=>x[0]);return `<ul class="spelers">${arr(S.names).map((x,k)=>`<li class="${a.includes(k)||er.includes(x)?'aan':''}" style="--k:${kleur(k)}">${nm(k)}</li>`).join('')}</ul>`};
// who is connected, also before a game is chosen: [name, 1 if online]
const wie=()=>`<ul class="spelers">${arr(S.wie).filter(Array.isArray).map(([n,on],k)=>`<li class="${on?'aan':''}" style="--k:${kleur(k)}">${esc(n)}</li>`).join('')}</ul>`;
const lobby=(lijst='')=>{const j=veilig(S.lob)||veilig(S.j);if(!lijst.includes('spelers')&&arr(S.wie).length)lijst+=wie();toon(S.spel+'lobby',`<div class="lobby"><div><h1>${NAAM[S.spel]}</h1><p>${ZIN[S.spel]||''}</p>${lijst}</div>${j?'<div class="scan"><div class="qr" id="q"></div>Scan en doe mee</div>':''}</div>`);qrs('#q',j)};
const punten=(l,vol)=>`<ul class="punt">${(vol||[...l.keys()]).map(k=>`<li style="--k:${kleur(k)}"><span>${nm(k)}</span><b>${+l[k]||0}</b></li>`).join('')}</ul>`,opPunt=l=>[...l.keys()].sort((a,b)=>l[b]-l[a]);
const golf='<span class="golf" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
const SPEL={
 tijdlijn(){
  if(S.f==='lobby')return lobby(spelers());if(!songs.length||!arr(S.lines).length||!S.lines.every(l=>arr(l).every(x=>by[x])))return;
  const k=S.t,l=S.lines[k],kaart=(x,c='')=>`<div class="tk ${c}"><b>${by[x][3]}</b><span>${esc(by[x][2])}</span><span>${esc(by[x][1])}</span></div>`;
  const plek=`<div class="tk plek">${nm(k)} koos hier</div>`,rij=`<div class="rij2 ${l.length>9?'veel':''}" style="--k:${kleur(k)}">${l.map((x,i)=>(S.placed===i?plek:'')+kaart(x)).join('')}${S.placed===l.length?plek:''}</div>`;
  const allen=(nu,zonder)=>`<div class="allen">${S.lines.map((x,i)=>i===zonder?'':`<div class="nadruk" style="--k:${kleur(i)}"><span>${nm(i)}</span><span class="jaren">${x.map(y=>`<i class="${y===nu?'nu':''}">${by[y][3]}</i>`).join('')}</span></div>`).join('')}</div>`;
  if(S.f==='antw'&&S.u&&by[S.u.id]){const u=S.u,s=by[u.id],w=u.w>=0;toon('tl-antw'+S.p,`<div class="onthul"><div class="groot knalt">${s[3]}</div><div><h1 class="mid">${esc(s[2])}</h1><p>${esc(s[1])}</p></div></div><h2>${u.won?nm(u.w)+' wint!':u.ok?`Juist! ${nm(u.k)} houdt het nummer.`:w?`${nm(u.w)} had gelijk en krijgt het nummer.`:u.c?'Allebei fout.':`Fout. ${nm(u.k)} krijgt het nummer niet.`}</h2>${allen(u.id)}`,w?kleur(u.w):null);return}
  const kop=S.f==='beurt'?`${nm(k)} is aan de beurt`:S.f==='kies'?`${nm(k)}, waar hoort dit?${golf}`:S.f==='mis'&&S.c?`${nm(S.c.k)} roept “Mis!”`:S.f==='twijfel'?`${nm(k)} zegt: ${label(l,S.placed).toLowerCase()}`:'';
  toon('tl'+S.f+S.p,`<h1 class="mid">${kop}</h1>${S.f==='twijfel'?`<p>${arr(S.akk).length?'Akkoord: '+arr(S.akk).map(nm).join(', '):'Akkoord, of roept iemand “Mis!”?'}</p>`:''}${rij}${allen(null,k)}`)},
 zing(){
  const sc=arr(S.score);if(S.f==='lobby')return lobby(spelers());
  if(S.f==='tel'){if(scene!=='z-tel'+S.T){toon('z-tel'+S.T,`<div class="groot" id="n">3</div>${sc.length?`<div class="metqr">${punten(sc)}</div>`:''}`);let c=3;klok=setInterval(()=>{if(--c>0&&$('#n'))$('#n').textContent=c;else clearInterval(klok)},700)}return}
  if(S.f==='win')return toon('z-win',`<h1>${nm(S.k)} wint!</h1><div class="metqr">${punten(sc,opPunt(sc))}</div>`,kleur(S.k));
  const zing=S.f==='zing',uit=arr(S.uit);toon('z'+S.T+S.f,`${zing?`<h1>${nm(S.k)} zingt!${golf}</h1>`:''}<div class="woordtv"><div class="groot">${esc(S.word||'')}</div></div>${zing?'<p>Zit het woord in het liedje? De anderen beslissen.</p>':''}<div class="metqr"><ul class="punt">${sc.map((p,k)=>`<li class="${uit.includes(k)?'af':''}" style="--k:${kleur(k)}"><span>${nm(k)}</span><b>${+p||0}</b></li>`).join('')}</ul></div>`,zing?kleur(S.k):null)},
 'kort-van-stof'(){
  if(S.f==='lobby')return lobby();const sc=arr(S.score),t=T2[S.turn%2],o=T2[1-S.turn%2],duo=`<div class="duo2">${T2.map((x,k)=>`<div style="--k:${x[1]}">Team ${x[0].toLowerCase()}<b>${+sc[k]||0}</b></div>`).join('')}</div>`;
  if(S.f==='einde')return toon('k-einde',`<h1>${S.w<0?'Gelijkspel!':'Team '+(T2[S.w]||T2[0])[0].toLowerCase()+' wint!'}</h1>${duo}`);
  if(S.f==='speel'){toon('k-speel'+S.turn,`<div class="klok" id="kl"></div><h2 style="text-align:center">Team ${t[0].toLowerCase()} raadt: ${+S.som||0} ${S.som===1?'punt':'punten'}${S.mis?`, ${+S.mis} voor ${o[0].toLowerCase()}`:''}</h2>`,t[1]);const e=S.eind,f=()=>{const x=Math.max(0,Math.ceil((e-J.nu())/1000)),k=$('#kl');if(k){cijfers(k,x);k.classList.toggle('bijna',x<=5&&x>0)}};clearInterval(klok);f();klok=setInterval(f,200);return}
  if(S.f==='om')return toon('k-om',`<h1>Tijd is om!</h1><p>Team ${t[0].toLowerCase()} haalt ${+S.som||0} ${S.som===1?'punt':'punten'}.</p>${duo}`);
  toon('k-beurt'+S.turn,`<p>Beurt ${(S.turn>>1)+1} van ${+S.rounds}</p><h1>Team ${t[0].toLowerCase()} is aan de beurt</h1><p>Wie uitlegt, neemt de gsm. Iemand van team ${o[0].toLowerCase()} kijkt mee.</p>${duo}`)},
 codewoord(){
  if(S.f==='lobby')return lobby(`<p>${S.n?`${+S.n} ${S.n===1?'gsm':'gsm’s'} verbonden. `:''}De spionnenbazen scannen de geheime code op de gsm van de leider.</p>`);
  const w=arr(S.woorden),kl=arr(S.kl).map(c=>/^(roze|blauw|niets|bom)?( rest)?$/.test(c)?c:''),oud=scene==='cw'+w[0]+w[1]?window._kl||[]:kl,t=S.w>=0?S.w:S.t;
  toon('cw'+w[0]+w[1],`<div class="boven"><h1 class="mid">${S.bom?'De bom! ':''}Team ${T2[t][0].toLowerCase()} ${S.w>=0?'wint!':'is aan zet'}</h1><ul class="punt">${T2.map((x,k)=>`<li class="${k===t?'':'af'}" style="--k:${x[1]}"><span>${x[0]} nog</span><b>${+arr(S.nog)[k]||0}</b></li>`).join('')}</ul></div><div class="bord">${w.map((x,i)=>`<div class="${kl[i]} ${kl[i]&&!oud[i]&&S.w<0?'om':''} ${String(x).length>8?'lang':''}">${esc(x)}</div>`).join('')}</div>`,S.w>=0?T2[S.w][1]:null);window._kl=kl},
 aap(){
  if(S.f==='lobby')return lobby(spelers());const P=arr(S.P),weg=arr(S.weg),sc=arr(S.score);
  if(S.f==='kijk')return toon('a-kijk'+S.R,`<p>Ronde ${+S.R+1}</p><h1>${nm(S.rader)} is de rader</h1><p>De anderen kijken stiekem naar hun rol.</p><div class="tegels metqr">${P.map(k=>`<div class="tegel ${arr(S.wacht).includes(k)?'wacht':''}">${nm(k)}<small>${arr(S.wacht).includes(k)?'Kijkt nog':'Klaar'}</small></div>`).join('')}</div>`);
  if(S.f==='raad')return toon('a-raad'+S.R,`<h1 class="mid">${esc(S.q||'')}</h1><p>${nm(S.rader)} zoekt wie liegt.</p><div class="tegels metqr">${P.map(k=>`<div class="tegel ${weg.includes(k)?'weg':''}">${nm(k)}${weg.includes(k)?'<small>Verzonnen</small>':''}</div>`).join('')}</div>`);
  toon('a-einde'+S.R,`<p>${esc(S.q||'')}</p><h1 class="knalt">${esc(S.antw||'')}</h1><h2>${nm(S.waar)} zei de waarheid.${S.mis?` ${nm(S.rader)} krijgt niets.`:''}</h2><div class="metqr">${punten(sc,opPunt(sc))}</div>`,S.mis?'#ff6bae':'#4fd07f')},
 meelopers(){
  if(S.f==='lobby')return lobby(spelers());const n=arr(S.names).length,sc=arr(S.score),kl=arr(S.klaar);
  if(S.f==='vraag')return toon('m-vraag'+S.R,`<p>Vraag ${+S.R+1}</p><h1>${esc(S.vraag||'')}</h1><p>Schrijf je antwoord en toon het nog niet.</p><ul class="spelers metqr">${[...Array(n).keys()].map(k=>`<li class="${kl.includes(k)?'aan':''}">${nm(k)}</li>`).join('')}</ul>`);
  if(S.f==='toon'){const A=arr(S.A).map((a,k)=>[k,String(a||'')]).filter(x=>x[1]).sort((x,y)=>x[1].toLowerCase().localeCompare(y[1].toLowerCase()));return toon('m-toon'+S.R,`<h1 class="mid">${esc(S.vraag||'')}</h1>${A.length?`<div class="tegels metqr">${A.map(([k,a])=>`<div class="tegel">${esc(a)}<small>${nm(k)}</small></div>`).join('')}</div>`:'<p>Toon nu allemaal je antwoord.</p>'}`)}
  const w=S.win!==null&&S.win!==undefined;toon('m-stand'+S.R,`<h1>${w?nm(S.win)+' wint!':'Tussenstand'}</h1><div class="metqr"><ul class="punt">${opPunt(sc).map(k=>`<li style="--k:${arr(S.mee).includes(k)?'#4fd07f':'#fbf3f7'}"><span>${nm(k)}${S.schaap===k?', zwart schaap':''}</span><b>${+sc[k]||0}</b></li>`).join('')}</ul></div>`,w?'#4fd07f':null)},
 handjeklap(){
  if(S.f==='lobby')return lobby(`<ul class="spelers">${arr(S.spelers).map((x,k)=>`<li class="aan" style="--k:${kleur(k)}">${esc(x)}</li>`).join('')}</ul>`);
  const u=arr(S.uit),n=arr(S.spelers).length,klaar=u.length>=n;toon('h'+S.b,`<div class="klok" id="kl" style="font-size:${u.length?13:22}rem"></div>${u.length?`<ul class="punt metqr">${u.map((x,i)=>`<li style="--k:${i?'#fbf3f7':'#ffd23d'}"><span>${i+1}. ${esc(x.naam)}</span><b>${(+x.s||0).toFixed(1).replace('.',',')}</b></li>`).join('')}</ul>`:'<h2 style="text-align:center">Zoek iemand met dezelfde actie!</h2>'}`);
  const st=S.start,f=()=>{const e=$('#kl');if(!e)return;const x=(J.nu()-st)/1000;cijfers(e,x<0?Math.ceil(-x):klaar?'Klaar!':Math.floor(x))};clearInterval(klok);f();klok=setInterval(f,100)},
 discobal(){bingo()}
};
// ---- bingo: the ball turns here at the same time as on the phone
const c=$('#c'),g=c.getContext('2d');let W=0,H=0,ang=.6,lamp=null,bw=-1,balKey='';const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const verf=()=>{if(S&&S.spel==='discobal')tekenBal(g,W,H,{ang,win:bw,lamp,lab:arr(S.lab).length===5?S.lab.map(l=>arr(l).map(String)):[[],[],[],[],[]]})};
new ResizeObserver(()=>{const b=c.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,1.5);W=b.width;H=b.height;c.width=W*q;c.height=H*q;g.setTransform(q,0,0,q,0,0);verf()}).observe(c);
const tekst=(h,p)=>{const e=$('#balt'),tel=/^\d{1,2}$/.test(h),x=`<h1 class="${tel?'tik':''}">${tel?'':esc(h)}</h1>${p?`<p>${esc(p)}</p>`:''}<div id="an"></div><div id="mk"></div>`;if(e.dataset.h!==x){e.dataset.h=x;e.innerHTML=x}if(tel)cijfers(e.firstElementChild,h);const om=S.f==='done'||S.f==='answer';antwoorden($('#an'),om?S.kaarten:[]);minis($('#mk'),om||['spin','timer'].includes(S.f)?[]:S.m2);const k=x+JSON.stringify(om?S.kaarten:S.m2)+S.f;if(k!==pasK){pasK=k;pas()}};let pasK='';
const plons=n=>{if(geluid&&!S.stil)klank(n)};
function bingo(){
 $('main').hidden=true;$('#bal').hidden=false;const w=Number.isInteger(S.w)&&S.w>=0&&S.w<5?S.w:-1,cat=arr(S.cat).map(String),key=[S.f,S.b,w].join(),nieuw=key!==balKey;scene='bal';
 const kl=x=>{lamp=x;const licht=x&&S.f!=='spin';flood(licht?x:null);document.body.classList.toggle('vloed',!!licht)};
 if(nieuw){balKey=key;clearInterval(klok);cancelAnimationFrame(raf)}
 if(S.f==='spin'){bw=-1;kl(null);tekst('De bal draait','Waar stopt het licht?');const d=S.draai;if(nieuw&&d){let q=-1;const f=()=>{const x=Math.min(1,Math.max(0,(J.nu()-d.s)/d.dur));ang=d.van+d.d*(1-(1-x)**3);const z=Math.floor((((ang%6.28319)+6.28319)%6.28319)/1.256637);if(z!==q){q=z;plons('tik')}verf();if(x<1)raf=requestAnimationFrame(f)};f()}return}
 bw=w;
 if(S.f==='timer'&&w>=0){const st=balStappen(w,S.secs);if(nieuw){plons('start');let s0=-1;const f=()=>{const e=S.secs-(S.eind-J.nu())/1000,l=Math.max(0,Math.ceil(S.secs-e));tekst(String(l),cat[0]);let s=0;while(s+1<st.length&&st[s+1][0]<=e)s++;if(s!==s0){s0=s;kl(BALKLEUR[st[s][1]][1]);verf();if(l<=5&&l)plons('tik')}};f();klok=setInterval(f,100)}return}
 if(S.f==='done'){lamp='#c90f28';flood('#c90f28');document.body.classList.remove('vloed');document.body.classList.remove('flood');document.body.style.background='#c90f28';tekst('Tijd is om','Stiften neer.');if(nieuw)plons('om')}
 else if(w<0){kl(null);S.b?tekst('Klaar voor de volgende?','Draai de bal op de gsm.'):tekst('Bingo','Scan de code voor een kaart op je eigen gsm.')}
 else{kl(BALKLEUR[w][1]);if(S.f==='answer'&&S.ant){tekst(S.ant.h,(S.ant.g||'')+S.ant.p);if(nieuw)plons('onthul')}else{tekst(cat[0]||'',BALKLEUR[w][0]+'. '+(cat[1]||''));if(nieuw&&S.f==='result')plons('land')}}
 verf();
}
// ---- drawing
function teken(){
 document.body.style.background='';
 lijn();if(!S||S.f==='weg'){
  if(S){store('tv-r',null);if(cast){try{window.cast.framework.CastReceiverContext.getInstance().stop()}catch(e){}setTimeout(()=>location.replace('./'),3000);return}location.replace('./');return}
  $('#naam').textContent=NAAM[''];$('#mee').hidden=true;document.body.classList.remove('mee');knoppen();if(scene!=='start'){toon('start',`<div class="lobby"><div><h1>Speel op dit scherm</h1><p>Scan de code met je gsm. Die gsm wordt de afstandsbediening. De anderen doen straks mee met hun eigen gsm.</p></div><div class="scan"><div class="qr" id="q"></div>Scan om te beginnen</div></div>`);qrs('#q',new URL('scherm/#'+r,GEEN).href)}return}
 $('#naam').textContent=NAAM[S.spel]||'';S.m2=S.spel==='discobal'?kaarten2():[];muziek();
 const er=arr(S.wie).filter(x=>x&&x[1]).map(x=>x[0]);if(oudWie&&er.some(x=>!oudWie.includes(x))&&geluid&&S.f!=='lobby')klank('plop');oudWie=er;const aan=arr(S.aan);if(S.f==='lobby'&&aan.some(k=>!oudAan.includes(k))&&geluid)klank('plop');oudAan=aan;
 const j=veilig(S.lob)||veilig(S.j),klein=j&&S.f!=='lobby'&&S.f!=='kies'&&S.spel!=='codewoord';$('#mee').hidden=!klein;document.body.classList.toggle('mee',!!klein);if(klein)qrs('#mq',j);
 if(S.spel&&Object.prototype.hasOwnProperty.call(SPEL,S.spel))SPEL[S.spel]();else{const n=arr(S.wie).length,l=veilig(S.lob);toon('kies',`<div class="lobby"><div><h1>${n?'Wie doet er mee?':'Verbonden'}</h1><p>Scan de code en geef je naam in. Is iedereen er? Dan kiest ${S.leid?esc(S.leid):'de afstandsbediening'} een spel.</p>${wie()}</div>${l?'<div class="scan"><div class="qr" id="q"></div>Scan en doe mee</div>':''}</div>`);qrs('#q',l)}
 effect();knoppen();
}
// the four fullest cards; everybody sees all cards on their own phone
const vol=k=>[...(+k[3]).toString(2)].filter(x=>x==='1').length,kaarten2=()=>arr(S.kaarten).filter(Array.isArray).sort((x,y)=>vol(y)-vol(x)).slice(0,4);
function effect(){
 const x=S.x;if(!Array.isArray(x)||x[0]===laatsteX)return;const eerst=!laatsteX;laatsteX=x[0];if(eerst&&J.nu()-x[0]>4000)return;
 if(geluid&&!x[2])klank(String(x[1]));if(x[1]==='win')feest();
 if((x[1]==='fout'||x[1]==='bom'||x[1]==='mis')&&!calm){const m=$('main');m.classList.remove('schud');void m.offsetWidth;m.classList.add('schud')}
}
// ---- music, on request of the phone
const player=new Audio();
player.addEventListener('playing',()=>{if('mediaSession'in navigator&&self.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:'Geheim nummer',artist:'Spelletjes'});if(cur)meld({m:cur,s:'speelt'})});player.addEventListener('error',()=>{if(cur){reden='media '+(player.error?player.error.code:'');meld({m:cur,s:'fout'})}});
// The song is fetched whole and played the same way as the sound effects. The built-in media player of a Chromecast is
// slow to start or doesn't start at all; it is only the second choice, for when this doesn't work.
const nummers=new Map();let bron=null,bezig=false,waar=0,sinds=0,voor='';
const haal=src=>{let p=nummers.get(src);if(p)return p;const st=new AbortController(),t=setTimeout(()=>st.abort(),10000);
 p=fetch(src,{signal:st.signal}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>_ctx().decodeAudioData(b,ok,no)));
 p.then(()=>clearTimeout(t),()=>{clearTimeout(t);nummers.delete(src)});nummers.set(src,p);while(nummers.size>2)nummers.delete(nummers.keys().next().value);return p};
const stil=()=>{bezig=false;if(bron){waar+=_ac.currentTime-sinds;bron.onended=null;try{bron.stop()}catch(e){}bron=null}player.pause()};
const metSpeler=m=>{if(player._n!==m.n){player._n=m.n;player.src=m.src}player.loop=!!m.loop;
 player.play().catch(e=>{if(e.name==='AbortError')return;reden=e.name;if(e.name==='NotAllowedError'&&!(_ac&&_ac.state==='running')){geluid=false;knoppen()}meld({m:cur,s:'fout'})})};
function muziek(){
 const m=S.m;if(!m||!/^https:\/\/p\.scdn\.co\/mp3-preview\/[0-9a-f]{40}(\.mp3)?$/.test(m.src)||!geluid){stil();return}
 if(!m.aan){stil();if(voor!==m.src){voor=m.src;haal(m.src).then(()=>meld({klaar:1}),()=>{voor=''})}return}   // fetch ahead: the next song is known before it starts
 if(m.n!==cur){stil();cur=m.n;waar=0}else if(bezig)return;
 bezig=true;const n=cur,nog=()=>cur===n&&bezig;meld({m:n,s:'laadt'});
 haal(m.src).then(b=>{if(!nog())return;const c=_ctx();if(c.state!=='running')throw new Error('geluid '+c.state);
  bron=c.createBufferSource();bron.buffer=b;bron.loop=!!m.loop;bron.connect(c.destination);bron.onended=()=>{bron=null};bron.start(0,waar%b.duration);sinds=c.currentTime;reden='';meld({m:n,s:'speelt'})
 }).catch(e=>{if(nog()){reden=String(e.message||e.name).slice(0,30);metSpeler(m)}});
}
// ---- sound and full screen need one click on a laptop; a Chromecast allows sound by itself
const knoppen=()=>{const v=$('#vol'),a=$('#geluid');a.hidden=geluid||cast;$('#stop').hidden=cast;$('#cc').hidden=cast||!!S;a.classList.toggle('eerst',!geluid);v.hidden=!document.fullscreenEnabled||!!document.fullscreenElement||cast};
const aanzetten=()=>{const x=_ctx();if(!x)return;x.resume().then(()=>{if(!geluid&&x.state==='running'){geluid=true;klank('plop');meld();knoppen();if(S)muziek()}}).catch(()=>{});awake()};
$('#geluid').addEventListener('click',aanzetten);
// leave: the remote hears that this screen is gone
$('#stop').addEventListener('click',()=>{store('tv-r',null);J.send({tv:0});setTimeout(()=>location.replace('../'),250)});$('#vol').addEventListener('click',()=>{aanzetten();document.documentElement.requestFullscreen().catch(()=>{})});
document.addEventListener('fullscreenchange',knoppen);addEventListener('keydown',e=>{if(e.key==='f'&&document.fullscreenEnabled)document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});aanzetten()});addEventListener('pointerdown',aanzetten);
let rust;const wakker=()=>{document.body.classList.remove('rust');clearTimeout(rust);rust=setTimeout(()=>document.body.classList.add('rust'),3500)};addEventListener('pointermove',wakker);wakker();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)awake()});
if(cast){const s=document.createElement('script');s.src='https://www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js';s.onload=()=>{try{window.cast.framework.CastReceiverContext.getInstance().start({disableIdleTimeout:true,skipPlayersLoad:true})}catch(e){}};document.head.append(s)}
// the room: from a cast phone, from before a reload, or new
{const h=location.hash.slice(1).toUpperCase(),o=load('tv-r',null);laadNummers('../discobal/songs.json').then(()=>S&&teken(),()=>{});
 if(/^[A-Z]{8}$/.test(h)){r=h;store('tv-r',{r,t:Date.now()});begin()}else if(o&&/^[A-Z]{8}$/.test(o.r)&&Date.now()-o.t<12*UUR){r=o.r;begin()}else wachten()}
// may this screen play without a click? Ask the player itself, and ask a slow Chromecast again: nobody can click there
const mag=()=>{if(geluid)return;geluid=true;reden='';meld();knoppen();if(S)muziek()};
const proef=()=>{if(geluid||cur)return;const x=_ctx();if(x){if(x.state==='running')return mag();x.onstatechange=()=>{if(x.state==='running')mag()}}
 player.src=STIL;player.play().then(()=>{_ctx();mag()},e=>{if(e.name!=='AbortError'&&reden!==e.name){reden=e.name;meld()}})};
proef();if(cast)for(const t of[1500,4000,9000,20000])setTimeout(proef,t);
knoppen();
}
