/* ===== deterministic time, state machine and camera. No DOM, no GL, no wall clock. ===== */
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},
 smoother=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10)};
function rng(seed){let a=seed>>>0||1;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}} // mulberry32, as in starsilkRibbon.ts
const DT=1/60, SKY_END=76, ALL_LEN=40, SEED=20261228;
const IDEAL={az:2.72,el:.10,l:Math.log(3.1),ly:0,lp:0,ro:0}, WIDE={az:4.32,el:.62,l:Math.log(8300),ly:0,lp:0,ro:0}, START={az:0,el:.015,l:Math.log(46),ly:-.115,lp:-.045,ro:0};
/* planet: placed from the opening camera so the star stands just clear of its limb */
const PLANET={p:[36.9,-.55,-2.62],r:2.15};
// guided approach: one continuous curve. gentle=true is the reduced-motion journey (no low pass, less swing); its timing is identical.
function skyPose(t,gentle){
 const go=smoother((t-11)/41), s=sm(38,54,t)*(1-sm(61,75,t)), set=smoother((t-58)/17);
 const l=mix(mix(START.l,Math.log(gentle?2.7:1.62),go),IDEAL.l,set)-.012*t/76*(1-go);
 return{az:.055*sm(4,26,t)+mix(0,IDEAL.az-.055-.30,smoother((t-16)/44))+.30*sm(52,75,t),
  el:START.el+.17*sm(9,24,t)*(1-sm(26,46,t))+(IDEAL.el-START.el)*sm(40,74,t), l,
  ly:START.ly*(1-sm(14,40,t))+(gentle?0:.10*s), lp:START.lp*(1-sm(14,36,t))+(gentle?0:.50*s), ro:gentle?0:-.10*s};
}
function allPose(t,gentle){const k=smoother(t/ALL_LEN),p={};for(const q in IDEAL)p[q]=mix(IDEAL[q],WIDE[q],q==='l'?k:smoother((t-4)/(ALL_LEN-4)));if(!gentle)p.ro=.05*sm(6,18,t)*(1-sm(24,40,t));return p}
function createSim(){
 const S={t:0,phase:'sky',mode:'guided',pt:0,ct:0,at:0,ft:0,reveal:0,hold:false,toggle:false,seen:0,discovered:false,collapsedOnce:false,returned:-1,finalDone:false,
  paused:false,begun:false,gentle:false,veil:0,veilDir:0,base:{...START},off:{az:0,el:0,l:0},vel:{az:0,el:0,l:0},key:{x:0,y:0,z:0},lean:[0,0],leanT:[0,0],glide:null,ripple:0,events:[],steps:0};
 const emit=e=>S.events.push(e);
 const dist=()=>Math.exp(S.base.l+S.off.l);
 const absorb=()=>{S.base={...S.base,az:S.base.az+S.off.az,el:S.base.el+S.off.el,l:S.base.l+S.off.l};S.off={az:0,el:0,l:0};S.vel={az:0,el:0,l:0}};
 function glideTo(to,dur,next){absorb();const f={...S.base};let d=(to.az-f.az)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;f.az=to.az-d;S.glide={from:f,to:{...to},t:0,dur,next};S.phase='glide'}
 const glideTime=to=>clamp(4+Math.abs(to.l-(S.base.l+S.off.l))*1.7,4,16)*(S.gentle?1.35:1);
 S.act=(a,v)=>{
  if(a==='collapse'){if(!S.canCollapse())return false;absorb();S.back=S.mode;S.phase='collapse';S.ct=0;S.toggle=false;S.hold=false;emit('collapse');return true}
  if(a==='return'){if(S.phase!=='collapse'||S.ct<14||S.veilDir)return false;S.veilDir=1;emit('return');return true}
  if(S.phase==='collapse')return false; // nothing else may interrupt or leave the demonstration half-applied
  if(a==='outward'){S.toggle=false;const go=()=>{S.phase='all';S.at=0;S.mode='guided';emit('outward')};
   const near=Math.abs(S.base.l+S.off.l-IDEAL.l)<.02&&Math.abs(S.off.az)+Math.abs(S.off.el)<.02&&S.phase==='ideal';if(near)go();else glideTo(IDEAL,Math.min(5,glideTime(IDEAL)),'all');return true}
  if(a==='goto'){S.toggle=false;const w=[START,IDEAL,WIDE][v];glideTo(w,glideTime(w),v===0?'sky':v===1?'ideal':'end');return true}
  if(a==='skip'){if(S.phase==='sky')glideTo(IDEAL,glideTime(IDEAL),'ideal');else if(S.phase==='all')glideTo(WIDE,glideTime(WIDE),'end');else if(S.phase==='ideal')return S.act('outward');else return false;return true}
  if(a==='free'){absorb();S.base.ly=S.base.lp=S.base.ro=0;S.freeFrom={ly:S.lk?S.lk[0]:0,lp:S.lk?S.lk[1]:0,ro:S.lk?S.lk[2]:0,t:0};S.mode='free';S.phase='free';S.glide=null;emit('free');return true}
  if(a==='guided'){S.mode='guided';const d=dist();return S.act('goto',d<900?1:2)}
  if(a==='reset'){const k={gentle:S.gentle,paused:false};Object.assign(S,{phase:'sky',mode:'guided',pt:0,ct:0,at:0,ft:0,t:0,reveal:0,hold:false,toggle:false,seen:0,discovered:false,collapsedOnce:false,returned:-1,finalDone:false,veil:1,veilDir:-1,base:{...START},off:{az:0,el:0,l:0},vel:{az:0,el:0,l:0},glide:null,steps:0,ripple:0,freeFrom:null},k);emit('reset');return true}
 };
 S.canReveal=()=>S.phase!=='collapse'&&dist()<9;
 S.canCollapse=()=>S.discovered&&(S.phase==='ideal'||S.phase==='free')&&!S.veilDir&&dist()<7;
 S.drag=(dx,dy)=>{if(S.paused)return;const k=S.phase==='sky'||S.phase==='all'||S.phase==='glide'?.45:1;S.vel.az-=dx*2.6*k;S.vel.el+=dy*2.2*k};
 S.zoom=d=>{if(!S.paused)S.vel.l+=d*(S.phase==='free'?1:.6)};
 S.step=()=>{
  if(S.paused)return;const dt=DT;S.t+=dt;S.steps++;
  if(S.phase==='sky'){if(S.begun)S.pt+=dt*.86;S.base=skyPose(S.pt,S.gentle);if(S.pt>=SKY_END){S.phase='ideal';S.base={...IDEAL};emit('ideal')}}
  else if(S.phase==='glide'){const g=S.glide;g.t+=dt;const k=smoother(g.t/g.dur);for(const q in g.to)S.base[q]=mix(g.from[q],g.to[q],k);
   if(g.t>=g.dur){S.base={...g.to};S.glide=null;const n=g.next;if(n==='sky'){S.phase='sky';S.pt=0;S.mode='guided'}else if(n==='all'){S.phase='all';S.at=0;S.mode='guided';emit('outward')}else if(n==='end'){S.phase='all';S.at=ALL_LEN;S.mode='guided'}else{S.phase='ideal';S.mode='guided';emit('ideal')}}}
  else if(S.phase==='all'){S.at+=dt;S.base=allPose(S.at,S.gentle);if(S.at>ALL_LEN+22){S.finalDone=true;absorb();S.phase='free';S.mode='free';S.freeFrom=null;emit('free')}}
  else if(S.phase==='collapse'){S.ct+=dt}
  if(S.freeFrom){const f=S.freeFrom;f.t+=dt/3;const k=1-smoother(f.t);S.base.ly=f.ly*k;S.base.lp=f.lp*k;S.base.ro=f.ro*k;if(f.t>=1)S.freeFrom=null}
  // damped steering
  const G=S.gentle?.5:1;S.vel.az+=S.key.x*dt*1.5*G;S.vel.el+=S.key.y*dt*1.2*G;S.vel.l+=S.key.z*dt*(S.phase==='free'?3.6:1.6)*G;
  const v=S.vel,o=S.off,lim=S.gentle?.45:1.1;v.az=clamp(v.az,-lim,lim);v.el=clamp(v.el,-lim,lim);v.l=clamp(v.l,-2.4*G,2.4*G);
  o.az+=v.az*dt;o.el+=v.el*dt;o.l+=v.l*dt;const dk=Math.exp(-dt*3.2);v.az*=dk;v.el*=dk;v.l*=dk;
  if(S.phase==='sky'||S.phase==='all'||S.phase==='glide'){const r=Math.exp(-dt*.22);o.az*=r;o.el*=r;o.l*=r;o.az=clamp(o.az,-.5,.5);o.el=clamp(o.el,-.4,.4);o.l=clamp(o.l,-.18,.35)}
  else if(S.phase!=='free'){o.l=clamp(o.l,-.42,.62)}
  // bounds: poles, photosphere, far edge
  const el=clamp(S.base.el+o.el,-1.3,1.3);o.el=el-S.base.el;const lo=Math.log(1.5),hi=Math.log(16000),l=clamp(S.base.l+o.l,lo,hi);if(l!==S.base.l+o.l){o.l=l-S.base.l;v.l=0}
  for(let i=0;i<2;i++)S.lean[i]+=((S.gentle?0:S.leanT[i])-S.lean[i])*dt*1.8;
  // reveal: a real, reversible parameter
  const want=S.phase==='collapse'?(S.ct<9?1:0):(S.hold||S.toggle)&&S.canReveal()?1:0;
  S.reveal=clamp(S.reveal+(want?dt/2.9:-dt/(S.phase==='collapse'?.5:2.1)),0,1);
  if(S.reveal>.93&&S.phase!=='collapse'){S.seen+=dt;if(S.seen>1.1&&!S.discovered){S.discovered=true;emit('discovered')}}
  if(S.veilDir){S.veil=clamp(S.veil+S.veilDir*dt/(S.veilDir>0?1.3:2.4),0,1);if(S.veilDir>0&&S.veil>=1){S.veilDir=-1;S.phase=S.back==='free'?'free':'ideal';S.ct=0;S.reveal=0;S.collapsedOnce=true;S.returned=S.t;emit('restored')}else if(S.veilDir<0&&S.veil<=0)S.veilDir=0}
 };
 // everything the renderers and the sound need, derived from state only
 S.view=(portrait)=>{
  const az=S.base.az+S.off.az+S.lean[0]*.07,el=clamp(S.base.el+S.off.el+S.lean[1]*.05,-1.33,1.33),d=Math.exp(S.base.l+S.off.l),ce=Math.cos(el);
  let ro=S.base.ro;const wide=sm(6.2,9.1,S.base.l+S.off.l);if(portrait)ro+=1.02*wide; // turn the river of stars to run down a tall screen
  const D=[Math.cos(az)*ce,Math.sin(el),Math.sin(az)*ce];let C=D.map(x=>x*d);
  const q=C.map((x,i)=>x-PLANET.p[i]),m=Math.hypot(...q),mn=PLANET.r*1.3;if(m<mn)C=q.map((x,i)=>PLANET.p[i]+x*mn/m); // never through the world
  const n=Math.hypot(...C);let F=C.map(x=>-x/n),R=[-F[2],0,F[0]];const rl=Math.hypot(...R);R=R.map(x=>x/rl);
  const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];let U=cr(R,F);
  const rot=(A,B,a)=>{const c=Math.cos(a),s=Math.sin(a);return[A.map((x,i)=>x*c+B[i]*s),B.map((x,i)=>x*c-A[i]*s)]};
  S.lk=[S.base.ly,S.base.lp,S.base.ro];[F,R]=rot(F,R,S.base.ly);[F,U]=rot(F,U,S.base.lp);[R,U]=rot(R,U,ro);
  const c=S.phase==='collapse'?S.ct:0;
  // the infall is felt in the frame: a fine tremor that grows with it and dies with the light. Reduced motion has none.
  if(c&&!S.gentle){const i=clamp((c-9)/2.6,0,1),k=.0042*sm(.15,1,i)*Math.exp(-Math.max(c-11.6,0)*3.2);if(k>1e-6){const x=k*(Math.sin(c*41)+.6*Math.sin(c*67+1)),y=k*(Math.sin(c*47+2)+.6*Math.sin(c*73));[F,R]=rot(F,R,x);[F,U]=rot(F,U,y)}}
  const ext=c?Math.pow(clamp((c-5)/4,0,1),2.1):0, inf=clamp((c-9)/2.6,0,1), fall=Math.pow(inf,2.4);
  return{C,F,R,U,d:n,foc:2.54,t:S.t,reveal:Math.max(S.reveal,S.returned>=0&&!c?.165*sm(1,9,S.t-S.returned)*(1-sm(6,20,n)):0),ext,inf,fall,
   sr:c?Math.max(1-fall,0):1, lum:c?1-sm(.88,.985,inf):1, hole:c?.30*sm(.86,1,inf):0, ember:c?sm(.9,1,inf)*Math.exp(-Math.max(c-11.6,0)*.30):0,
   after:c>11.6?c-11.6:0, rip:c>11.55&&!S.gentle?c-11.55:0, thread:sm(5.4,8.6,Math.log(n)), wide, veil:S.veil, planetFall:c?Math.pow(clamp((c-9.5)/3.4,0,1),3):0};
 };
 return S;
}
