// with a big screen: say so, and offer the way out. The screen itself waits for a game while someone chooses
if(TV){
 naarTv('',{f:'kies'});$('#groot').remove();const e=$('#sessie');let gewacht=false;
 const t=()=>{const aan=schermen().length>0;e.className='sessie'+(aan?' aan':'');
  e.innerHTML=`<b>${aan?'Verbonden met '+schermNaam():gewacht?'Het grote scherm antwoordt niet':'Het grote scherm zoeken'}</b><p>${aan?`Met ${DIT} bedien je het spel. Kies hieronder een spel.${wieErIs().length?` Wie meedoet: ${esc(wieErIs().map(x=>x[0]).join(', '))}.`:''}`:gewacht?'Is het uit of gesloten? Koppel dan los en begin opnieuw.':'Een ogenblik.'}</p><div><button type="button" id="los">Loskoppelen</button><a href="scherm/">Spelers en muziek</a></div>`;
  if(!aan)e.querySelector('a').remove();$('#los').addEventListener('click',ev=>{ev.currentTarget.disabled=true;loskoppelen()})};
 t();setTimeout(()=>{gewacht=true;t()},6000);addEventListener('schermerbij',t);addEventListener('schermweg',t);addEventListener('ploeg',t);
}
