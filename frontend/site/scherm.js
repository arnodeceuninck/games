// Optional big screen (tv/ on a laptop, TV or Chromecast). The phone that runs the game sends it what everybody may see.
// Music and sounds play there as long as that screen is connected and has its sound on; otherwise on this phone.
// a session whose screen has been gone for half an hour is over, so nobody stays a remote without knowing
const TV=(()=>{const k=load('kamer-tv',null);if(!(k&&k.aan))return null;if(Date.now()-Math.max(k.c||0,load('tv-gezien',0)||0)>18e5){store('kamer-tv',null);return null}const H=kamer('tv',{stil:true,gast:()=>_tvGast(),net:()=>_tvGast()});return H.K.aan?H:null})();
const schermen=()=>TV&&TV.up?TV.lijst().filter(g=>g.d.tv):[],tvKlinkt=()=>!Speler.weiger&&!load('muziekhier',false)&&schermen().some(g=>g.d.geluid);   // weiger: the screen said it could play, but didn't
const LAPTOP=matchMedia('(min-width:900px) and (hover:hover)').matches,DIT=LAPTOP?'deze laptop':'deze gsm';
const schermNaam=()=>{const g=schermen()[0];return g&&g.d.cast?'je Chromecast':'het grote scherm'};
// ends the session here and on the screen
async function loskoppelen(){if(!TV)return;const r=TV.r,k=TV.K.k;TV.K.aan=false;await Promise.race([_post(r+'/state',{k,s:{spel:'',f:'weg'}}).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);store('kamer-tv',null);store('tv-gezien',null);location.reload()}
let _st={spel:'',f:'wacht'},_vorig='';if(TV)TV.set(_st);const _duw=()=>{if(!TV)return;const j=JSON.stringify(_st);if(j!==_vorig){_vorig=j;TV.set({..._st})}};
const naarTv=(spel,x)=>{if(TV){_st={...x,spel,m:_st.m,x:_st.x};_duw()}};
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
