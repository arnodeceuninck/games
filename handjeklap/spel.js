{
const A=[['High five!','Sla in elkaars hand.','#ff6bae'],['Boks!','Tik met de vuisten.','#45b4f2'],['Wissel!','Wissel van plaats.','#ffd23d'],['Heupstoot!','Tik met de heupen.','#4fd07f']];
let D,t0,tick;
function setup(){
 clearInterval(tick);flood();
 screen_(`<h1>Handjeklap</h1><p>Elke speler heeft een eigen gsm en een stapel van 12 kaarten. Sta recht en maak plaats.</p>
 <ul>${A.map(a=>`<li><b>${a[0]}</b> ${a[1]}</li>`).join('')}</ul>
 <p>Roep luid wat er op je kaart staat. Vind iemand met dezelfde kaart, doe het samen en tik allebei op Gelukt. Vind je niemand, leg je kaart dan achteraan.</p>
 <div class="qr" id="q"></div><p style="text-align:center">Laat iedereen scannen.</p><button class="big push" id="go">Start</button><p style="text-align:center">Tel samen af en tik tegelijk op Start.</p>`,{'#go':count});qr($('#q'),location.href.split('#')[0]);
}
function count(){
 awake();let c=3;D=shuffle([0,1,2,3].flatMap(i=>[i,i,i]));
 screen_('<div class="actie"><b id="c">3</b></div>');tick=setInterval(()=>{if(--c)$('#c').textContent=c;else{clearInterval(tick);t0=Date.now();buzz(80);show()}},700);
}
function show(){
 const a=A[D[0]];flood(a[2]);
 screen_(`<p>Nog ${D.length} ${D.length===1?'kaart':'kaarten'}</p><div class="actie"><b>${a[0]}</b><span>${a[1]}</span></div><button class="alt" id="later" ${D.some(x=>x!==D[0])?'':'disabled'}>Leg achteraan</button><button class="big" id="klaar">Gelukt</button>`,{
 '#klaar':()=>{D.shift();buzz(30);D.length?show():done()},
 '#later':()=>{const x=D.shift();D.push(x);show()}});
}
function done(){
 const s=((Date.now()-t0)/1000).toFixed(1).replace('.',',');buzz([100,50,100,50,400]);flood('#ffffff');
 screen_(`<div class="actie"><b>Klaar!</b><span>Roep het luid. Je tijd: ${s} seconden.</span></div><button class="big" id="n">Nog een keer</button>`,{'#n':setup});
}
setup();
}
