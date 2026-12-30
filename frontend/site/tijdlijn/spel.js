{
// songs.json rows: [id, artist, title, year, group, preview id]; shared with the bingo mode, so songs do not repeat
let songs=[],by={},n=load('tijdlijn-n',2),names=load('namen',[]),goal=10,G=null,song,pick,claim,placed,wait;
if(![2,3,4,5,6].includes(n))n=2;if(!Array.isArray(names))names=[];
const PK='discobal-gespeeld';let played=new Set();try{const p=JSON.parse(localStorage.getItem(PK)||'[]');if(Array.isArray(p))played=new Set(p)}catch(e){}
const draw=(ok=()=>true)=>{const on=G?new Set(G.lines.flat()):new Set();let l=songs.filter(s=>!played.has(s[0])&&!on.has(s[0])&&ok(s));if(!l.length){played.clear();l=songs.filter(s=>!on.has(s[0])&&ok(s))}const s=l[rnd(l.length)];played.add(s[0]);try{localStorage.setItem(PK,JSON.stringify([...played]))}catch(e){}return s};
const nm=k=>esc((names[k]||'').trim()||'Speler '+(k+1)),kl=k=>KLEUR[k][1];
const keep=()=>store('tijdlijn',G);
const player=new Audio();player.loop=true;
player.addEventListener('playing',()=>{if('mediaSession'in navigator&&self.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:'Geheim nummer',artist:'Tijdlijn'})});
const keepNames=()=>{document.querySelectorAll('.names input').forEach((e,k)=>names[k]=e.value.slice(0,20));store('namen',names)};
function setup(){
 player.pause();flood();
 screen_(`<h1>Tijdlijn</h1><p>Leg elk nummer op de juiste plek in de tijd.</p>${uitleg('tijd',['Iedereen start met twee nummers op zijn tijdlijn.','Luister naar een nieuw nummer en kies waar het hoort.','Denkt iemand dat het fout ligt? Die roept “Mis!” en kiest een andere plek.','Wie juist zit, krijgt het nummer. Wie eerst genoeg nummers heeft, wint.'])}
 ${step('n','Spelers of teams',n)}<div class="names">${[...Array(n)].map((_,k)=>`<input id="s${k}" maxlength="20" autocomplete="off" aria-label="Naam ${k+1}" placeholder="Speler ${k+1}" value="${esc(names[k]||'')}">`).join('')}</div>
 ${step('goal','Nummers om te winnen',goal)}
 <div class="onder">${G?'<button class="alt" id="cont">Ga verder met het vorige spel</button>':''}<button class="big" id="go">Start</button></div>`,{
 '[data-step]':(e,b)=>{keepNames();const d=+b.dataset.d,s=b.dataset.step;if(s==='n'){n=Math.max(2,Math.min(6,n+d));store('tijdlijn-n',n)}else goal=Math.max(3,Math.min(20,goal+d));setup();$(`[data-step="${s}"][data-d="${d}"]`).focus()},
 '#cont':()=>{keepNames();turn()},
 '#go':()=>{keepNames();G={lines:Array.from({length:n},()=>[]),t:0,goal};G.lines.forEach(l=>{const a=draw();l.push(a[0]);const b=draw(s=>s[3]!==a[3]);l.push(b[0]);l.sort((x,y)=>by[x][3]-by[y][3])});keep();turn()}});
}
const card=(id,k)=>{const s=by[id];return `<li class="kaart" style="--k:${kl(k)}"><b>${s[3]}</b><span>${esc(s[2])}<br>${esc(s[1])}</span></li>`};
// gap i sits before card i; the last gap sits after the final card
const label=(l,i)=>i===0?'Voor '+by[l[0]][3]:i===l.length?'Na '+by[l[l.length-1]][3]:`Tussen ${by[l[i-1]][3]} en ${by[l[i]][3]}`;
const line=(k,open)=>{const l=G.lines[k];let h='';for(let i=0;i<=l.length;i++){if(open)h+=`<li><button type="button" class="gat ${placed===i?'vast':''}" style="--k:${kl(G.t)}" data-g="${i}" ${placed===i?'disabled':''} aria-pressed="false">${placed===i?nm(G.t)+' koos hier':label(l,i)}</button></li>`;if(i<l.length)h+=card(l[i],k)}return `<ol class="lijn">${h}</ol>`};
const right=i=>{const l=G.lines[G.t],y=song[3];return (i===0||by[l[i-1]][3]<=y)&&(i===l.length||by[l[i]][3]>=y)};
function turn(){
 player.pause();flood();awake();placed=null;claim=null;song=null;const k=G.t;
 screen_(`<h1>${nm(k)} is aan de beurt</h1>${stand()}${line(k)}<div class="onder"><button class="big" id="p" style="background:${kl(k)}">Speel een nummer</button><button class="link" id="stop">Stop dit spel</button></div>`,{'#p':()=>{song=draw();start()},'#stop':setup});
}
const stand=()=>`<div class="stand">${G.lines.map((l,k)=>`<div style="--k:${kl(k)}"><span><i></i>${nm(k)}</span><span>${l.length} van ${G.goal}</span></div>`).join('')}</div>`;
let tries=0;
function start(){player.src='https://p.scdn.co/mp3-preview/'+song[5];tries=0;go();choose()}
function go(){clearTimeout(wait);wait=setTimeout(()=>{if(player.currentTime===0)fail()},9000);player.play().then(()=>clearTimeout(wait),e=>{if(e.name!=='AbortError')fail(e.name==='NotAllowedError')})}
function fail(tap){clearTimeout(wait);if(!tap&&tries++<3&&placed===null){song=draw();player.src='https://p.scdn.co/mp3-preview/'+song[5];go();return}const m=$('#m');if(m)m.textContent=tap?'Tik op “Pauzeer of speel” om te luisteren.':'Het nummer laadt niet. Kijk je internet na en kies een ander nummer.'}
const toggle=()=>player.paused?player.play().catch(()=>{}):player.pause();
function choose(){
 pick=null;const k=G.t;
 screen_(`<h1>Waar hoort dit nummer?</h1><p id="m">${nm(k)}, kies een plek in je tijdlijn.</p><div class="row"><button class="link" id="pl">Pauzeer of speel</button><button class="link" id="an">Ander nummer</button></div>${line(k,true)}
 <div class="onder"><button class="big" id="ok" style="background:${kl(k)}" disabled>Kies eerst een plek</button></div>`,{'#pl':toggle,'#an':()=>{song=draw();start()},'[data-g]':sel,'#ok':()=>{placed=pick;doubt()}});
}
const sel=(e,b)=>{document.querySelectorAll('.gat').forEach(x=>x.setAttribute('aria-pressed',x===b));pick=+b.dataset.g;const o=$('#ok');o.disabled=false;o.textContent=b.textContent};
function doubt(){
 const k=G.t,l=G.lines[k];
 screen_(`<h1>${nm(k)} zegt: ${label(l,placed).toLowerCase()}</h1><p>Niet akkoord? Roep “Mis!”. Wie eerst roept, tikt op zijn naam en kiest een andere plek.</p>
 <div class="mis">${G.lines.map((_,j)=>j===k?'':`<button type="button" data-w="${j}" style="--k:${kl(j)}">Mis! ${nm(j)}</button>`).join('')}</div><button class="link" id="pl">Pauzeer of speel</button>
 <div class="onder"><button class="big" id="r" style="background:${kl(k)}">Toon het antwoord</button><button class="link" id="b">Toch een andere plek kiezen</button></div>`,{
 '[data-w]':(e,b)=>{claim={k:+b.dataset.w};other()},'#pl':toggle,'#r':reveal,'#b':()=>{placed=null;choose()}});
}
function other(){
 pick=null;const k=claim.k;
 screen_(`<h1>${nm(k)} roept “Mis!”</h1><p id="m">Waar hoort het nummer dan wel?</p><button class="link" id="pl">Pauzeer of speel</button>${line(G.t,true)}
 <div class="onder"><button class="big" id="ok" style="background:${kl(k)}" disabled>Kies eerst een plek</button><button class="link" id="b">Toch niet</button></div>`,{'#pl':toggle,'[data-g]':sel,'#ok':()=>{claim.g=pick;reveal()},'#b':()=>{claim=null;doubt()}});
}
function reveal(){
 const k=G.t,ok=right(placed),steal=!ok&&claim&&right(claim.g),w=ok?k:steal?claim.k:-1;
 if(w>=0){const l=G.lines[w];let i=ok?placed:l.findIndex(x=>by[x][3]>song[3]);if(i<0)i=l.length;l.splice(i,0,song[0])}
 const won=w>=0&&G.lines[w].length>=G.goal;G.t=(k+1)%G.lines.length;const done=G;if(won)G=null;keep();
 flood(w>=0?kl(w):'#fbf3f7');buzz(won?[100,60,100,60,300]:w>=0?60:[150,80,150]);
 screen_(`<h1 class="jaar">${song[3]}</h1><h2>${esc(song[2])}</h2><p>${esc(song[1])}</p>
 <p><b>${won?`${nm(w)} wint met ${done.goal} nummers!`:ok?`Juist! ${nm(k)} houdt het nummer.`:steal?`${nm(k)} zat fout. ${nm(w)} had gelijk en krijgt het nummer.`:claim?'Allebei fout. Niemand krijgt het nummer.':`Fout. ${nm(k)} krijgt het nummer niet.`}</b></p>
 <button class="link push" id="pl">Pauzeer of speel</button><button class="big" id="v">${won?'Nieuw spel':'Volgende beurt'}</button>`,{'#pl':toggle,'#v':won?setup:turn});
}
screen_('<p>De nummers laden.</p>');
fetch('../discobal/songs.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{songs=j;by=Object.fromEntries(j.map(s=>[s[0],s]));
 const o=load('tijdlijn',null);if(o&&Array.isArray(o.lines)&&o.lines.length>1&&o.lines.length<=6&&o.lines.every(l=>Array.isArray(l)&&l.length>1&&l.every(x=>by[x]))&&o.t>=0&&o.t<o.lines.length&&o.goal>0){G=o;n=o.lines.length;goal=o.goal}setup()})
 .catch(()=>screen_('<h1>De nummers laden niet</h1><p>Kijk je internet na en probeer opnieuw.</p><button class="big push" id="x">Probeer opnieuw</button>',{'#x':()=>location.reload()}));
}
