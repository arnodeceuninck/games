{
const T=['roze','blauw'];
function show(){
 const code=location.hash.slice(1).toUpperCase();awake();
 if(!goedeCode(code)){screen_(`<h1>Welke code?</h1><p>De code van vijf letters staat op de gsm met het bord.</p><div class="names" style="grid-template-columns:1fr"><input id="c" maxlength="5" autocomplete="off" autocapitalize="characters" aria-label="Code"></div><button class="big push" id="go">Toon de sleutel</button>`,{'#go':()=>{const v=$('#c').value.trim().toUpperCase();if(goedeCode(v))location.hash=v;else $('#c').focus()}});return}
 const B=bord(code);
 screen_(`<h1 style="font-size:clamp(26px,7vw,40px)">Sleutel ${code}</h1><p>Team ${T[B.eerst]} begint en zoekt 9 woorden, team ${T[1-B.eerst]} 8. Zwart is de bom. Tik op een woord om het te schrappen.</p>
 <div class="rooster">${B.woorden.map((w,i)=>cel(w,i,B.sleutel[i],'aria-pressed="false"')).join('')}</div><p>Geef één woord en een getal als hint. Gebruik geen woord dat op tafel ligt.</p>`,{'[data-i]':(e,b)=>b.setAttribute('aria-pressed',b.classList.toggle('weg'))});
}
addEventListener('hashchange',show);show();
}
