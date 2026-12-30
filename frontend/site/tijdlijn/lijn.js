// Shared by the phone that runs the game and the phones of the players.
// S: {names, lines (song ids per player), goal, t (whose turn), placed, c (who said Mis!), u (result)}
let by={},songs=[];
const laadNummers=pad=>fetch(pad).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{songs=j;by=Object.fromEntries(j.map(s=>[s[0],s]))});
const kl=k=>(KLEUR[k]||KLEUR[0])[1],wieIs=(S,k)=>esc(S.names[k]||'Speler '+(+k+1)),aantalVan=(S,k)=>`${S.lines[k]?S.lines[k].length:0} van ${+S.goal||10}`;
const card=(id,k)=>{const s=by[id];return s?`<li class="kaart" style="--k:${kl(k)}"><b>${s[3]}</b><span>${esc(s[2])}<br>${esc(s[1])}</span></li>`:''};
// gap i sits before card i; the last gap sits after the final card
const label=(l,i)=>i===0?'Voor '+by[l[0]][3]:i===l.length?'Na '+by[l[l.length-1]][3]:`Tussen ${by[l[i-1]][3]} en ${by[l[i]][3]}`;
// open: gaps can be chosen; otherwise only the gap that the player chose is shown
const lijnVan=(S,k,open,pick)=>{const l=S.lines[k]||[],p=k===S.t?S.placed:null;let h='';for(let i=0;i<=l.length;i++){
 if(p===i)h+=`<li><div class="gat vast" style="--k:${kl(S.t)}">${wieIs(S,S.t)} koos hier</div></li>`;
 else if(open)h+=`<li><button type="button" class="gat" data-g="${i}" aria-pressed="${pick===i}">${label(l,i)}</button></li>`;
 if(i<l.length)h+=card(l[i],k)}return `<ol class="lijn">${h}</ol>`};
// everybody's timeline, folded until someone opens it
const _open=new Set();document.addEventListener('toggle',e=>{const k=e.target.dataset?.wie;if(k!==undefined)e.target.open?_open.add(k):_open.delete(k)},true);
const standen=(S,ik=null)=>`<div class="standen">${S.lines.map((l,k)=>`<details data-wie="${k}" style="--k:${kl(k)}" ${_open.has(String(k))?'open':''}><summary><span><i></i>${wieIs(S,k)}${k===ik?' (jij)':''}</span><b>${aantalVan(S,k)}</b></summary><ol class="lijn">${l.map(x=>card(x,k)).join('')}</ol></details>`).join('')}</div>`;
const uitslag=S=>{const u=S.u,s=by[u.id],n=k=>wieIs(S,k);return `<h1 class="jaar">${s[3]}</h1><h2>${esc(s[2])}</h2><p>${esc(s[1])}</p>
 <p><b>${u.won?`${n(u.w)} wint met ${+S.goal} nummers!`:u.ok?`Juist! ${n(u.k)} houdt het nummer.`:u.w>=0?`${n(u.k)} zat fout. ${n(u.w)} had gelijk en krijgt het nummer.`:u.c?'Allebei fout. Niemand krijgt het nummer.':`Fout. ${n(u.k)} krijgt het nummer niet.`}</b></p>`};
