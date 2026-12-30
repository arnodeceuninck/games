{
// Connected: shows the shared board and sends taps to it. Not connected: turns cards over on this phone only, from the same code.
const T=['roze','blauw'],TK=['#ff6bae','#45b4f2'];let [code,r]=location.hash.slice(1).toUpperCase().split('-'),zelf=[],kies=null,J=null;
if(/^[A-Z]{8}$/.test(r||''))J=meedoen(r,{stand:s=>{if(!s||!goedeCode(s.code||''))return;if(s.code!==code||s.open.includes(kies))kies=null;code=s.code;zelf=[...s.open];show()},net:show});
function show(){
 awake();if(!goedeCode(code||'')){screen_('<h1>Geen bord gevonden</h1><p>Scan de code op de gsm met het bord opnieuw.</p>');return}
 const B=bord(code),s=J&&J.s,live=!!(J&&J.up&&s),w=live?s.w:-1,open=zelf;flood(w>=0?TK[w]:null);
 screen_(`<h1 style="font-size:clamp(26px,7vw,40px)">${live?(w>=0?`Team ${T[w]} wint!`:`Team ${T[s.t]} is aan zet`):'Bord '+code}</h1>${live?'':'<p>Zonder verbinding volgt dit bord de andere gsm’s niet. Draai hier dezelfde woorden om.</p>'}
 <div class="rooster">${B.woorden.map((x,i)=>open.includes(i)||w>=0?cel(x,i,B.sleutel[i]+(open.includes(i)?' open':''),'disabled'):cel(x,i,i===kies?'kies':'',`aria-pressed="${i===kies}"`)).join('')}</div>
 ${w>=0?'':`<button class="big push" id="ok" ${live?`style="background:${TK[s.t]}"`:''} ${kies===null?'disabled':''}>${kies===null?'Tik op een woord':`Draai “${B.woorden[kies]}” om`}</button>`}`,{
 '.rooster button:not(:disabled)':(e,b)=>{kies=+b.dataset.i;show();$(`[data-i="${kies}"]`).focus({preventScroll:true})},
 '#ok':()=>{if(live)J.send({code,zet:s.open.length,i:kies});else zelf.push(kies);kies=null;buzz(30);show()}});
}
show();
}
