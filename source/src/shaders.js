/* ===== shaders ===== */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
uniform vec3 uC,uF,uR,uU;uniform vec2 uRes;uniform float uFoc,uT,uRev,uSr,uLum,uHole,uEmb,uInf,uExt,uD,uWide,uThr,uAft;uniform vec3 uNb,uTg;uniform vec4 uPl;uniform sampler3D uN;
const vec3 AZ0=vec3(.012,.055,.17),AZ1=vec3(.004,.235,.80),AZ2=vec3(.02,.56,1.),AZ3=vec3(.22,.86,1.),AZ4=vec3(.62,.95,1.);
float rv(){return smoothstep(.10,.96,uRev);}
// where the photosphere has opened to the observer: x open, y hot rim
vec2 aperture(vec3 n){float lim=1./max(uD,1.01),x=(dot(n,uC)/uD-lim)/(1.-lim);float a=texture(uN,n*.63+uT*.0012).r-.5,b=texture(uN,n*1.9-uT*.002).g-.5;
 float v=x+a*.34+b*.10-mix(1.34,.45,rv());return vec2(smoothstep(0.,.035,v),exp(-abs(v)*26.)*smoothstep(.10,.2,uRev));}
`;
const VS_TRI=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const FS_NOISE=`#version 300 es
precision highp float;uniform float uZ;out vec4 o;
uint H(uvec3 q){q=q*1664525u+1013904223u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;q^=q>>16u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;return q.x^q.y*7u^q.z*13u;}
vec3 h3(ivec3 p,int f,int s){p=((p%f)+f)%f;uint a=H(uvec3(p)+uvec3(s*131,s*17,s*59));return vec3(a&1023u,(a>>10)&1023u,(a>>20)&1023u)/1023.;}
float gn(vec3 p,int f,int s){p*=float(f);vec3 i=floor(p),q=p-i,u=q*q*q*(q*(q*6.-15.)+10.);ivec3 I=ivec3(i);
#define G(a) dot(h3(I+a,f,s)*2.-1.,q-vec3(a))
 return mix(mix(mix(G(ivec3(0)),G(ivec3(1,0,0)),u.x),mix(G(ivec3(0,1,0)),G(ivec3(1,1,0)),u.x),u.y),mix(mix(G(ivec3(0,0,1)),G(ivec3(1,0,1)),u.x),mix(G(ivec3(0,1,1)),G(ivec3(1)),u.x),u.y),u.z);}
