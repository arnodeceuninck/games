{
const T=['roze','blauw'],TK=['#ff6bae','#45b4f2'],Hf=s=>s[0].toUpperCase()+s.slice(1);
let S=load('codewoord',null),B,kies=null,scherm='';
if(!(S&&goedeCode(S.code||'')&&Array.isArray(S.open)&&S.open.every(i=>Number.isInteger(i)&&i>=0&&i<25)&&[0,1].includes(S.t)))S=null;
const H=kamer('codewoord',{tv(){if(!S||!B||['setup','key','mee',''].includes(scherm))return {f:'lobby',j:S&&B&&scherm!=='setup'?link('meekijken'):null,n:Object.values(H.gasten).filter(g=>g.on).length};const w=winnaar();   // only turned words go to the big screen, never the key
 return {f:'bord',w,t:S.t,nog:[left(0),left(1)],woorden:B.woorden,kl:B.sleutel.map((c,i)=>S.open.includes(i)?c:w>=0?c+' rest':''),bom:S.open.some(i=>B.sleutel[i]==='bom')}},gast(i,g){if(scherm==='key'||scherm==='mee')tel();const d=g.d;   // a tap on another phone counts only for the board it saw
 if(d&&S&&B&&d.code===S.code&&d.zet===S.open.length&&Number.isInteger(d.i)&&d.i>=0&&d.i<25&&!S.open.includes(d.i)&&winnaar()<0&&scherm!=='setup')draai(d.i)},net:()=>tel()});
const tel=()=>{const e=$('#wie');if(e){const n=Object.values(H.gasten).filter(g=>g.on).length;e.textContent=H.up?n+(n===1?' gsm verbonden':' gsm’s verbonden'):'Geen verbinding. De code werkt ook zo, maar loopt dan niet live mee.'}};
const keep=()=>{store('codewoord',S);if(S)H.set({code:S.code,open:S.open,t:S.t,w:B?winnaar():-1})};
const link=p=>new URL(p+'/#'+S.code+'-'+H.r,location.href).href;
function setup(){
 scherm='setup';flood();H.tv();
 screen_(`<h1>Codewoord</h1><p>Vind als eerste alle woorden van je team.</p>${uitleg('code',['Maak twee teams, elk met een spionnenbaas. Alleen de bazen zien welke woorden van welk team zijn.','Een baas geeft één hint: één woord en een getal, zoals “dier, 3”.','Het team mag dan zoveel woorden omdraaien, plus één extra. Bij een fout is het andere team aan zet.','Eén kaart is de bom. Wie die omdraait, verliest meteen.'])}
 <div class="onder">${S?'<button class="alt" id="cont">Ga verder met het vorige spel</button>':''}<button class="big" id="go">Nieuw bord</button></div>`,{'#cont':()=>{B=bord(S.code);keep();play()},
 '#go':()=>{const code=letters(5);B=bord(code);S={code,open:[],t:B.eerst};keep();key()}});
}
function key(){
 scherm='key';H.open();H.tv();
 screen_(`<h1>Alleen voor de bazen</h1><p>Beide spionnenbazen scannen deze code en zien de geheime sleutel. Houd dat scherm goed verborgen.</p><div class="qr" id="q"></div><p style="text-align:center">Code: <b>${S.code}</b></p><p id="wie" style="text-align:center" role="status"></p>${nieuweCode}
 <div class="onder"><button class="alt" id="mee">Bord op andere gsm’s</button><button class="big" id="go">Naar het bord</button></div>`,{'#go':play,'#mee':mee,...codeActie(H)});qr($('#q'),link('sleutel'));tel();
}
function mee(){
 scherm='mee';
 screen_(`<h1>Voor de andere spelers</h1><p>Wie deze code scant, ziet het bord zonder de sleutel en kan ook woorden omdraaien.</p><div class="qr" id="q"></div><p id="wie" style="text-align:center" role="status"></p>
 <button class="alt push" id="key">Terug naar de sleutel</button><button class="big" id="go">Naar het bord</button>`,{'#go':play,'#key':key});qr($('#q'),link('meekijken'));tel();
}
const left=k=>B.sleutel.filter((c,i)=>c===T[k]&&!S.open.includes(i)).length;
const winnaar=()=>S.open.some(i=>B.sleutel[i]==='bom')?1-S.t:left(0)===0?0:left(1)===0?1:-1;
function draai(i){const c=B.sleutel[i];S.open.push(i);setTimeout(()=>fx(c==='bom'?'bom':winnaar()>=0?'win':goed?'goed':'fout'));const goed=c===T[S.t];buzz(c===T[S.t]?40:c==='bom'?[300,100,500]:[120,60,120]);if(c!==T[S.t]&&c!=='bom'&&left(0)&&left(1))S.t=1-S.t;keep();play()}
function play(){
 scherm='bord';awake();kies=null;const bom=S.open.some(i=>B.sleutel[i]==='bom'),w=winnaar();H.tv();
 flood(w>=0?TK[w]:null);
 screen_(`<h1 style="font-size:clamp(26px,7vw,44px)">${w>=0?`Team ${T[w]} wint!`:`Team ${T[S.t]} is aan zet`}</h1>${bom?`<p>Team ${T[S.t]} vond de bom.</p>`:''}
 <div class="punten">${T.map((t,k)=>`<span class="${w>=0||k===S.t?'aan':''}" style="background:${TK[k]}">${Hf(t)} nog <b>${left(k)}</b></span>`).join('')}</div>
 <div class="rooster">${B.woorden.map((x,i)=>S.open.includes(i)||w>=0?cel(x,i,B.sleutel[i]+(S.open.includes(i)?' open':''),'disabled'):cel(x,i,'','aria-pressed="false"')).join('')}</div>
 ${w>=0?'<button class="big push" id="n">Nieuw spel</button>':`<button class="big push" id="ok" style="background:${TK[S.t]}" disabled>Tik op een woord</button><div class="row"><button class="link" id="key">Toon de code</button><button class="link" id="pas">Beurt doorgeven</button></div>`}`,{
 '.rooster button:not(:disabled)':(e,b)=>{document.querySelectorAll('.kies').forEach(x=>{x.classList.remove('kies');x.setAttribute('aria-pressed',false)});b.classList.add('kies');b.setAttribute('aria-pressed',true);kies=+b.dataset.i;$('#ok').disabled=false;$('#ok').textContent=`Draai “${B.woorden[kies]}” om`},
 '#ok':()=>draai(kies),'#pas':()=>{S.t=1-S.t;keep();play()},'#key':key,'#n':()=>{const code=letters(5);B=bord(code);S={code,open:[],t:B.eerst};keep();key()}});
}
setup();
}
