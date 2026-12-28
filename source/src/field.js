/* ===== seeded procedural geometry. One sky: the band seen in Act I is the river seen from outside in Act IV. ===== */
const fract=x=>x-Math.floor(x), h1=n=>fract(Math.sin((n%1024)*12.9898+78.233)*43758.5453);
// barcode lane from starsilkRibbon.ts (Starsilk-The-Living-All): cells of uneven width, each a bar of random thickness
const bars=(x,scale,fill,salt)=>{const y=x*scale,c=Math.floor(y),f=y-c,w=mix(.12,.85,h1(c+salt));return h1(c*1.37+salt*3.1)>=1-fill&&f<=w?1:0};
function riverAt(u){const x=9800*u,z=3000*(Math.sin(u*2.7+.5)-Math.sin(.5)),y=1500*Math.sin(u*2.1);const a=2.02+.72*Math.sin(u*2.9+.15);return{c:[x,y,z],b:[.18*Math.sin(u*3),Math.sin(a),-Math.cos(a)],w:1750+560*Math.cos(u*3.4+.6)}}
const THREADS=1500;
function buildField(){
 const r=rng(SEED),g=()=>{let s=0;for(let i=0;i<4;i++)s+=r();return(s-2)*1.0};
 const N=15000,A=new Float32Array(N*12);let n=0; // pos3,kind | rgb,lum | axis3,len
 const put=(p,k,c,l,ax,len)=>{A.set([...p,k,...c,l,...ax,len],n*12);n++};
 const warm=q=>q<.50?[1,.80,.58]:q<.72?[1,.66,.42]:q<.90?[1,.93,.84]:[.74,.84,1];
 put([0,0,0],0,[1,.80,.50],26,[.10,.985,-.14],430); // this star
 const river=()=>{let u,k=0;do{u=r()*2.2-1.1;k++}while(k<14&&!(bars(u*30,1,.62,3)||r()<.13));const q=riverAt(u);let v=g()*.52;const e=Math.abs(v)>.5?.6:1;v=clamp(v,-.75,.75);
  const th=170*g(),p=q.c.map((x,i)=>x+q.b[i]*q.w*v+(i===1?th*.6:th));return{p,q,e}};
 while(n<THREADS){const{p,q}=river();if(Math.hypot(...p)<620)continue;const L=2.2+10*Math.pow(r(),5);const j=()=>(r()-.5)*.10;put(p,0,warm(r()),L,[q.b[0]+j(),q.b[1]+j(),q.b[2]+j()],260+430*Math.pow(r(),1.6))}
 const rest=[];while(n+rest.length<11900){const{p,e}=river();if(Math.hypot(...p)<520)continue;rest.push([p,0,warm(r()),(.25+1.6*Math.pow(r(),4))*e,[0,0,0],0])}
 while(n+rest.length<14600){const z=r()*2-1,a=r()*6.28318,s=Math.sqrt(1-z*z);rest.push([[s*Math.cos(a),z,s*Math.sin(a)],1,warm(r()),.10+1.5*Math.pow(r(),9),[0,0,0],0])}
 // interleave so that a lower quality tier draws a prefix with the same composition
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}for(const q of rest)put(...q);
 const stars=n;
 while(n<N){const k=n%5;let p;if(k){const a=r()*6.283,d=1.9+3.6*Math.pow(r(),1.4);p=[Math.cos(a)*d,(r()-.5)*.24*d+.22*Math.cos(a)*d,Math.sin(a)*d]}else{const d=8+34*r();p=[d,(r()-.5)*5+1.2,(r()-.5)*7-1]}put(p,2,[1,.80,.62],.25+r(),[0,0,0],0)}
 // soft light of unresolved stars
 const M=220,B=new Float32Array(M*12);for(let i=0;i<M;i++){let u=(i+r())/M*2-1;const q=riverAt(u),v=g()*.4;const p=q.c.map((x,j)=>x+q.b[j]*q.w*v);const c=r()<.45?[.36,.42,.85]:r()<.6?[.85,.50,.36]:[.22,.46,.78];B.set([...p,3,...c,.35+r()*.65,0,0,0,520+620*r()],i*12)}
 return{A,N,stars,B,M};
}
/* the central filament and the fine strands that gather to it. Mirrored in GLSL (ribbon vertex shader). */
const AX=(()=>{const a=[.34,.93,-.12],n=Math.hypot(...a);return a.map(x=>x/n)})(),E1=(()=>{const n=Math.hypot(AX[0],AX[1]);return[AX[1]/n,-AX[0]/n,0]})(),E2=[AX[1]*E1[2]-AX[2]*E1[1],AX[2]*E1[0]-AX[0]*E1[2],AX[0]*E1[1]-AX[1]*E1[0]];
function coreCurve(s,t){const k=sm(.05,.75,Math.abs(s)),a=k*(.21*Math.sin(s*3.7+.2+t*.05)+.022*Math.sin(s*7.1-t*.09)),b=k*.11*Math.sin(s*3.1+1.9-t*.05);return AX.map((x,i)=>x*s*1.5+E1[i]*a+E2[i]*b)}
function buildStrands(){const r=rng(SEED+7),n=30,A=new Float32Array(n*8);const set=(i,...v)=>A.set(v,i*8); // kind,seed,width,phase | dir3, join
 set(0,0,3,.205,0,0,0,0,0);set(1,1,11,.050,.6,0,0,0,0);set(2,1,19,.034,3.5,0,0,0,0);
 for(let i=3;i<n;i++){const k=i-3,z=1-2*(k+.5)/(n-3),a=k*2.39996+r()*.5,s=Math.sqrt(1-z*z);set(i,2,23+i*7,.008+.014*r(),r()*6.28,s*Math.cos(a),z,s*Math.sin(a),(z>0?1:-1)*(.06+.5*r()))}return{A,n}}
const BAND=(()=>{const a=riverAt(-.01).c,b=riverAt(.01).c,t=b.map((x,i)=>x-a[i]),l=Math.hypot(...t),T=t.map(x=>x/l),B=riverAt(0).b,n=[T[1]*B[2]-T[2]*B[1],T[2]*B[0]-T[0]*B[2],T[0]*B[1]-T[1]*B[0]],m=Math.hypot(...n);return{t:T,n:n.map(x=>x/m)}})();