float wo(vec3 p,int f,int s){p*=float(f);vec3 i=floor(p),q=p-i;float d=9.,e=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ivec3 g=ivec3(x,y,z);vec3 r=vec3(g)+h3(ivec3(i)+g,f,s)-q;float l=dot(r,r);if(l<d){e=d;d=l;}else e=min(e,l);}return clamp((sqrt(e)-sqrt(d))*1.5,0.,1.);}
void main(){vec3 p=vec3(gl_FragCoord.xy/64.,uZ);float a=gn(p,4,1)+.5*gn(p,8,2)+.27*gn(p,16,3),b=gn(p,5,4)+.55*gn(p,10,5)+.3*gn(p,20,6);
 float r1=1.-abs(gn(p,4,7))*2.1,r2=1.-abs(gn(p,9,8))*2.1;o=vec4(clamp(a*.62+.5,0.,1.),wo(p,9,9),clamp(b*.62+.5,0.,1.),clamp(r1*.65+r2*.35,0.,1.));}`;
/* the star, its corona, its interior, the world and its ring, the dark */
const FS_SCENE=HEAD+`
uniform int uInt;uniform vec3 uRingN;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 heat(float h){vec3 c=mix(vec3(.16,.016,.006),vec3(.80,.13,.030),smoothstep(0.,.30,h));c=mix(c,vec3(1.35,.46,.085),smoothstep(.24,.55,h));c=mix(c,vec3(1.75,.98,.34),smoothstep(.50,.80,h));return mix(c,vec3(2.5,1.95,1.22),smoothstep(.78,1.15,h));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 surf(vec3 n,vec3 rd,float px){vec3 p=n;p.xz=rot(uT*.006+uInf*uInf*2.2)*p.xz;
 vec3 w=texture(uN,p*.31+vec3(0,uT*.0011,0)).rgb-.5,w2=texture(uN,p*.97-vec3(uT*.0016,0,uT*.001)).brg-.5;vec3 q=p+w*.17+w2*.05;
 float big=texture(uN,q*.42+.3).r,act=smoothstep(.50,.74,texture(uN,p*.36+.61).b);
 vec4 m=texture(uN,q*1.35+vec3(uT*.0022,0,0));float fil=m.a;
 float d1=smoothstep(.012,.004,px),d2=smoothstep(.0042,.0014,px),d3=smoothstep(.0016,.0005,px);
 vec4 g1=texture(uN,q*2.3+vec3(0,uT*.0045,0));float cell=smoothstep(.0,.55,g1.g);
 float g2=mix(.55,smoothstep(.0,.40,texture(uN,q*6.7+(g1.rbr-.5)*.035-vec3(uT*.008,0,uT*.005)).g),d1);
 float g3=mix(.5,texture(uN,q*19.+(g1.brb-.5)*.08+vec3(uT*.017)).g*1.2,d2);
 float g4=mix(.5,texture(uN,q*71.-vec3(uT*.03)).b,d3);
 float g5=texture(uN,q*4.7-vec3(0,uT*.003,0)).b-.5,g6=texture(uN,q*11.+vec3(uT*.006,0,0)).r-.5;float h=.36+(big-.5)*1.05+(m.b-.5)*.50+g5*.42+g6*.34+(cell-.6)*.12+(g2-.55)*.20+(g3-.5)*.26+(g4-.5)*.22;
 h+=act*(.30*smoothstep(.70,.96,fil)+.10); // bright plage threads
 float spot=smoothstep(.70,.80,texture(uN,p*.52+.17).r);h=mix(h,h*.42+.03*fil,spot);
 h-=.26*smoothstep(.80,.97,texture(uN,q*.78+.4).a)*(1.-act); // long dark filaments lying on the disc
 float mu=max(dot(n,-rd),0.);h=h*mix(.62,1.10,pow(mu,.55))-.10*(1.-mu);
 vec3 c=heat(h)*mix(vec3(.52,.36,.30),vec3(1),pow(mu,.6));c+=vec3(1.0,.33,.10)*pow(1.-mu,5.)*.55;
 c=mix(c,c*vec3(.40,.35,.42),smoothstep(.10,.42,uRev)*.8);
 return c;}
vec3 inside(vec3 ro,vec3 rd,float t0,float t1,float j){ // interpretive section: heat outside, stillness within
 vec3 C=vec3(0);float T=1.,st=(t1-t0)/float(uInt),t=t0+st*(.2+.6*j);for(int i=0;i<uInt;i++){vec3 p=(ro+rd*t)/uSr;float r=length(p);vec3 n=p/max(r,1e-3);
  vec4 a=texture(uN,n*.85+vec3(0,r*.35-uT*.006,0)),b=texture(uN,p*1.15+vec3(uT*.003));
  float cut=dot(n,uC)/uD,conv=smoothstep(.80,1.0,r)*smoothstep(.62,.02,cut),pl=smoothstep(.40,.80,a.r*.6+b.b*.55);
  float ribs=smoothstep(.80,.97,texture(uN,n*1.55+r*.12).a);
  vec3 e=mix(vec3(.34,.030,.014),vec3(1.5,.46,.09),pl)*conv*(.05+1.5*pl*pl*pl);
  float sh=exp(-pow((r-.685)/.010,2.))*.42+exp(-pow((r-.47)/.008,2.))*.20+exp(-pow((r-.29)/.007,2.))*.16;
  float midr=smoothstep(.78,.55,r);e+=vec3(.006,.014,.046)*midr*(.3+1.5*b.r)+AZ1*midr*ribs*.20*smoothstep(.05,.5,r)+vec3(.11,.030,.040)*smoothstep(.5,.8,r)*smoothstep(.98,.8,r)*a.r*a.r;
  e+=mix(vec3(.55,.18,.10),vec3(.05,.20,.50),smoothstep(.70,.6,r))*sh;
  e+=vec3(1.5,.92,.46)*exp(-r*r/.010)*1.2+vec3(.10,.17,.46)*exp(-r*r/.085)*.42;
  float ex=(.5+3.2*conv*pl)*st;C+=T*e*st*1.55;T*=exp(-ex);t+=st;}
 vec3 n=normalize(ro+rd*t1);vec4 g=texture(uN,n*1.35);vec4 g2=texture(uN,n*4.1);float dp=1.-max(dot(n,rd),0.);C+=T*(vec3(.20,.026,.018)*(.10+1.3*g.r*g2.g)+vec3(.50,.11,.035)*smoothstep(.86,.985,g.a))*(.25+1.6*dp);return C;}
vec3 corona(vec3 ro,vec3 rd,float L,vec3 bn){float a=max(L/max(uSr,.02)-1.,0.),l=L;
 float s=texture(uN,bn*.52+vec3(uT*.0012)).r,s2=texture(uN,bn*1.55+vec3(0,uT*.002,0)+a*.03).a,s3=texture(uN,bn*4.2+a*.10-uT*.004).r;
 float str=pow(clamp(s*1.35,0.,1.3),2.2)*(.45+.9*s2*s2)*(.72+.56*s3);
 float f=.85*exp(-a*24.)+.27*exp(-a*6.2)*(.12+1.7*str)+.075*exp(-a*1.9)*str*str*1.4+.0035/(.25+a*a*.6);
 vec3 c=mix(vec3(1.5,.62,.24),vec3(.95,.34,.20),smoothstep(0.,.7,a))*f;c+=vec3(.30,.14,.20)*.07*exp(-a*1.1)*str;
 return c*uLum*mix(1.,.34,rv());}
vec3 prom(vec3 bn,float L){float e=L-1.;if(e<=0.||e>.40)return vec3(0); // arcs of plasma lifted off the limb
 float m=smoothstep(.47,.70,texture(uN,bn*.42+.21).b);if(m<=0.)return vec3(0);vec3 q=bn*(1.10+e*.55)+vec3(e*.25,e*.45-uT*.0016,uT*.0008),w=texture(uN,q*1.3).rgb-.5;
 float d=texture(uN,q*1.05+w*.13).a,d2=texture(uN,q*2.3+w*.2).a,f=texture(uN,q*7.+w*.7+vec3(0,uT*.004,0)).r,g=texture(uN,q*17.+w+vec3(0,uT*.009,0)).b;
 float v=(smoothstep(.74,.97,d)+.55*smoothstep(.80,.98,d2)*smoothstep(.22,.05,e))*(.15+1.5*f*g*1.7)*exp(-e*7.)*smoothstep(.40,.16,e)*smoothstep(0.,.012,e);
 return mix(vec3(1.7,.46,.20),vec3(1.0,.20,.15),smoothstep(0.,.25,e))*v*m*1.9*uLum*mix(1.,.45,rv());}
vec3 deep(vec3 d){float a=texture(uN,d*.40+.2).r,b=texture(uN,d*1.1+.6).b,c=texture(uN,d*2.9).r;vec3 q=vec3(.0011,.0016,.0040)+vec3(.0040,.0052,.0135)*pow(a,3.)*2.2*(.4+b);
 q+=vec3(.0105,.0056,.0082)*smoothstep(.48,.9,b)*a*(.5+c)*.8;q*=.45+1.1*smoothstep(.3,.75,c*.45+b*.55);float s=dot(d,uNb)+(a-.5)*.12,l=abs(dot(d,uTg)),g=exp(-s*s*34.)*(.35+.85*l*l);if(g>.004){float n1=texture(uN,d*1.7+.1).r,n2=texture(uN,d*4.3).b,n3=texture(uN,d*11.).r,du=smoothstep(.62,.95,texture(uN,d*1.25+.55).a*.7+n2*.38)*exp(-s*s*90.);q+=mix(vec3(.018,.022,.052),vec3(.062,.043,.036),clamp(g*1.3*n1*1.4,0.,1.))*g*(.25+1.7*n1*n2*1.6)*(.6+.8*n3)*(1.-.82*du)*(1.-uThr)*1.25;}return q;}
vec3 lens(vec3 d,out float sh){sh=1.;if(uHole<=0.)return d;vec3 c=-uC/uD;float m=dot(d,c);if(m<=0.)return d;vec3 p=d-c*m;float s=length(p),th=atan(s,m),te2=uHole*uHole*2.3/(uD*uD);float be=th-te2/max(th,1e-4);p/=max(s,1e-5);return normalize(c*cos(be)+p*sin(be));}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y);vec3 rd=normalize(uF*uFoc+uR*uv.x+uU*uv.y),ro=uC;float px=2./(uFoc*min(uRes.x,uRes.y));float j=h2(gl_FragCoord.xy+17.);
 float sh,tc=-dot(ro,rd);vec3 bv=ro+rd*tc;float L=length(bv);vec3 bn=bv/max(L,1e-4);vec3 col=deep(lens(rd,sh));
 vec3 S=normalize(-uPl.xyz);
 // the world
 float tp=1e9;if(uPl.w>.001){vec3 q=ro-uPl.xyz;float b=dot(q,rd),c=dot(q,q)-uPl.w*uPl.w,D=b*b-c;float pcl=sqrt(max(dot(q,q)-b*b,0.)),tcp=-b;
  float fw=smoothstep(.55,1.,dot(rd,S)),lt=uLum;float night=1.;
  if(D>0.&&-b>0.){tp=-b-sqrt(D);vec3 n=(q+rd*tp)/uPl.w;float nl=dot(n,S);vec3 nn=n;float far=smoothstep(.004,.03,px*tp/uPl.w);vec4 t=texture(uN,nn*.62+.3),t2=mix(texture(uN,nn*2.1+t.rgb*.2),vec4(.5),far);float lnd=smoothstep(.49,.56,t.r*.75+t2.r*.27);float cl=(1.-.45*far)*smoothstep(.50,.86,texture(uN,nn*vec3(.9,1.7,.9)+t2.rgb*.16+uT*.0004).b*.72+t2.b*.36);
   vec3 al=mix(vec3(.012,.032,.058),mix(vec3(.11,.075,.055),vec3(.15,.13,.12),t2.b),lnd);al=mix(al,vec3(.55,.56,.60),cl*.85);float day=smoothstep(-.09,.26,nl);
   float mu=max(dot(n,-rd),0.),rim=pow(1.-mu,3.2);vec3 lit=al*max(nl,0.)*vec3(1.35,1.10,.86)*.95+al*vec3(.9,.34,.14)*day*(1.-day)*1.3;
   vec3 at=mix(vec3(1.1,.44,.17),vec3(.17,.40,.80),smoothstep(-.10,.34,nl))*rim*smoothstep(-.30,.16,nl)*(1.4+3.2*fw);col=lit*lt+at*lt+vec3(.0007,.0011,.0022)*(1.+rim);}
  else if(tcp>0.){float e=(pcl-uPl.w)/uPl.w;if(e<.12){vec3 n=normalize(q+rd*tcp);float nl=dot(n,S);col+=lt*mix(vec3(1.3,.55,.22),vec3(.20,.45,.95),smoothstep(-.12,.32,nl))*exp(-e*75.)*smoothstep(-.34,.18,nl)*(.5+2.6*fw);}}
 }
 // the star
 float D=uSr*uSr-L*L,th=-1.;bool front=true;
 if(tc>0.){float cov=uSr>.012?clamp((uSr-L)/(px*tc)+.5,0.,1.):0.;if(cov>0.&&uD>uSr){D=max(D,0.);th=tc-sqrt(D);if(th<tp){vec3 bg=col;if(cov<1.&&uD<90.)bg+=corona(ro,rd,L,bn);vec3 n=(ro+rd*th)/uSr;float gl=mix(1.,2.6,smoothstep(.1,.85,uInf));vec2 ap=uRev>.1?aperture(n):vec2(0);vec3 c=ap.x<1.?surf(n,rd,px*th/uSr):vec3(0);c=mix(c,vec3(3.4,2.35,1.35),smoothstep(7.,34.,uD)*.9)*uLum*gl;
    if(uInf>0.)c*=mix(vec3(1),vec3(1.05,.42,.22),smoothstep(.80,.96,uInf));
    if(uRev>.1){if(ap.x>0.){vec3 in_=inside(ro,rd,th,tc+sqrt(D),j);c=mix(c,in_,ap.x);}c+=vec3(1.9,.72,.22)*ap.y*.9*uLum;}
    col=mix(bg,c,cov);}else front=false;}
  if(uD<90.&&front){vec3 q=vec3(0);if(tp>tc||L<uSr)q=corona(ro,rd,L,bn);if(uInf<=0.&&uD<40.)q+=prom(bn,L);
   if(th>0.)q=vec3(0);
   col+=q*(tp<tc?0.:1.);}
  // matter going in: long threads of light drawn to one point, no outward motion
  if(uInf>0.&&uAft<6.){float l=max(L,.02),re=mix(1.9,.42,uInf)*exp(-uAft*.9);vec3 k=bn;float tw=(uInf*1.5+uAft*.8)*.35/(l+.16);vec3 ax=-uC/uD;k=k*cos(tw)+cross(ax,k)*sin(tw);float lg=log(l)*.07+uInf*.55+uAft*.25;
   float f=texture(uN,k*2.2+ax*lg).r,f2=texture(uN,k*7.5+ax*(lg*1.6+.3)).b,f3=texture(uN,k*19.+ax*lg*2.5).r;float v=pow(clamp(f*.62+f2*.45+f3*.22-.22,0.,1.),2.6)*3.4*smoothstep(re,re*.35,l)*smoothstep(.02,.35,uInf);
   col+=mix(vec3(1.9,.80,.32),vec3(.85,.20,.09),smoothstep(.15,1.1,l/re))*v*1.1/(1.+l*1.6);}
  if(uHole>0.){float q=L/uHole;float ring=exp(-pow((q-1.045)/.028,2.))+.30*exp(-pow((q-1.13)/.09,2.));vec3 k=bn;float un=.55+.9*texture(uN,k*.7+uT*.004).r;col*=smoothstep(.985,1.03,q);col+=vec3(1.6,.70,.33)*ring*un*(uEmb*1.5+.045*smoothstep(0.,2.,uAft));}
 }
 // distant glare of a small bright disc
 if(uD>5.&&tp>uD*.98){float an=acos(clamp(dot(rd,-ro/uD),-1.,1.)),k=smoothstep(5.,30.,uD)*uLum*smoothstep(700.,90.,uD);col+=vec3(1.,.60,.31)*k*(.00042/(an*an+.0011)+.020*exp(-an*7.));}
 // ring of the world
 if(uPl.w>.001){vec3 q=ro-uPl.xyz;float dn=dot(rd,uRingN);if(abs(dn)>1e-4){float t=-dot(q,uRingN)/dn;if(t>0.&&t<tp&&!(th>0.&&t>th)){vec3 p=q+rd*t;float r=length(p)/uPl.w;if(r>1.42&&r<2.42){float x=(r-1.42);float b1=texture(uN,vec3(x*.62,.31,.5)).r,b2=texture(uN,vec3(x*2.7,.7,.2)).b,b3=texture(uN,vec3(x*9.,.2,.9)).r;
    float den=smoothstep(0.,.07,x)*smoothstep(1.,.86,x)*(.16+1.1*smoothstep(.36,.68,b1*.6+b2*.42))*(.65+.7*mix(.5,b3,smoothstep(.02,.004,px*t/uPl.w)))*(1.-.92*smoothstep(.028,.012,abs(x-.62)));
    float al=1.-exp(-den*.60/max(abs(dn),.10)*.5);vec3 pp=p;float sd=dot(pp,S),sc=length(pp-S*sd);float shd=sd<0.?smoothstep(uPl.w*.985,uPl.w*1.03,sc):1.;float ph=.22+1.5*pow(max(dot(rd,S),0.),5.);
    col=col*(1.-al*.85)+vec3(.78,.62,.47)*al*ph*shd*uLum*.42;}}}}
 o=vec4(max(col,0.),1);}`;
/* starsilk ribbon: silhouette, striation and palette follow the Compendium's canonical reference pages 1-4 */
const VS_RIB=HEAD+`
layout(location=0)in vec2 a;layout(location=1)in vec4 k;layout(location=2)in vec4 dj;uniform vec3 uAX,uE1,uE2;
out vec2 vUv;out vec3 vP;out float vS,vK,vTw,vW,vSeed;
vec3 core(float s){float k=smoothstep(.05,.75,abs(s)),a=k*(.21*sin(s*3.7+.2+uT*.05)+.022*sin(s*7.1-uT*.09)),b=k*.11*sin(s*3.1+1.9-uT*.05);return uAX*s*1.5+uE1*a+uE2*b;}
float gS;
vec3 cv(float x){ // x 0..1 along the material
 float sh=uExt*3.3;if(k.x<1.5){float s=x*2.-1.+sh;gS=s;vec3 c=core(s);if(k.x>.5){float an=s*2.9+k.w+uT*.04,r=(.10+.10*sin(s*3.1+k.w))*(1.-.5*exp(-s*s*14.))+.05;c+=(uE1*cos(an)+uE2*sin(an))*r;}return c;}
 vec3 A=dj.xyz*.955,B=core(dj.w+sh),M=mix(A,B,.48)*.92+uAX*sign(dj.w)*.10+cross(dj.xyz,uAX)*.20*sin(k.w);vec3 w=vec3(sin(x*7.+k.w+uT*.13),cos(x*6.+k.w*2.-uT*.1),sin(x*5.-k.w))*.035*sin(x*3.1416);
 gS=x;return mix(mix(A,M,x),mix(M,B,x),x)+w;}
