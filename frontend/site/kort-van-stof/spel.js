{
const T=[KLEUR[0],KLEUR[1]];                      // two teams, they watch each other
let secs=90,rounds=3,score,turn,log,card,door,end,tick,G=load('kort-spel',null);
if(!(G&&Array.isArray(G.score)&&G.score.length===2&&G.score.every(Number.isInteger)&&Number.isInteger(G.turn)&&G.secs>0&&G.rounds>0))G=null;
// the big screen never gets the words: the guessing team is looking at it
const tv=(f,x={})=>naarTv('kort-van-stof',{f,score:score||[0,0],turn:turn||0,rounds,secs,...x});
function setup(){
 clearInterval(tick);flood();tv('lobby');
 screen_(`<h1>Kort van stof</h1><p>Leg uit met woorden van één lettergreep.</p>${uitleg('kort',['Maak twee teams. Eén speler legt uit, zijn team raadt.','Woord geraden? Pak 1 punt, of ga door voor de lange versie en 3 punten.','Zeg je een langer woord, of een deel van de kaart? Dan krijgt het andere team 1 punt.','Het andere team kijkt mee op de gsm en tikt op Fout.'])}
 ${step('secs','Seconden per beurt',secs)}${step('rounds','Beurten per team',rounds)}
 <div class="onder">${G?'<button class="alt" id="cont">Ga verder met het vorige spel</button>':''}<button class="big" id="go">Start</button></div>`,{
 '[data-step]':(e,b)=>{const d=+b.dataset.d;if(b.dataset.step==='secs')secs=Math.max(30,Math.min(180,secs+d*15));else rounds=Math.max(1,Math.min(10,rounds+d));$('#secs').textContent=secs;$('#rounds').textContent=rounds},
 '#cont':()=>{({score,turn,secs,rounds}=G);board()},'#go':()=>{score=[0,0];turn=0;board()}});
}
const bars=()=>`<div class="score">${T.map((t,k)=>`<div style="--k:${t[1]}">Team ${t[0].toLowerCase()}<b>${score[k]}</b></div>`).join('')}</div>`;
function board(){
 flood();store('kort-spel',G=turn<rounds*2?{score,turn,secs,rounds}:null);
 if(turn>=rounds*2){const [a,b]=score,w=a===b?-1:a>b?0:1;if(w>=0)flood(T[w][1]);buzz([100,60,200]);tv('einde',{w});fx('win');
  screen_(`<h1>${w<0?'Gelijkspel!':'Team '+T[w][0].toLowerCase()+' wint!'}</h1><p>${T[0][0]} ${a}, ${T[1][0].toLowerCase()} ${b}.</p><button class="big push" id="n">Nieuw spel</button>`,{'#n':setup});return}
 const t=T[turn%2];tv('beurt');
 screen_(`<p>Beurt ${(turn>>1)+1} van ${rounds}</p><h1>Team ${t[0].toLowerCase()} is aan de beurt</h1><p>Geef de gsm aan wie uitlegt. Iemand van team ${T[1-turn%2][0].toLowerCase()} gaat erbij zitten om fouten te horen.</p>${bars()}
 <button class="big push" id="go" style="background:${t[1]}">Start de tijd</button><button class="link" id="stop">Stop dit spel</button>`,{'#go':play,'#stop':setup});
}
function play(){awake();log=[];end=Date.now()+secs*1000;flood(T[turn%2][1]);fx('start');next();tick=setInterval(()=>{const l=Math.ceil((end-Date.now())/1000);if(l<=0){clearInterval(tick);if(door)log.push([card,1]);buzz([250,100,400]);fx('om');check()}else if($('#t')){if(l<=5&&$('#t').textContent!==String(l)){buzz(20);fx('tik')}cijfers($('#t'),l)}},100)}
const add=p=>{log.push([card,p]);buzz(p<0?[120,60,120]:25);fx(p<0?'fout':'goed');next()};
function next(){card=fresh('kort-kaarten',KAARTEN,x=>x[0]);door=false;show()}
function show(){
 const sum=log.reduce((a,x)=>a+Math.max(0,x[1]),0),o=T[1-turn%2][0].toLowerCase();tv('speel',{som:sum,mis:log.filter(x=>x[1]<0).length,eind:TV?Math.round((TV.nu()+end-Date.now())/100)*100:0});
 screen_(`<div class="row"><span class="time" id="t"></span><span>${sum} ${sum===1?'punt':'punten'}</span></div>
 <div class="kaartje"><div class="${door?'af':''}"><span>${door?'Geraden':'1 punt'}</span><b>${esc(card[0])}</b></div><div><span>3 punten</span><b>${esc(card[1])}</b></div></div>
 <div class="two">${door?'<button class="big" id="een">Stop, pak 1 punt</button><button class="big" id="drie">Geraden, 3 punten</button>':'<button class="big" id="een">Geraden, pak 1 punt</button><button class="big" id="verder">Geraden, door voor 3</button>'}</div>
 <button class="alt fout" id="fout">Fout of pas: 1 punt voor ${o}</button>`,{'#een':()=>add(1),'#verder':()=>{door=true;buzz(25);show()},'#drie':()=>add(3),'#fout':()=>add(-1)});
 cijfers($('#t'),Math.max(0,Math.ceil((end-Date.now())/1000)));
}
function check(){
 const o=T[1-turn%2][0].toLowerCase(),opt=[[3,'3 punten'],[1,'1 punt'],[0,'Geen punten'],[-1,'1 punt voor '+o]];
 tv('om',{som:log.reduce((a,x)=>a+Math.max(0,x[1]),0),mis:log.filter(x=>x[1]<0).length});
 screen_(`<h1>Tijd is om</h1><p>${log.length?'Klopt dit? Pas aan waar nodig.':'Geen enkele kaart gespeeld.'}</p><div class="list">${log.map(([c,p],k)=>`<label>${esc(c[0])} / ${esc(c[1])}<select id="k${k}">${opt.map(([v,l])=>`<option value="${v}" ${v===p?'selected':''}>${l}</option>`).join('')}</select></label>`).join('')}</div><button class="big push" id="ok" disabled>Bewaar de punten</button>`,
 {'#ok':()=>{log.forEach((_,k)=>{const v=+$('#k'+k).value;if(v<0)score[1-turn%2]++;else score[turn%2]+=v});turn++;board()}});
 setTimeout(()=>{const b=$('#ok');if(b)b.disabled=false},700);
}
setup();
}
