{
const T=['roze','blauw'],TK=['#ff6bae','#45b4f2'],Hf=s=>s[0].toUpperCase()+s.slice(1);
let S=load('codewoord',null),B,kies=null;
if(!(S&&goedeCode(S.code||'')&&Array.isArray(S.open)&&S.open.every(i=>Number.isInteger(i)&&i>=0&&i<25)&&[0,1].includes(S.t)))S=null;
const keep=()=>store('codewoord',S);
function setup(){
 flood();
 screen_(`<h1>Codewoord</h1><p>Twee teams zoeken elk hun eigen woorden tussen 25 kaarten. Alleen de twee spionnenbazen weten welke dat zijn.</p>
 <p>Om de beurt geeft een baas één hint: één woord en een getal, zoals “dier, 3”. Het team mag dan zoveel woorden aanduiden, plus één extra.</p>
 <p>Eén kaart is de bom. Wie die aanduidt, verliest meteen.</p>
 ${S?'<button class="alt push" id="cont">Ga verder met het vorige spel</button>':''}<button class="big ${S?'':'push'}" id="go">Nieuw bord</button>`,{'#cont':()=>{B=bord(S.code);play()},
 '#go':()=>{const code=Array.from({length:5},()=>ABC[rnd(ABC.length)]).join('');B=bord(code);S={code,open:[],t:B.eerst};keep();key()}});
}
function key(){
 screen_(`<h1>Alleen voor de bazen</h1><p>Beide spionnenbazen scannen deze code en zien de geheime sleutel. Houd dat scherm goed verborgen.</p><div class="qr" id="q"></div><p style="text-align:center">Code: <b>${S.code}</b></p>
 <button class="big push" id="go">Naar het bord</button>`,{'#go':play});qr($('#q'),new URL('sleutel/#'+S.code,location.href).href);
}
const left=k=>B.sleutel.filter((c,i)=>c===T[k]&&!S.open.includes(i)).length;
function play(){
 awake();kies=null;const bom=S.open.find(i=>B.sleutel[i]==='bom'),w=bom!==undefined?1-S.t:left(0)===0?0:left(1)===0?1:-1;
 flood(w>=0?TK[w]:null);
 screen_(`<h1 style="font-size:clamp(26px,7vw,44px)">${w>=0?`Team ${T[w]} wint!`:`Team ${T[S.t]} is aan zet`}</h1>${bom!==undefined?`<p>Team ${T[S.t]} vond de bom.</p>`:''}
 <div class="punten">${T.map((t,k)=>`<span class="${w>=0||k===S.t?'aan':''}" style="background:${TK[k]}">${Hf(t)} nog <b>${left(k)}</b></span>`).join('')}</div>
 <div class="rooster">${B.woorden.map((x,i)=>S.open.includes(i)||w>=0?cel(x,i,B.sleutel[i]+(S.open.includes(i)?' open':''),'disabled'):cel(x,i,'','aria-pressed="false"')).join('')}</div>
 ${w>=0?'<button class="big push" id="n">Nieuw spel</button>':`<button class="big push" id="ok" style="background:${TK[S.t]}" disabled>Tik op een woord</button><div class="row"><button class="link" id="key">Toon de code</button><button class="link" id="pas">Beurt doorgeven</button></div>`}`,{
 '.rooster button:not(:disabled)':(e,b)=>{document.querySelectorAll('.kies').forEach(x=>{x.classList.remove('kies');x.setAttribute('aria-pressed',false)});b.classList.add('kies');b.setAttribute('aria-pressed',true);kies=+b.dataset.i;$('#ok').disabled=false;$('#ok').textContent=`Draai “${B.woorden[kies]}” om`},
 '#ok':()=>{const c=B.sleutel[kies];S.open.push(kies);buzz(c===T[S.t]?40:c==='bom'?[300,100,500]:[120,60,120]);if(c!==T[S.t]&&c!=='bom'&&left(0)&&left(1))S.t=1-S.t;keep();play()},
 '#pas':()=>{S.t=1-S.t;keep();play()},'#key':key,'#n':()=>{S=null;keep();setup()}});
}
setup();
}
