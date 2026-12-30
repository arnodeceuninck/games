// Sound effects, made on the spot: no files to load, so they also work offline.
const STIL='data:audio/wav;base64,'+btoa('RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0'+'\x80'.repeat(800));
let _ac=null;const _ctx=()=>{try{_ac=_ac||new AudioContext();if(_ac.state!=='running')_ac.resume().catch(()=>{})}catch(e){}return _ac};
// one note: frequency, start and length in seconds, volume, wave, frequency at the end
const _toon=(f,t,d,v=.15,w='triangle',tot=f)=>{const c=_ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+t;o.type=w;o.frequency.setValueAtTime(f,n);if(tot!==f)o.frequency.exponentialRampToValueAtTime(tot,n+d);
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(c.destination);o.start(n);o.stop(n+d+.02)};
const _ruis=(t,d,v=.2,f=900)=>{const c=_ctx();if(!c)return;const b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;
 const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=b;q.type='lowpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(c.destination);s.start(c.currentTime+t)};
const KLANK={
 tik(){_toon(1100,0,.045,.09,'square')},
 plop(){_toon(320,0,.11,.2,'sine',760)},
 bel(){_toon(988,0,.5,.16);_toon(1319,.09,.6,.14)},
 tel(){for(const i of[0,1,2])_toon(523,i*.7,.16,.16);_toon(1047,2.1,.5,.18)},
 start(){_toon(523,0,.12);_toon(784,.1,.3,.18)},
 goed(){_toon(659,0,.13);_toon(880,.1,.13);_toon(1319,.2,.4,.16)},
 fout(){_toon(233,0,.22,.13,'sawtooth',208);_toon(175,.2,.5,.13,'sawtooth',131)},
 mis(){_toon(440,0,.13,.14,'square',660);_toon(660,.13,.24,.14,'square',440)},
 land(){_toon(660,0,.3,.18);_toon(990,.05,.5,.1)},
 om(){for(const i of[0,.18,.36])_toon(196,i,.16,.2,'square');_toon(147,.54,.7,.2,'sawtooth')},
 onthul(){for(let i=0;i<9;i++)_ruis(i*.06,.07,.16,1800);_toon(523,.6,.5);_toon(659,.6,.5,.12);_toon(784,.6,.6,.12)},
 bom(){_ruis(0,1.3,.9,420);_toon(110,0,1.1,.3,'sine',32)},
 win(){[523,659,784,1047].forEach((f,i)=>_toon(f,i*.12,.2,.17));for(const f of[523,784,1047,1319])_toon(f,.52,1.1,.11);_ruis(.5,.6,.08,6000)}
};
const stilte=()=>load('stil',false)===true;
const klank=n=>{if(!stilte()&&KLANK[n])try{KLANK[n]()}catch(e){}};
// confetti, for a winner. Not for people who asked their phone for less motion
const _cf=new URL('confetti.js',document.currentScript.src).href;let _knal=null;
const feest=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const los=()=>{if(!_knal){const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9';document.body.append(c);_knal=confetti.create(c,{resize:true,useWorker:false})}
  const k=['#ffd23d','#4fd07f','#ab8bf5','#45b4f2','#ff6bae','#ffffff'],n=innerWidth>900?150:80;
  _knal({particleCount:n,angle:60,spread:65,startVelocity:innerHeight/13,origin:{x:0,y:.85},colors:k});_knal({particleCount:n,angle:120,spread:65,startVelocity:innerHeight/13,origin:{x:1,y:.85},colors:k})};
 if(window.confetti)return los();const s=document.createElement('script');s.src=_cf;s.onload=los;document.head.append(s)};