void main(){float x=a.x;vec3 p=cv(x);float s=gS;vec3 q=cv(x+.003);vec3 T=normalize(q-p),V=normalize(uC-p),sd=normalize(cross(T,V)),nn=cross(sd,T);
 float big=k.x<.5?1.:0.;float tw=k.x<1.5?1.45*sin(s*6.2+.5+.12*sin(uT*.13)+k.w*.7)*smoothstep(.12,.42,abs(s)):.9*sin(x*9.+k.w);
 float w=k.z*(k.x<.5?mix(1.,.72,smoothstep(.2,1.,abs(s))):1.);if(k.x>1.5)w*=mix(1.,.55,x);
 p+=(sd*cos(tw)+nn*sin(tw))*a.y*w*.5;vP=p;vUv=vec2((k.x<1.5?x*3.:x*1.)/k.z,a.y);vS=s;vK=k.x;vTw=cos(tw);vW=w;vSeed=k.y;
 vec3 e=p-uC;float z=dot(e,uF);gl_Position=vec4(dot(e,uR)*uFoc*min(uRes.x,uRes.y)/uRes.x,dot(e,uU)*uFoc*min(uRes.x,uRes.y)/uRes.y,z*.9-.2,z);}`;
const FS_RIB=HEAD+`
in vec2 vUv;in vec3 vP;in float vS,vK,vTw,vW,vSeed;out vec4 o;
float h1(float n){return fract(sin(mod(n,1024.)*12.9898+vSeed*7.233)*43758.5453);}
float band(float x,float sc,float fill,float sl,float fw){float c=floor(x*sc),f=fract(x*sc),w=mix(.12,.85,h1(c+sl)),on=step(1.-fill,h1(c*1.37+sl*3.1)),e=fw*sc;return mix(on*(1.-smoothstep(w-e,w+e,f))*smoothstep(0.,max(e*2.,1e-4),f),fill*.48,smoothstep(.4,1.3,e));} // bars(), starsilkRibbon.ts, made filterable
float hair(float x,float v,float sc,float dens,float th,float sl,float fw){float y=x*sc,c=floor(y),f=y-c,h=h1(c+sl),on=step(h1(c*1.7+sl*3.),dens),e=max(fw*sc,1e-4),w=th*(.35+1.3*h1(c+sl*7.));
 float sg=floor(v*2.4+h*7.),br=step(.17,h1(c*3.3+sg*5.1+sl));float l=1.-smoothstep(w,w+e*1.3,abs(f-.2-.6*h));return mix(l*on*mix(.25,1.,br),dens*th*2.2,smoothstep(.45,1.4,e));}
