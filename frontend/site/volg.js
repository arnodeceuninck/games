// This phone joined through the big screen: when the one who leads opens another game, go there too.
{
const v=load('volg',null),hier=u=>u.origin===location.origin&&u.pathname===location.pathname,kamerIn=u=>(u.hash.match(/[A-Z]{8}/)||[''])[0],mee=r=>new URL('mee/#'+r,new URL('.',document.currentScript?document.currentScript.src:location.href)).href;
if(self===top&&v&&v.j&&Date.now()-v.t<432e5){const u=new URL(v.j,location.href),wacht=mee(v.r);
 if(hier(u)&&(location.hash||!u.pathname.includes('handjeklap'))){
  const L=meedoen(v.r,{stil:true,stand(s){if(!s||s.w)return;if(s.f==='weg'){store('volg',null);return}
   const als=(Array.isArray(s.als)?s.als:[]).find(x=>x[0]===L.merk),w=load('volg',v)||v;if(als)w.als=als[1];
   let n=null;try{n=s.j?new URL(s.j):null}catch(e){}if(n&&n.origin!==location.origin)n=null;
   if(!n){store('volg',{...w,j:null});location.replace(wacht);return}
   const zelfde=n.pathname===u.pathname&&kamerIn(n)===kamerIn(u);store('volg',{...w,j:n.href});if(zelfde)return;
   if(n.pathname===location.pathname){location.replace(n.href);location.reload()}else location.replace(n.href)}});
  L.send({naam:String(load('mijnnaam','')||'').trim().slice(0,20)});
 }}
}
