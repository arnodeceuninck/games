// the big screen waits for a game while someone chooses
if(TV){naarTv('',{f:'kies'});const a=$('#g1'),t=()=>{a.classList.add('aan');a.textContent=schermen().length?'Groot scherm verbonden':'Groot scherm zoeken'};t();addEventListener('schermerbij',t);addEventListener('schermweg',t);const g=$('#g2');g.remove()}
