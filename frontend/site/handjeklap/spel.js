{
const A=[['High five!','Sla in elkaars hand.','#ff6bae'],['Boks!','Tik met de vuisten.','#45b4f2'],['Wissel!','Wissel van plaats.','#ffd23d'],['Heupstoot!','Tik met de heupen.','#4fd07f']];
const r=location.hash.slice(1).toUpperCase(),gast=/^[A-Z]{8}$/.test(r);let naam=String(load('mijnnaam','')).slice(0,20),D,t0,tick,scherm='',gedaan=0,uit=[],H,J,b=null;
const ik=()=>naam.trim()||'Speler';
// everyone gets the same start time; the first to finish is decided on that shared clock
if(gast)J=meedoen(r,{stand:s=>{if(!s)return;uit=s.uit||[];if(s.b&&s.b!==b){const oud=J.nu()-s.start>4000;b=s.b;if(!oud)return count(s.start)}if(scherm==='klaar')done();if(scherm==='setup')tel()},net:()=>tel()});
else H=kamer('handjeklap',{tv:x=>({f:scherm===''||scherm==='setup'?'lobby':'spel',b,start:t0,uit,spelers:[ik(),...H.lijst().map(g=>g.d.naam||'Speler')],j:new URL('#'+H.r,location.href).href}),gast(i,g){if(g.d&&g.d.b&&g.d.b===b&&typeof g.d.s==='number'&&!uit.some(x=>x.i===i)){const v=(nu()-t0)/1000;uit.push({i,naam:String(g.d.naam).slice(0,20),s:Math.round(Math.max(g.d.s,v-3,1)*10)/10});rang()}tel()},net:()=>tel()});
const nu=()=>(J||H).nu(),rang=()=>{uit.sort((x,y)=>x.s-y.s);H.set({b,start:t0,uit});if(scherm==='klaar')done()};
const tel=()=>{const e=$('#wie');if(!e)return;if(gast){e.textContent=J.up?'Verbonden. Het spel start vanzelf.':'Geen verbinding. Tel samen af en tik tegelijk op Start.';$('#go').hidden=J.up;return}
 const l=H.lijst().map(g=>g.d.naam||'Speler');e.textContent=H.up?(l.length?'Doen mee: '+[ik(),...l].join(', '):'Nog niemand gescand.'):'Geen verbinding. Tel samen af en tik tegelijk op Start.'};
function setup(){
 scherm='setup';clearTimeout(tick);flood();if(H){H.open();H.tv()}
 screen_(`<h1>Handjeklap</h1><p>Speel als eerste je stapel weg. Elk een eigen gsm.</p>
 <div class="names" style="grid-template-columns:1fr"><input id="nm" maxlength="20" autocomplete="off" aria-label="Jouw naam" placeholder="Jouw naam" value="${esc(naam)}"></div>
 ${gast?'':'<p style="text-align:center">Laat iedereen scannen.</p><div class="qr" id="q"></div>'+nieuweCode}<p id="wie" style="text-align:center" role="status"></p>${uitleg('hand',['Sta recht en maak plaats. Iedereen heeft 12 kaarten.','Roep luid wat er op je kaart staat en vind iemand met dezelfde kaart.','Doe het samen: sla in elkaars hand, tik met de vuisten of de heupen, of wissel van plaats. Tik dan allebei op Gelukt.','Niemand gevonden? Leg je kaart achteraan.'])}<div class="onder"><button class="big" id="go">Start</button></div>`,{...codeActie(H),'#go':()=>{b=gast?null:letters(4);uit=[];const s=nu()+(H&&H.up?3500:2100);if(H)H.set({b,start:s,uit});count(s)}});
 const f=$('#nm');f.addEventListener('input',()=>{naam=f.value;if(H)H.tv();store('mijnnaam',naam)});f.addEventListener('change',()=>J&&J.send({naam:ik()}));
 if(H)qr($('#q'),new URL('#'+H.r,location.href).href);else J.send({naam:ik()});tel();
}
function count(s){
 scherm='tel';clearTimeout(tick);awake();flood();D=shuffle([0,1,2,3].flatMap(i=>[i,i,i]));t0=s;if(H)H.tv();
 screen_('<div class="actie"><b id="c">3</b></div>');
 const f=()=>{const l=t0-nu();if(l<=0){buzz(80);if(!gast)fx('start');else klank('start');return show()}$('#c').textContent=Math.ceil(l/1000);tick=setTimeout(f,Math.min(100,l))};f();
}
function show(){
 scherm='speel';const a=A[D[0]];flood(a[2]);
 screen_(`<p>Nog ${D.length} ${D.length===1?'kaart':'kaarten'}</p><div class="actie"><b>${a[0]}</b><span>${a[1]}</span></div><button class="alt" id="later" ${D.some(x=>x!==D[0])?'':'disabled'}>Leg achteraan</button><button class="big" id="klaar">Gelukt</button>`,{
 '#klaar':()=>{D.shift();buzz(30);if(D.length)return show();gedaan=Math.round((nu()-t0)/100)/10;buzz([100,50,100,50,400]);if(gast)klank('goed');else fx('goed');scherm='klaar';if(J)J.send({naam:ik(),b,s:gedaan});else{uit.push({i:'host',naam:ik(),s:gedaan});rang()}done()},
 '#later':()=>{const x=D.shift();D.push(x);show()}});
}
const komma=s=>(+s||0).toFixed(1).replace('.',',');
function done(){
 scherm='klaar';flood('#ffffff');const live=(J||H).up&&uit.length>1||J&&J.up&&uit.length;
 screen_(`<div class="actie"><b>Klaar!</b><span>Roep het luid. Je tijd: ${komma(gedaan)} seconden.</span></div>${live?`<ul class="stand">${uit.map((x,i)=>`<li><span>${i+1}. ${esc(x.naam)}</span><b>${komma(x.s)}</b></li>`).join('')}</ul>`:''}<button class="big" id="n">${gast?'Klaar voor de volgende':'Nog een keer'}</button>`,{'#n':setup});
}
setup();
}
