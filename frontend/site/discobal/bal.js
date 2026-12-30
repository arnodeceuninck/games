// Draws the disco ball seen from above. ang: where the light points, win: chosen colour or -1, lamp: colour of the light, lab: words per colour
const BALKLEUR=[['Geel','#ffd23d'],['Groen','#4fd07f'],['Paars','#ab8bf5'],['Blauw','#45b4f2'],['Roze','#ff6bae']];   // clockwise from the top right, as on the board
// colour changes while the time runs: they slow down, and are never faster than about 2.5 a second
const balStappen=(win,secs)=>{const l=[];for(let t=0,i=win;t<secs;){l.push([t,i%5]);t+=.4+1.9*Math.pow(t/secs,1.4);i++}return l};
const tekenBal=(()=>{const TAU=Math.PI*2,DARK='#1c131f',COL=BALKLEUR;
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hash=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5;return x-Math.floor(x)};
const P=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];

return (g,W,H,{ang,win,lamp,lab})=>{
 if(!W)return;
 g.clearRect(0,0,W,H);g.save();g.translate(W/2,H/2);
 const R=Math.min(W-24,H-12)/2,rb=R*.44,sp=TAU/5;
 for(let i=0;i<5;i++){
  const on=win<0||win===i;
  g.beginPath();g.moveTo(0,0);g.arc(0,0,R,i*sp-Math.PI/2,(i+1)*sp-Math.PI/2);g.closePath();
  g.fillStyle=on?COL[i][1]:'#33253a';g.fill();g.strokeStyle=DARK;g.lineWidth=5;g.stroke();
 }
 // light beam, under the labels
 g.beginPath();g.moveTo(0,0);g.arc(0,0,R,ang-.09-Math.PI/2,ang+.09-Math.PI/2);g.closePath();
 g.fillStyle='rgba(255,255,255,.5)';g.fill();
 for(let i=0;i<5;i++){
  const on=win<0||win===i;
  const [x,y]=P((i+.5)*sp,R*.755),L=lab[i],fs=Math.max(13,R*.098);
  g.fillStyle=on?DARK:COL[i][1];g.font='800 '+fs+'px Lexend,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  L.forEach((s,j)=>g.fillText(s,x,y+(j-(L.length-1)/2)*fs*1.12));
 }
 // foot
 g.beginPath();g.arc(0,0,rb*1.17,0,TAU);g.fillStyle='#120b14';g.fill();
 // pointer
 g.beginPath();g.moveTo(...P(ang,rb*1.36));g.lineTo(...P(ang-.17,rb*1.02));g.lineTo(...P(ang+.17,rb*1.02));g.closePath();
 g.fillStyle='#fff';g.fill();
 // mirrored ball from above
 g.beginPath();g.arc(0,0,rb,0,TAU);g.fillStyle='#4b4552';g.fill();
 const tint=lamp?rgb(lamp):[214,210,224],lo=mix(tint,[38,30,44],.72),n=8;
 for(let r=0;r<n;r++){
  const f0=r/n*Math.PI/2,f1=(r+1)/n*Math.PI/2,r0=Math.sin(f0)*rb,r1=Math.sin(f1)*rb-.8,m=Math.max(6,Math.round(Math.sin((f0+f1)/2)*34)),fm=(f0+f1)/2;
  for(let j=0;j<m;j++){
   const a0=ang+j/m*TAU,a1=ang+(j+1)/m*TAU,am=(a0+a1)/2,gap=.7/Math.max(r1,1),h=hash(r,j);
   const nx=Math.sin(fm)*Math.sin(am),ny=-Math.sin(fm)*Math.cos(am),nz=Math.cos(fm);
   const l=Math.max(0,-.45*nx-.55*ny+.7*nz),glint=Math.pow(Math.max(0,Math.sin(am*3+h*TAU)),9)*.75;
   const v=Math.min(1,l*l*.75+h*.16),c=mix(mix(lo,tint,v),[255,255,255],Math.min(1,glint+Math.pow(l,9)*.7));
   g.beginPath();g.moveTo(...P(a0+gap,r0));g.lineTo(...P(a0+gap,r1));g.lineTo(...P(a1-gap,r1));g.lineTo(...P(a1-gap,r0));g.closePath();
   g.fillStyle='rgb('+c+')';g.fill();
  }
 }
 g.restore();
}
})();
