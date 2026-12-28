/* ===== WebGL2 renderer ===== */
const TIERS={low:{px:.62e6,int:16,stars:5600,puffs:90,lv:4,arch:10,sparks:120},medium:{px:1.35e6,int:22,stars:9600,puffs:150,lv:5,arch:20,sparks:300},high:{px:2.9e6,int:32,stars:14400,puffs:220,lv:6,arch:30,sparks:540}};
function createGL(cv,field,strands){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)return null;
 const hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');
 const IF=hdr?gl.RGBA16F:gl.RGBA8,TY=hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 const prog=(v,f)=>{const p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('shader: '+(gl.getShaderInfoLog(a)||'')+(gl.getShaderInfoLog(b)||'')+(gl.getProgramInfoLog(p)||''));gl.deleteShader(a);gl.deleteShader(b);
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i);u[q.name]=[gl.getUniformLocation(p,q.name),q.type]}
  return{p,u,use(o){gl.useProgram(p);for(const k in u){const v=o[k];if(v===undefined)continue;const[l,t]=u[k];t===gl.FLOAT?gl.uniform1f(l,v):t===gl.FLOAT_VEC2?gl.uniform2fv(l,v):t===gl.FLOAT_VEC3?gl.uniform3fv(l,v):t===gl.FLOAT_VEC4?gl.uniform4fv(l,v):gl.uniform1i(l,v)}}}};
 const P={noise:prog(VS_TRI,FS_NOISE),scene:prog(VS_TRI,FS_SCENE),rib:prog(VS_RIB,FS_RIB),spr:prog(VS_SPR,FS_SPR),loop:prog(VS_LOOP,FS_LOOP),spk:prog(VS_SPK,FS_SPK),down:prog(VS_TRI,FS_DOWN),up:prog(VS_TRI,FS_UP),post:prog(VS_TRI,FS_POST)};
 const empty=gl.createVertexArray();const tri=()=>{gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)};
 // noise volume, integer-hashed: identical on every GPU and tier
 const n3=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,n3);gl.texStorage3D(gl.TEXTURE_3D,1,IF,64,64,64);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_WRAP_R,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_3D,k,v);
 {const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,64,64);for(let i=0;i<64;i++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,n3,0,i);P.noise.use({uZ:(i+.5)/64});tri()}gl.deleteFramebuffer(f)}
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
 const at=(l,n,st,of,dv)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,of);gl.vertexAttribDivisor(l,dv)};
 const sv=d=>{const v=gl.createVertexArray();gl.bindVertexArray(v);buf(d);for(let i=0;i<3;i++)at(i+1,4,48,i*16,1);return v};const vS=sv(field.A),vP=sv(field.B),motes=sv(field.A.subarray(field.stars*12));
 const SG=300,ra=new Float32Array((SG+1)*4);for(let i=0;i<=SG;i++)ra.set([i/SG,-1,i/SG,1],i*4);const vR=gl.createVertexArray();gl.bindVertexArray(vR);buf(ra);at(0,2,8,0,0);buf(strands.A);at(1,4,32,0,1);at(2,4,32,16,1);
 let W=0,H=0,T=[];const dep=gl.createRenderbuffer();
 const target=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,IF,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
 const rn=(()=>{const a=[.30,.93,.22],n=Math.hypot(...a);return a.map(x=>x/n)})();
 const rip=v=>{if(!(v.rip>0&&v.rip<2.4))return[0,0,0,0];const e=v.C.map(x=>-x),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=d(e,v.F),m=Math.min(W,H);return z<=0?[0,0,0,0]:[.5+.5*d(e,v.R)*v.foc/z*m/W,.5+.5*d(e,v.U)*v.foc/z*m/H,v.rip*.62,.020*Math.exp(-v.rip*1.5)*sm(0,.12,v.rip)]};
 const R={kind:'webgl2',gl,hdr,resizes:0,get size(){return[W,H]},targets:()=>T.length,
  resize(w,h,lv){w=Math.max(2,w|0);h=Math.max(2,h|0);if(w===W&&h===H&&T.length===lv+1)return;for(const t of T){gl.deleteTexture(t.t);gl.deleteFramebuffer(t.f)}T=[];W=w;H=h;R.resizes++;cv.width=w;cv.height=h;T.push(target(w,h));gl.bindRenderbuffer(gl.RENDERBUFFER,dep);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dep);for(let i=0;i<lv;i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);T.push(target(w,h))}},
  draw(v,q){if(gl.isContextLost()||!T.length)return;const pf=1-v.planetFall,U={uC:v.C,uF:v.F,uR:v.R,uU:v.U,uRes:[W,H],uFoc:v.foc,uT:v.t%7200,uRev:v.reveal,uSr:v.sr,uLum:v.lum,uHole:v.hole,uEmb:v.ember,uInf:v.inf,uExt:v.ext,uD:v.d,uWide:v.wide,uThr:v.thread,uAft:v.after,uPl:[...PLANET.p.map(x=>x*pf),v.d>4000||pf<.02?0:PLANET.r*Math.pow(pf,.6)],uN:0,uRingN:rn,uNb:BAND.n,uTg:BAND.t,uAX:AX,uE1:E1,uE2:E2,uInt:q.int};
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,n3);gl.bindFramebuffer(gl.FRAMEBUFFER,T[0].f);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);P.scene.use(U);tri();
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const inst=(a,n,m)=>{P.spr.use({...U,uMode:m});gl.bindVertexArray(a);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,m===2?18:4,n)};
   if(v.thread>.002)inst(vP,q.puffs,0);inst(vS,Math.min(q.stars,field.stars),1);if(v.d<60)inst(motes,field.N-field.stars,0);if(v.thread>.002)inst(vS,THREADS,2);
   if(v.d<20&&v.inf<.6){P.loop.use({...U,uMn:q.arch});gl.bindVertexArray(empty);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,82,q.arch*8)}
   if((v.reveal>.12||v.ext>0)&&v.d<40&&v.ext<1){gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);P.rib.use(U);gl.bindVertexArray(vR);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SG+1)*2,strands.n);gl.disable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE)}
   if(v.d<16&&v.after<1){P.spk.use(U);gl.bindVertexArray(empty);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,v.inf>0?q.sparks*2:q.sparks)}
   gl.disable(gl.BLEND);for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);gl.bindTexture(gl.TEXTURE_2D,a.t);P.down.use({uS:0,uP:[1/a.w,1/a.h],uK:i===1?1:0});tri()}
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=T.length-1;i>1;i--){const a=T[i],b=T[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);gl.bindTexture(gl.TEXTURE_2D,a.t);P.up.use({uS:0,uP:[1/a.w,1/a.h],uO:[1/b.w,1/b.h],uK:.92});tri()}
   gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.bindTexture(gl.TEXTURE_2D,T[0].t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T[1].t);P.post.use({uS:0,uB:1,uRes:[W,H],uT:v.t%60,uVeil:v.veil,uBl:.30/T.length,uExp:1,uRip:rip(v)});tri();gl.activeTexture(gl.TEXTURE0)}};
 return R}
