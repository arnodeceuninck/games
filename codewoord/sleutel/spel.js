{
const T=['roze','blauw'];let J=null,room='',code='',weg=new Set();
const hash=()=>{const [c,r]=location.hash.slice(1).toUpperCase().split('-');if(goedeCode(c||'')&&c!==code){code=c;weg=new Set()}
 if(/^[A-Z]{8}$/.test(r||'')&&r!==room&&!J){room=r;J=meedoen(r,{stand:s=>{if(s&&goedeCode(s.code||'')){if(s.code!==code)weg=new Set();code=s.code;show()}},net:show})}show()};
function show(){
 awake();
 if(!goedeCode(code)){screen_(`<h1>Welke code?</h1><p>De code van vijf letters staat op de gsm met het bord.</p><div class="names" style="grid-template-columns:1fr"><input id="c" maxlength="5" autocomplete="off" autocapitalize="characters" aria-label="Code"></div><button class="big push" id="go">Toon de sleutel</button>`,{'#go':()=>{const v=$('#c').value.trim().toUpperCase();if(goedeCode(v))location.hash=v;else $('#c').focus()}});return}
 const B=bord(code),s=J&&J.s&&J.s.code===code?J.s:null,live=J&&J.up&&s,dicht=new Set(s?s.open:[]);if(!live)weg.forEach(i=>dicht.add(i));
 screen_(`<h1 style="font-size:clamp(26px,7vw,40px)">${live?(s.w>=0?`Team ${T[s.w]} wint!`:`Team ${T[s.t]} is aan zet`):'Sleutel '+code}</h1><p>Team ${T[B.eerst]} begon en zoekt 9 woorden, team ${T[1-B.eerst]} 8. Zwart is de bom.${live?'':' Tik op een woord om het te schrappen.'}</p>
 <div class="rooster">${B.woorden.map((w,i)=>cel(w,i,B.sleutel[i]+(dicht.has(i)?' weg':''),live?'disabled':`aria-pressed="${dicht.has(i)}"`)).join('')}</div><p>Geef één woord en een getal als hint. Gebruik geen woord dat op tafel ligt.</p>`,{'[data-i]:not(:disabled)':(e,b)=>{const i=+b.dataset.i;weg.has(i)?weg.delete(i):weg.add(i);show()}});
}
addEventListener('hashchange',hash);hash();
}
