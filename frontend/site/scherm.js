// Optional big screen (tv/ on a laptop, TV or Chromecast). The phone that runs the game sends it what everybody may see.
// Music and sounds play there as long as that screen is connected and has its sound on; otherwise on this phone.
// a session whose screen has been gone for half an hour is over, so nobody stays a remote without knowing
const TV=(()=>{const k=load('kamer-tv',null);if(!(k&&k.aan))return null;if(Date.now()-Math.max(k.c||0,load('tv-gezien',0)||0)>18e5){for(const x of['kamer-tv','kamer-lobby','ploeg'])store(x,null);return null}const H=kamer('tv',{stil:true,gast:()=>_tvGast(),net:()=>_tvGast()});return H.K.aan?H:null})();
const schermen=()=>TV&&TV.up?TV.lijst().filter(g=>g.d.tv):[],tvKlinkt=()=>!Speler.weiger&&!load('muziekhier',false)&&schermen().some(g=>g.d.geluid);   // weiger: the screen said it could play, but didn't
const LAPTOP=matchMedia('(min-width:900px) and (hover:hover)').matches,DIT=LAPTOP?'deze laptop':'deze gsm';
const schermNaam=()=>{const g=schermen()[0];return g&&g.d.cast?'je Chromecast':'het grote scherm'};
// ends the session here and on the screen
async function loskoppelen(){if(!TV)return;TV.K.aan=LOB.K.aan=false;await Promise.race([Promise.all([TV,LOB].map(H=>_post(H.r+'/state',{k:H.K.k,s:{spel:'',f:'weg'}}).catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);for(const x of['kamer-tv','kamer-lobby','ploeg','tv-gezien'])store(x,null);location.reload()}
let _st={spel:'',f:'wacht'},_vorig='';if(TV)TV.set(_st);const _duw=()=>{if(!TV)return;const j=JSON.stringify(_st);if(j!==_vorig){_vorig=j;TV.set({..._st})}};
const naarTv=(spel,x)=>{if(TV){_st={...x,spel,m:_st.m,x:_st.x,lob:lobLink(),wie:wieErIs(),leid:load('leidtmee',true)!==false?mijnNaam():''};_duw();_lobUit()}};
// The lobby: people scan one code, give a name once, and their phone follows from game to game. It is a room of its own,
// because what the big screen gets (such as the song) is not meant for the players' phones.
const LOB=TV?kamer('lobby',{stil:true,gast:()=>_ploeg(),net:()=>_ploeg()}):null;if(LOB)LOB.set({w:1});
const _mee=new URL('mee/',document.currentScript.src).href,lobLink=()=>_mee+'#'+LOB.r;
const ploeg=()=>{const l=load('ploeg',[]);return Array.isArray(l)?l:[]},mijnNaam=()=>String(load('mijnnaam','')||'').trim().slice(0,20);
const _aan=i=>Object.entries(LOB.gasten).some(([id,g])=>g.on&&merk(id)===i);
const spelersNu=()=>LOB?[...(load('leidtmee',true)!==false&&mijnNaam()?[mijnNaam()]:[]),...ploeg().map(x=>x.n)]:[];
const wieErIs=()=>[...(load('leidtmee',true)!==false&&mijnNaam()?[[mijnNaam(),1]]:[]),...ploeg().map(x=>[x.n,_aan(x.i)?1:0])];
let _lv='';const _lobUit=()=>{if(_st.f==='wacht')return;const s={spel:_st.spel,f:_st.f==='lobby'||_st.f==='kies'?_st.f:'spel',j:_st.j||null,wie:wieErIs().map(x=>x[0]),als:ploeg().map(x=>[x.i,x.n])},j=JSON.stringify(s);if(j!==_lv){_lv=j;LOB.set(s)}};
function _ploeg(){
 const l=ploeg(),voor=JSON.stringify(l);
 for(const [id,g] of Object.entries(LOB.gasten)){const n=g.d&&typeof g.d.naam==='string'?g.d.naam.trim().slice(0,20):'';if(!n||!g.on&&!l.some(x=>x.i===merk(id)))continue;
  // two people with the same name get a number
  const i=merk(id),oud=l.find(x=>x.i===i),bezet=[mijnNaam(),...l.filter(x=>x!==oud).map(x=>x.n)];let vrij=n;for(let k=2;bezet.includes(vrij);k++)vrij=n.slice(0,17)+' '+k;
  if(oud){if(oud.v!==n){oud.v=n;oud.n=vrij}}else if(l.length<24)l.push({i,v:n,n:vrij})}
 const nieuw=JSON.stringify(l)!==voor;if(nieuw)store('ploeg',l);
 if(_st.f!=='wacht'){_st={..._st,wie:wieErIs(),leid:load('leidtmee',true)!==false?mijnNaam():''};_duw();_lobUit()}
 dispatchEvent(new CustomEvent('ploeg',{detail:nieuw}));
}
const uitPloeg=i=>{store('ploeg',ploeg().filter(x=>x.i!==i));for(const [id,g] of Object.entries(LOB.gasten))if(merk(id)===i)g.d=null;_ploeg()};
// Fills in the names for a game. People who join later are added at the end; if the order changes, phones choose again.
let _namen=false;const metPloeg=(spel,n,names,min,max)=>{const l=spelersNu().slice(0,max);if(!LOB||!ploeg().length)return [n,names];_namen=true;
 const oud=load('ploeg-'+spel,[]);if(!Array.isArray(oud)||!oud.every((x,i)=>x===l[i]))store('kamer-'+spel,null);store('ploeg-'+spel,l);return [Math.max(min,l.length),l]};
addEventListener('ploeg',e=>{if(e.detail&&_namen&&_st.f==='lobby'&&!/^(INPUT|SELECT)$/.test(document.activeElement.tagName))location.reload()});
// a moment in the game: a sound, and confetti for a winner
const fx=n=>{if(TV){_st.x=[Date.now(),n,stilte()||!tvKlinkt()?1:0];_duw()}if(!tvKlinkt())klank(n);if(n==='win')feest()};
// works like new Audio(), but plays on the big screen when that has its sound on
class Speler extends EventTarget{
 constructor(){super();this.a=new Audio();this.n=0;this.op=this.bezig=this.ack=this.stuk=this.vers=false;this._s='';this._l='';Speler.een=this;for(const e of['playing','error'])this.a.addEventListener(e,()=>{if(!this.op)this.dispatchEvent(new Event(e))})}
 set preload(v){this.a.preload=v}
 get loop(){return this.a.loop}set loop(v){this.a.loop=v}
 get src(){return this._s}set src(u){this._s=u;this.vers=true;this.ack=this.stuk=false;if(tvKlinkt()&&!u.startsWith('data:')){this._stop();_st.m={n:0,src:u,loop:this.loop,aan:0};_duw()}else{this.op=false;this.a.src=this._l=u}}   // the screen can fetch it ahead
 get paused(){return this.op?!this.bezig:this.a.paused}
 get currentTime(){return this.op?+this.ack:this.a.currentTime}set currentTime(v){if(this.op)this.vers=true;else this.a.currentTime=v}
 get error(){return this.op?this.stuk||null:this.a.error}
 play(){
  if(!tvKlinkt()||this._s.startsWith('data:')){this._stop();this.op=false;if(this._l!==this._s)this.a.src=this._l=this._s;return this.a.play()}
  this.a.pause();this.op=this.bezig=true;if(this.vers||!this.n){this.n=Date.now();this.vers=this.ack=this.stuk=false}
  _st.m={n:this.n,src:this._s,loop:this.loop,aan:1};_duw();if(this.ack)return Promise.resolve();clearTimeout(this.w);this.laadt=false;this.w=setTimeout(()=>{if(this.laadt)this.w=setTimeout(()=>this._terug(),7000);else this._terug()},6000);return new Promise((ok,no)=>{this.ok=ok;this.no=no})}
 // the screen doesn't manage: play it here. Once can be bad luck, twice in a row is not. Only if that works, the screen is to blame and not the song
 _terug(){if(!this.op||this.ack)return;clearTimeout(this.w);const {ok,no}=this;this.op=this.bezig=false;_st.m={..._st.m,aan:0};_duw();this.a.src=this._l=this._s;
  this.a.play().then(()=>{Speler.mis++;Speler.weiger=Speler.mis>1;ok&&ok();_tvGast()},e=>{if(e.name==='NotAllowedError')Speler.weiger=true;no&&no(e)})}
 _stop(){clearTimeout(this.w);if(this.bezig){this.bezig=false;_st.m={..._st.m,aan:0};_duw();if(this.no&&!this.ack)this.no(new DOMException('','AbortError'))}}
 pause(){this.a.pause();this._stop()}
 hoor(d){if(d.klaar)Speler.mis=0;if(!this.op||d.m!==this.n)return;if(d.s==='laadt')this.laadt=true;else if(d.s==='speelt'&&!this.ack){this.ack=true;Speler.mis=0;clearTimeout(this.w);this.ok&&this.ok();this.dispatchEvent(new Event('playing'))}else if(d.s==='fout')this._terug()}
}
Speler.weiger=false;Speler.mis=0;
let _had=0;   // 0: no screen, 1: connected, 2: with sound
const _gezien=()=>{if(schermen().length)store('tv-gezien',Date.now())};if(TV)setInterval(_gezien,6e4);
function _tvGast(){const l=schermen();_gezien();for(const g of l)if(Speler.een)Speler.een.hoor(g.d);const e=document.getElementById('tvk');if(e){e.classList.toggle('aan',l.length>0);e.setAttribute('aria-label',l.length?'Verbonden met '+schermNaam():'Groot scherm niet gevonden');e.querySelector('span').textContent=l.length?'Verbonden met '+schermNaam():'Scherm niet gevonden'}
 const n=l.length?1+tvKlinkt():0;if(n!==_had){_had=n;dispatchEvent(new Event(n?'schermerbij':'schermweg'))}}
// sound switch and screen sign in the header of a game
{const h=document.querySelector('.app>header');if(h){const d=document.createElement('div'),p=new URL('scherm/',document.currentScript.src).href;d.className='knopjes';
 d.innerHTML=`<a id="tvk" href="${esc(p)}" aria-label="${TV?'Groot scherm niet gevonden':'Speel op een groot scherm'}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/></svg><span>${TV?'Scherm zoeken':'Groot scherm'}</span></a><button type="button" id="stil"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="g" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="s" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>`;h.append(d);
 const b=d.querySelector('#stil'),t=()=>{const s=stilte();b.classList.toggle('uit',s);b.setAttribute('aria-label',s?'Geluidseffecten aanzetten':'Geluidseffecten uitzetten')};b.addEventListener('click',()=>{store('stil',!stilte());t();klank('plop')});t()}}