void main(){float v=vUv.y,x=vUv.x+v*.10*vTw,fw=fwidth(vUv.x);float r=length(vP)/max(uSr,.01);
 float vis,under=0.;vec3 rd=normalize(vP-uC);float tc=-dot(uC,rd),L=length(uC+rd*tc);bool behind=dot(vP,uC)<0.;
 if(L<uSr){float th=tc-sqrt(uSr*uSr-L*L);vec3 n=(uC+rd*th)/uSr;float dp=distance(vP,uC);if(dp<th)vis=smoothstep(.45,.85,uRev);else{vis=aperture(n).x*smoothstep(.10,.40,uRev);float m=texture(uN,n*1.35+vec3(uT*.0022,0,0)).r*.6+texture(uN,n*4.7).b*.4;under=smoothstep(.10,.36,uRev)*(.14+.62*smoothstep(.40,.62,m))*smoothstep(1.,.80,L/uSr)*(1.-vis);if(uExt>0.||uInf>0.)under=0.;} // seen through the plasma before it opens
 if(uInf>0.&&dp>=th)vis=0.;}else vis=smoothstep(.45,.95,uRev);
 if(uExt>0.)vis=max(vis,smoothstep(1.,1.02,r)*step(.02,uExt));if(uExt>0.&&vK<1.5)vis*=smoothstep(0.,.10,(vS-uExt*3.3+1.)*.5);
 if(vK<1.5){float far=mix(1.02,3.4,smoothstep(.0,.35,uExt));vis*=1.-smoothstep(far*.72,far,abs(vS));}else{vis*=smoothstep(0.,.18,vS)*(1.-smoothstep(.80,1.,vS))*(1.-smoothstep(.02,.30,uExt));under*=.8*smoothstep(0.,.18,vS);}
 if(uPl.w>.001){vec3 q=uC-uPl.xyz;float b=dot(q,rd),D=b*b-dot(q,q)+uPl.w*uPl.w;if(D>0.&&-b-sqrt(D)>0.&&-b-sqrt(D)<distance(vP,uC))vis=0.;}
 if(vis+under<.004)discard;
 float ed=abs(v),fe=fwidth(v),cov=1.-smoothstep(1.-fe*1.5,1.,ed);
 float co=band(x,1.1,.5,1.,fw),mi=band(x,3.3,.5,11.,fw),fi=hair(x,v,10.,.72,.10,23.,fw),hr=hair(x,v,27.,.66,.12,37.,fw),db=hair(x,v,4.6,.85,.050,51.,fw),d2=hair(x+.03,v,4.6,.7,.036,51.,fw);
 float gr=.62+.38*(1.-v*v);
 float dn=.25+.75*co;vec3 c=mix(AZ0*.55,AZ1*.40,clamp(co*.5+mi*.4,0.,1.))*gr;
 c+=AZ2*(.62*fi+.34*hr)*dn+AZ3*.85*max(db,d2*.8)*(.35+.65*mi)+AZ4*db*fi*.6;
 float th=1.-smoothstep(0.,.03+fe,abs(ed-.36));c+=AZ2*th*.05;
 float eg=smoothstep(1.-max(.045,fe*1.9),1.-fe*.5,ed)*min(1.,.45+.045/max(fe,.02)*.6);c+=(AZ3*.80+AZ4*.25)*eg+AZ2*pow(ed,6.)*.16;
 float a=.93;if(vK>1.5){c=mix(AZ1,AZ3,.35+.65*max(fi,co))*(.45+.8*co);a=.55;}
 c*=mix(.50,1.15,abs(vTw))*mix(1.,.80,smoothstep(.0,1.5,abs(vS)));
 if(vK<1.5)c*=1.+.75*exp(-vS*vS*13.)*1.5*(1.-smoothstep(0.,.4,uExt)); // brightest where it holds the center
 c*=mix(1.18,.62,smoothstep(-.9,.9,(distance(vP,uC)-uD)));
 if(vK>.5&&vK<1.5)c*=.72;c=mix(c*1.25,c*vec3(.9,1.6,1.6)+AZ2*.32,under/(vis+under));a*=min(vis+under*.8,1.)*cov;o=vec4(c*a,a);}`;
/* stars, their threads, motes, unresolved light */
const VS_SPR=HEAD+`
layout(location=1)in vec4 p;layout(location=2)in vec4 c;layout(location=3)in vec4 x;uniform float uMode;out vec2 q;out vec4 vc;out float vk,vl;
bool hid(vec3 d,float m,vec3 ce,float r){vec3 e=uC-ce;float b=dot(e,d),D=b*b-dot(e,e)+r*r;return D>0.&&-b>0.&&-b-sqrt(D)<m&&-b-sqrt(D)>0.;}
vec2 pj(vec3 e){float z=dot(e,uF);return vec2(dot(e,uR),dot(e,uU))*uFoc/z;}
void main(){gl_Position=vec4(2,2,2,1);vec2 Q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=Q;float mr=min(uRes.x,uRes.y),pix=2./mr,un=mr/900.;vec3 e;float m;vec3 P=p.xyz;vk=p.w;vl=0.;
 if(p.w>1.5&&p.w<2.5){float l=length(P),k=clamp(uInf*1.5-.10*l,0.,1.);P*=1.-k*k*k;if(k>=1.||l*(1.-k*k*k)<uSr*1.01&&uInf>0.)return;}
 e=p.w>.5&&p.w<1.5?P*1e5:P-uC;m=length(e);vec3 d=e/m;if(gl_InstanceID==0&&uMode<1.5&&uD<60.)return;
 if(gl_InstanceID!=0&&uSr>.02&&hid(d,m,vec3(0),uSr))return;if(uPl.w>.001&&hid(d,m,uPl.xyz,uPl.w))return;
 if(uHole>0.&&m>uD){vec3 cd=-uC/uD;float mu=dot(d,cd);if(mu>0.){vec3 t=d-cd*mu;float s=length(t),be=atan(s,mu),te=uHole*1.517/uD,th=.5*(be+sqrt(be*be+4.*te*te));t/=max(s,1e-5);d=cd*cos(th)+t*sin(th);if(th<asin(min(uHole*1.03/uD,1.)))return;}}
 if(dot(d,uF)<.12)return;vec2 s=pj(d);vec2 asp=mr/uRes;
 if(uMode>1.5){ // threads: each star holds its own; none joins another
  float Y=float(gl_VertexID>>1)/8.*2.-1.;q=vec2(Q.x,Y);vec3 ax=normalize(x.xyz);vec2 s1=pj(e+ax*x.w*.5),s0=pj(e-ax*x.w*.5);vec2 dl=s1-s0;float ln=length(dl);if(ln<pix*2.||ln>1.6)return;dl/=ln;float h=c.w*37.,wd=max(pix*.75*un,ln*.030);vec2 pr=vec2(-dl.y,dl.x);
  gl_Position=vec4((mix(s0,s1,Y*.5+.5)+pr*(Q.x*wd*1.5*(.45+.55*abs(cos(Y*2.2+h)))+ln*.055*(sin(Y*2.8+h)-sin(h))*.55))*asp,0,1);float dm=smoothstep(26000.,7000.,m)*smoothstep(1.4,.25,ln);vc=vec4(ln/wd,wd/pix,h,uThr*dm*clamp(ln*mr/40.,.35,1.)*(gl_InstanceID==0?2.4:.55+.05*c.w));vk=9.;return;}
 float I,rp;
 if(p.w>2.5){float w=x.w/m;if(w>.75)return;I=c.w*.017*smoothstep(.6,.25,w)*uThr;rp=w*uFoc*1.15;}
 else if(p.w>1.5){I=c.w*.9*uLum/(1.+dot(P,P)*.05);I*=smoothstep(26.,9.,m);rp=pix*clamp(.010*c.w/m/pix*uFoc,.9*un,2.4*un)*1.7;float st=uInf*(1.-uInf)*4.;if(st>0.){vec2 o0=pj(-uC),dr=normalize(s-o0+1e-5);q=Q;gl_Position=vec4((s+dr*Q.y*rp*(1.+st*9.)+vec2(-dr.y,dr.x)*Q.x*rp)*asp,0,1);vc=vec4(c.rgb*I,1);return;}}
 else if(p.w>.5){I=c.w*1.15;rp=pix*un*(1.7+1.2*sqrt(c.w));}
 else{float f=c.w*mix(1.,1.7,uWide)*pow(3900./max(m,mix(2600.,900.,uThr)),1.15);if(gl_InstanceID==0)f*=.9*smoothstep(60.,520.,uD);I=min(f,gl_InstanceID==0?5.:14.)*.34;rp=pix*un*(1.7+1.7*pow(min(f,40.),.42))*(gl_InstanceID==0?1.55:1.);}
 float tk=1.+.10*sin(uT*(.7+fract(c.w*91.)*1.4)+c.w*300.)*(p.w<1.5?1.:0.);vc=vec4(c.rgb*I*tk,1);gl_Position=vec4((s+Q*rp)*asp,0,1);}`;
const FS_SPR=`#version 300 es
precision highp float;in vec2 q;in vec4 vc;in float vk,vl;out vec4 o;float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){if(vk>8.){float w=abs(q.x)*1.5,y=q.y*vc.x*1.7+vc.z,c=floor(y),wp=vc.y;float on=step(.45,h(c))*step(fract(y),.35+.6*h(c+9.)),b=mix(.62,.16+.95*on,smoothstep(1.6,3.6,wp)),e=smoothstep(1.,.35,abs(q.y));
  float ed=smoothstep(.72,.95,w)*smoothstep(1.2,1.,w)*smoothstep(2.5,5.,wp);vec3 k=mix(vec3(.01,.26,.85),vec3(.30,.88,1.),clamp(b+ed*.6,0.,1.));float a=(smoothstep(1.15,.75,w)*b+ed*.7+.06*exp(-w*w*2.))*e;o=vec4(k*a*vc.a,0);return;}
 float r=dot(q,q);if(r>1.)discard;float g=vk>2.5?pow(1.-r,2.2):exp(-r*9.)+.20*pow(1.-r,3.)*exp(-r*2.5);o=vec4(vc.rgb*g,0);}`;
const FS_DOWN=`#version 300 es
precision highp float;uniform sampler2D uS;uniform vec2 uP;uniform float uK;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*uP*2.;vec4 c=texture(uS,u)*4.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(uS,u+d*uP);}c/=8.;if(uK>.5)c.rgb=min(c.rgb,vec3(9.));o=c;}`;
const FS_UP=`#version 300 es
precision highp float;uniform sampler2D uS;uniform vec2 uP,uO;uniform float uK;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*uO;vec4 c=vec4(0);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(uS,u+d*uP*.75)*2.;c+=texture(uS,u+(i<2?vec2(d.x,0):vec2(0,d.x))*uP*1.5);}o=vec4(c.rgb/12.*uK,1);}`;
const FS_POST=`#version 300 es
precision highp float;uniform sampler2D uS,uB;uniform vec2 uRes;uniform float uT,uVeil,uBl,uExp;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tm(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/uRes;vec3 c=texture(uS,u).rgb+texture(uB,u).rgb*uBl;c*=uExp*(1.-uVeil);float l=dot(c,vec3(.3,.6,.1));
 c=tm(c*.80);c=pow(c,vec3(1./2.2));vec2 q=(u-.5)*vec2(min(uRes.x/uRes.y,1.25),min(uRes.y/uRes.x,1.25));c*=1.-.34*smoothstep(.25,.85,length(q));
 c+=(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)*(.016-.009*min(l,1.));o=vec4(c,1);}`;
