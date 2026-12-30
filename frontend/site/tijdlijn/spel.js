{
// songs.json rows: [id, artist, title, year, group, preview id]; shared with the bingo mode, so songs do not repeat
let n=load('tijdlijn-n',2),names=load('namen',[]),goal=10,G=null,S0=null,song,pick,claim=null,placed=null,wait;
if(![2,3,4,5,6].includes(n))n=2;if(!Array.isArray(names))names=[];
const PK='discobal-gespeeld';let played=new Set();try{const p=JSON.parse(localStorage.getItem(PK)||'[]');if(Array.isArray(p))played=new Set(p)}catch(e){}
const draw=(ok=()=>true)=>{const on=G?new Set(G.lines.flat()):new Set();let l=songs.filter(s=>!played.has(s[0])&&!on.has(s[0])&&ok(s));if(!l.length){played.clear();l=songs.filter(s=>!on.has(s[0])&&ok(s))}const s=l[rnd(l.length)];played.add(s[0]);try{localStorage.setItem(PK,JSON.stringify([...played]))}catch(e){}return s};
const lijst=()=>[...Array(n)].map((_,k)=>(names[k]||'').trim()||'Speler '+(k+1)),nm=k=>esc(lijst()[k]);
// what the players' phones may see: never the song itself, only after the answer. p changes with every step,
// so a message only counts for the screen it was sent from
let fase='lobby',p=rnd(1e9),akk=new Set(),u=null;
const S=()=>{const g=G||S0;return {f:fase,p,names:lijst(),goal:g?g.goal:goal,t:g?g.t:0,lines:g?g.lines:[],placed,c:claim,akk:[...akk],u}};
const pub=f=>{if(f){fase=f;p++;akk.clear();if(f!=='antw')u=null}H.set(S());teken()};
const teken=()=>{const e=$('#eg');if(!e||!G)return;const l=lijst(),w=k=>H.stoel(k);
 e.textContent=fase==='twijfel'?(akk.size?'Akkoord: '+[...akk].map(k=>l[k]).join(', '):''):fase==='mis'?(claim&&w(claim.k)?l[claim.k]+' kan op de eigen gsm kiezen.':''):w(G.t)?l[G.t]+' kan op de eigen gsm kiezen.':''};
const spelerLink=()=>new URL('speler/#'+H.r,location.href).href;
const H=kamer('tijdlijn',{tv:x=>({...x,j:spelerLink()}),gast:bericht,net(){wieDoetMee(H,lijst());teken()}});
function bericht(i,g){
 wieDoetMee(H,lijst());teken();const d=g.d,k=d&&d.stoel;
 if(!d||d.p!==p||!G||!Number.isInteger(k)||k<0||k>=n||!H.houdt(i,k))return;
 const plek=Number.isInteger(d.g)&&d.g>=0&&d.g<=G.lines[G.t].length,beurt=k===G.t;
 if(d.a==='speel'&&beurt&&(fase==='beurt'||fase==='antw')||d.a==='ander'&&beurt&&fase==='kies')nieuw();
 else if(d.a==='leg'&&beurt&&fase==='kies'&&plek){placed=d.g;doubt()}
 else if(d.a==='ok'&&!beurt&&fase==='twijfel'){akk.add(k);if(akk.size>=n-1)reveal();else pub()}
 else if(d.a==='mis'&&!beurt&&fase==='twijfel'){claim={k};other()}
 else if(d.a==='leg'&&fase==='mis'&&claim.k===k&&plek&&d.g!==placed){claim.g=d.g;reveal()}
 else if(d.a==='niet'&&fase==='mis'&&claim.k===k){claim=null;doubt()}
}
const keep=()=>store('tijdlijn',G);
const player=new Speler();player.loop=true;
player.addEventListener('playing',()=>{if('mediaSession'in navigator&&self.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:'Geheim nummer',artist:'Tijdlijn'})});
const keepNames=()=>{document.querySelectorAll('.names input').forEach((e,k)=>names[k]=e.value.slice(0,20));store('namen',names)};
// a tap on this phone lets it start music later, when a player asks for it from another phone
const STIL='data:audio/wav;base64,'+btoa('RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0'+'\x80'.repeat(800));
const ontgrendel=()=>{player.src=STIL;player.play().catch(()=>{})};
const nieuw=()=>{placed=null;claim=null;song=draw();start()};
function setup(){
 player.pause();flood();placed=claim=null;pub('lobby');
 screen_(`<h1>Tijdlijn</h1><p>Leg elk nummer op de juiste plek in de tijd.</p>${uitleg('tijd',['Iedereen start met twee nummers op zijn tijdlijn.','Luister naar een nieuw nummer en kies waar het hoort.','Denkt iemand dat het fout ligt? Die roept “Mis!” en kiest een andere plek.','Wie juist zit, krijgt het nummer. Wie eerst genoeg nummers heeft, wint.'])}
 ${step('n','Spelers of teams',n)}<div class="names">${[...Array(n)].map((_,k)=>`<input id="s${k}" maxlength="20" autocomplete="off" aria-label="Naam ${k+1}" placeholder="Speler ${k+1}" value="${esc(names[k]||'')}">`).join('')}</div>
 ${step('goal','Nummers om te winnen',goal)}
 <button class="alt" id="kop">Elk op een eigen gsm</button>
 <div class="onder">${G?'<button class="alt" id="cont">Ga verder met het vorige spel</button>':''}<button class="big" id="go">Start</button></div>`,{
 '[data-step]':(e,b)=>{keepNames();const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(2,Math.min(6,n+d));store('tijdlijn-n',n)}else goal=Math.max(3,Math.min(20,goal+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '#cont':()=>{keepNames();ontgrendel();n=G.lines.length;turn()},
 '#kop':()=>{keepNames();pub('lobby');koppel(H,spelerLink(),'Wie scant, legt de nummers op zijn eigen gsm en ziet de tijdlijn van iedereen. De muziek speelt op deze gsm. Wie op deze gsm speelt, hoeft niet te scannen.',setup,lijst())},
 '#go':()=>{keepNames();ontgrendel();G={lines:Array.from({length:n},()=>[]),t:0,goal};G.lines.forEach(l=>{const a=draw();l.push(a[0]);const b=draw(s=>s[3]!==a[3]);l.push(b[0]);l.sort((x,y)=>by[x][3]-by[y][3])});keep();turn()}});
}
const right=i=>{const l=G.lines[G.t],y=song[3];return (i===0||by[l[i-1]][3]<=y)&&(i===l.length||by[l[i]][3]>=y)};
function turn(){
 player.pause();flood();awake();placed=null;claim=null;song=null;const k=G.t;
 screen_(`<h1>${nm(k)} is aan de beurt</h1><p id="eg"></p>${lijnVan(S(),k)}<h2 style="font-size:22px;margin-top:8px">Alle tijdlijnen</h2>${standen(S())}<div class="onder"><button class="big" id="p" style="background:${kl(k)}">Speel een nummer</button><button class="link" id="stop">Stop dit spel</button></div>`,{'#p':nieuw,'#stop':setup});pub('beurt');
}
let tries=0;
function start(){player.src='https://p.scdn.co/mp3-preview/'+song[5];tries=0;go();choose()}
function go(){clearTimeout(wait);wait=setTimeout(()=>{if(player.currentTime===0)fail()},9000);player.play().then(()=>clearTimeout(wait),e=>{if(e.name!=='AbortError')fail(e.name==='NotAllowedError')})}
function fail(tap){clearTimeout(wait);if(!tap&&tries++<3&&placed===null){song=draw();player.src='https://p.scdn.co/mp3-preview/'+song[5];go();return}const m=$('#m');if(m)m.textContent=tap?'Tik op “Pauzeer of speel” om te luisteren.':'Het nummer laadt niet. Kijk je internet na en kies een ander nummer.'}
const toggle=()=>player.paused?player.play().catch(()=>{}):player.pause();
function choose(){
 pick=null;const k=G.t;
 screen_(`<h1>Waar hoort dit nummer?</h1><p id="m">${nm(k)}, kies een plek in je tijdlijn.</p><p id="eg"></p><div class="row"><button class="link" id="pl">Pauzeer of speel</button><button class="link" id="an">Ander nummer</button></div>${lijnVan(S(),k,true)}
 <div class="onder"><button class="big" id="ok" style="background:${kl(k)}" disabled>Kies eerst een plek</button></div>`,{'#pl':toggle,'#an':nieuw,'[data-g]':sel,'#ok':()=>{placed=pick;doubt()}});pub('kies');
}
const sel=(e,b)=>{document.querySelectorAll('.gat').forEach(x=>x.setAttribute('aria-pressed',x===b));pick=+b.dataset.g;const o=$('#ok');o.disabled=false;o.textContent=b.textContent};
function doubt(){
 const k=G.t,l=G.lines[k];
 screen_(`<h1>${nm(k)} zegt: ${label(l,placed).toLowerCase()}</h1><p>Niet akkoord? Roep “Mis!”. Wie eerst roept, tikt op zijn naam en kiest een andere plek.</p><p id="eg"></p>
 <div class="mis">${G.lines.map((_,j)=>j===k?'':`<button type="button" data-w="${j}" style="--k:${kl(j)}">Mis! ${nm(j)}</button>`).join('')}</div><button class="link" id="pl">Pauzeer of speel</button>
 <div class="onder"><button class="big" id="r" style="background:${kl(k)}">Toon het antwoord</button><button class="link" id="b">Toch een andere plek kiezen</button></div>`,{
 '[data-w]':(e,b)=>{claim={k:+b.dataset.w};other()},'#pl':toggle,'#r':reveal,'#b':()=>{placed=null;choose()}});pub('twijfel');fx('land');
}
function other(){
 pick=null;const k=claim.k;
 screen_(`<h1>${nm(k)} roept “Mis!”</h1><p id="m">Waar hoort het nummer dan wel?</p><p id="eg"></p><button class="link" id="pl">Pauzeer of speel</button>${lijnVan(S(),G.t,true)}
 <div class="onder"><button class="big" id="ok" style="background:${kl(k)}" disabled>Kies eerst een plek</button><button class="link" id="b">Toch niet</button></div>`,{'#pl':toggle,'[data-g]':sel,'#ok':()=>{claim.g=pick;reveal()},'#b':()=>{claim=null;doubt()}});pub('mis');fx('mis');
}
function reveal(){
 const k=G.t,ok=right(placed),steal=!ok&&claim&&right(claim.g),w=ok?k:steal?claim.k:-1;
 if(w>=0){const l=G.lines[w];let i=ok?placed:l.findIndex(x=>by[x][3]>song[3]);if(i<0)i=l.length;l.splice(i,0,song[0])}
 const won=w>=0&&G.lines[w].length>=G.goal;G.t=(k+1)%G.lines.length;u={k,id:song[0],w,ok,c:!!claim,won};S0=G;if(won)G=null;keep();placed=null;pub('antw');
 flood(w>=0?kl(w):'#fbf3f7');buzz(won?[100,60,100,60,300]:w>=0?60:[150,80,150]);fx(won?'win':w>=0?'goed':'fout');
 screen_(`${uitslag(S())}${won?'':`<p>${nm(G.t)} is aan de beurt.</p>`}${standen(S())}
 <button class="link push" id="pl">Pauzeer of speel</button><button class="big" id="v">${won?'Nieuw spel':'Volgende beurt'}</button>`,{'#pl':toggle,'#v':won?setup:turn});
}
screen_('<p>De nummers laden.</p>');
laadNummers('../discobal/songs.json').then(()=>{
 const o=load('tijdlijn',null);if(o&&Array.isArray(o.lines)&&o.lines.length>1&&o.lines.length<=6&&o.lines.every(l=>Array.isArray(l)&&l.length>1&&l.every(x=>by[x]))&&o.t>=0&&o.t<o.lines.length&&o.goal>0){G=o;n=o.lines.length;goal=o.goal}setup()})
 .catch(()=>screen_('<h1>De nummers laden niet</h1><p>Kijk je internet na en probeer opnieuw.</p><button class="big push" id="x">Probeer opnieuw</button>',{'#x':()=>location.reload()}));
}
