// The bingo cards of everybody who is connected: [mark, name, 25 colours, crossed-off cells as bits, answer]
const minis=(el,l,ik)=>{l=(Array.isArray(l)?l:[]).filter(k=>Array.isArray(k)&&k[0]!==ik&&/^[0-4]{25}$/.test(k[2]));el.hidden=!l.length;if(!l.length){el.replaceChildren();return}
 const N=['Geel','Groen','Paars','Blauw','Roze'],K=['#ffd23d','#4fd07f','#ab8bf5','#45b4f2','#ff6bae'],h=document.createElement('h2');h.textContent=ik===undefined?'Kaarten':'Kaarten van de anderen';
 const u=document.createElement('ul');u.className='minis';for(const k of l){const li=document.createElement('li'),b=document.createElement('b'),g=document.createElement('div');
  b.textContent=k[1];g.className='mini';g.setAttribute('role','img');let n=0;
  [...k[2]].forEach((c,i)=>{const e=document.createElement('i');e.style.setProperty('--c',K[c]);if(k[3]>>i&1){e.className='x';n++}g.append(e)});
  g.setAttribute('aria-label',`Kaart van ${k[1]}: ${n===1?'1 vakje':n+' vakjes'} aangekruist`);li.append(b,g);u.append(li)}
 el.replaceChildren(h,u)};
// what everybody wrote down, once the time is up
const antwoorden=(el,l,ik)=>{l=(Array.isArray(l)?l:[]).filter(Array.isArray);el.hidden=!l.length;if(!l.length){el.replaceChildren();return}
 const h=document.createElement('h2'),u=document.createElement('ul');h.textContent='Antwoorden';u.className='antw';
 for(const k of l){const li=document.createElement('li'),n=document.createElement('span'),a=document.createElement('b');n.textContent=k[1]+(k[0]===ik?' (jij)':'');a.textContent=k[4]||'Niets ingevuld';if(!k[4])li.className='leeg';li.append(n,a);u.append(li)}
 el.replaceChildren(h,u)};
