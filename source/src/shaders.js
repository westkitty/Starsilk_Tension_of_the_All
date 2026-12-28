/* ===== shaders ===== */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
uniform vec3 uC,uF,uR,uU;uniform vec2 uRes;uniform float uFoc,uT,uRev,uSr,uLum,uHole,uEmb,uInf,uExt,uD,uWide,uThr,uAft;uniform vec3 uNb,uTg,uAX,uE1,uE2;uniform vec4 uPl;uniform sampler3D uN;
const vec3 AZ0=vec3(.012,.055,.17),AZ1=vec3(.004,.235,.80),AZ2=vec3(.02,.56,1.),AZ3=vec3(.22,.86,1.),AZ4=vec3(.62,.95,1.);
float rv(){return smoothstep(.10,.96,uRev);}
// where the photosphere has opened to the observer: x open, y hot rim. Ridged noise tears it into threads, not spots
vec2 aperture(vec3 n){float lim=1./max(uD,1.01),x=(dot(n,uC)/uD-lim)/(1.-lim);float a=texture(uN,n*.63+uT*.0012).r-.5,b=texture(uN,n*1.45-uT*.002).a-.5,c=texture(uN,n*5.3+uT*.004).r-.5;
 float v=x+a*.34+b*.13+c*.05-mix(1.36,.45,rv());return vec2(smoothstep(0.,.045,v),exp(-abs(v)*24.)*smoothstep(.10,.2,uRev));}
// the filament's centre line, shared by the ribbon, the light it sheds and the motes drawn to it
vec3 core(float s){float k=smoothstep(.05,.75,abs(s)),a=k*(.21*sin(s*3.7+.2+uT*.05)+.022*sin(s*7.1-uT*.09)),b=k*.11*sin(s*3.1+1.9-uT*.05);return uAX*s*1.5+uE1*a+uE2*b;}
// tension travelling inward along the silk
float pulse(float s){return pow(.5+.5*sin(abs(s)*8.+uT*1.15),18.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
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
vec3 inside(vec3 ro,vec3 rd,float t0,float t1,float L,float j){ // interpretive section: heat outside, stillness within
 vec3 C=vec3(0);float T=1.,st=(t1-t0)/float(uInt),t=t0+st*(.2+.6*j),silk=smoothstep(.2,.9,uRev)*(1.-uInf),TC=1.,tm=.5*(t0+t1);
 for(int i=0;i<uInt;i++){vec3 w=ro+rd*t,p=w/uSr;float r=length(p);vec3 n=p/max(r,1e-3);
  vec4 a=texture(uN,n*1.25+vec3(0,r*.22-uT*.006,0)),b=texture(uN,p*1.15+vec3(uT*.003));
  float cut=dot(n,uC)/uD,conv=smoothstep(.80,.985,r)*smoothstep(.34,-.25,cut),pl=smoothstep(.42,.80,a.r*.62+b.b*.5);
  vec3 e=mix(vec3(.30,.024,.012),vec3(1.5,.46,.09),pl)*conv*(.03+.85*pl*pl*pl);
  float mid=smoothstep(.86,.40,r),ray=smoothstep(.62,.97,a.a);
  e+=vec3(.004,.022,.105)*mid*(.16+2.1*b.r*b.r)+vec3(.050,.008,.026)*smoothstep(.45,.75,r)*smoothstep(.95,.75,r)*(.15+a.r*a.r);
  e+=mix(vec3(.09,.32,1.),vec3(1.1,.34,.12),smoothstep(.38,.80,r))*ray*ray*.62*exp(-r*2.6)*smoothstep(.05,.22,r); // shafts of light leaving the core
  float sh=exp(-pow((r-.69)/.007,2.))*.34+exp(-pow((r-.47)/.006,2.))*.18;e+=mix(vec3(.60,.18,.09),vec3(.05,.22,.55),smoothstep(.70,.6,r))*sh;
  float s=clamp(dot(w,uAX)/1.5,-1.,1.);vec3 q=w-core(s);float d2=dot(q,q),on=silk*smoothstep(-.02,.16,s+1.-uExt*3.3);
  e+=(AZ2*(.55+.7*pulse(s))*exp(-d2/.016)+AZ1*.40*exp(-d2/.075))*on; // the filament lights what surrounds it
  if(t<tm)TC=T;float ex=(.45+3.2*conv*pl)*st;C+=T*e*st*1.55;T*=exp(-ex);t+=st;}
 float c=L/uSr;c*=c;C+=TC*(vec3(1.7,1.15,.70)*exp(-c/.0022)+vec3(.42,.36,.55)*exp(-c/.013)*.55+vec3(.10,.17,.50)*exp(-c/.085)*.30)*(.35+.65*uRev);
 vec3 n=normalize(ro+rd*t1);vec4 g=texture(uN,n*1.35),k=texture(uN,n*2.7+(g.rbr-.5)*.10);float f=texture(uN,n*7.3).g,dp=1.-max(dot(n,rd),0.);
 float edge=1.-smoothstep(.0,.42,k.g),fine=1.-smoothstep(0.,.35,f);
 return C+T*(vec3(1.15,.27,.055)*edge*edge*(.012+2.1*dp*dp*dp)*(.25+1.2*g.r)+vec3(.30,.040,.016)*fine*(.03+.9*dp*dp)+vec3(.075,.008,.014)*(.2+1.1*g.r)*(.25+dp)+vec3(.9,.20,.05)*smoothstep(.86,.99,g.a)*(.05+dp*dp));}
vec3 corona(vec3 ro,vec3 rd,float L,vec3 bn){float a=max(L/max(uSr,.02)-1.,0.),l=L;
 float s=texture(uN,bn*.52+vec3(uT*.0012)).r,s2=texture(uN,bn*1.55+vec3(0,uT*.002,0)+a*.03).a,s3=texture(uN,bn*4.2+a*.10-uT*.004).r;
 float str=pow(clamp(s*1.38,0.,1.35),2.6)*(.30+1.25*s2*s2)*(.66+.68*s3);
 float f=.85*exp(-a*24.)+.27*exp(-a*6.2)*(.12+1.7*str)+.10*exp(-a*1.7)*str*str*1.4+.0035/(.25+a*a*.6);
 vec3 c=mix(vec3(1.5,.62,.24),vec3(.95,.34,.20),smoothstep(0.,.7,a))*f;c+=vec3(.30,.14,.20)*.07*exp(-a*1.1)*str;
 return c*uLum*mix(1.,.34,rv());}
vec3 prom(vec3 bn,float L){float e=L-1.;if(e<=0.||e>.40)return vec3(0); // spicules at the limb, then plasma lifted off it
 vec3 sp=vec3(0);if(e<.07){float a=texture(uN,bn*8.3+vec3(0,uT*.012,0)).a,b=texture(uN,bn*21.-vec3(uT*.03)).r;sp=vec3(1.9,.60,.20)*exp(-e*mix(260.,38.,a*a*b*1.6))*.55*uLum*mix(1.,.5,rv());}
 float m=smoothstep(.47,.70,texture(uN,bn*.42+.21).b);if(m<=0.)return sp;vec3 q=bn*(1.10+e*.55)+vec3(e*.25,e*.45-uT*.0016,uT*.0008),w=texture(uN,q*1.3).rgb-.5;
 float d=texture(uN,q*1.05+w*.13).a,d2=texture(uN,q*2.3+w*.2).a,f=texture(uN,q*7.+w*.7+vec3(0,uT*.004,0)).r,g=texture(uN,q*17.+w+vec3(0,uT*.009,0)).b;
 float v=(smoothstep(.74,.97,d)+.55*smoothstep(.80,.98,d2)*smoothstep(.22,.05,e))*(.15+1.5*f*g*1.7)*exp(-e*7.)*smoothstep(.40,.16,e)*smoothstep(0.,.012,e);
 return sp+mix(vec3(1.8,.52,.20),vec3(1.0,.18,.14),smoothstep(0.,.22,e))*v*m*1.35*uLum*mix(1.,.45,rv());}
vec3 deep(vec3 d){vec3 w=texture(uN,d*.55+.1).rgb-.5;vec4 A=texture(uN,d*.42+w*.28+.2),B=texture(uN,d*1.15+w*.42+.6);float c=texture(uN,d*3.1+w*.5).r;
 float m=smoothstep(.40,.74,A.r*.62+B.b*.38),wisp=smoothstep(.62,.98,B.a)*m,g=.30+1.5*c*c*2.;
 vec3 q=vec3(.0011,.0016,.0042)+mix(vec3(.0050,.0058,.0190),vec3(.0022,.0125,.0185),smoothstep(.42,.66,A.b))*m*g;
 q+=vec3(.0035,.0100,.0165)*wisp*wisp*(.2+c)+vec3(.020,.0078,.0110)*smoothstep(.52,.86,A.b)*m*g*.75;q*=1.-.62*smoothstep(.50,.74,B.r)*(1.-wisp);
 float s=dot(d,uNb)+(A.r-.5)*.14,l=abs(dot(d,uTg)),b=exp(-s*s*30.)*(.30+.95*l*l)*(1.-uThr);
 if(b>.004){float n1=texture(uN,d*1.7+w*.2+.1).r,n2=texture(uN,d*4.3).b,n3=texture(uN,d*11.).r,lane=smoothstep(.52,.86,texture(uN,d*1.25+w*.25+.55).a*.7+n2*.42)*exp(-s*s*70.);
  vec3 k=mix(vec3(.022,.030,.074),vec3(.098,.062,.044),clamp(exp(-s*s*110.)*(.5+n1),0.,1.));k=mix(k,vec3(.092,.034,.042),smoothstep(.54,.86,n2)*smoothstep(.42,.70,n1)*.6);
  q+=k*b*(.18+2.7*n1*n2)*(.55+.9*n3)*(1.-.90*lane)*1.25;}return q;}
vec3 lens(vec3 d,out float sh){sh=1.;if(uHole<=0.)return d;vec3 c=-uC/uD;float m=dot(d,c);if(m<=0.)return d;vec3 p=d-c*m;float s=length(p),th=atan(s,m),te2=uHole*uHole*2.3/(uD*uD);float be=th-te2/max(th,1e-4);p/=max(s,1e-5);return normalize(c*cos(be)+p*sin(be));}
// the ring's opacity and tint at radius r (in world radii)
vec2 ringD(float r,float fine){float x=r-1.42;if(x<0.||x>1.)return vec2(0);float b1=texture(uN,vec3(x*.62,.31,.5)).r,b2=texture(uN,vec3(x*2.7,.7,.2)).b,b3=fine>0.?mix(.5,texture(uN,vec3(x*9.,.2,.9)).r*.6+texture(uN,vec3(x*31.,.6,.4)).b*.4,fine):.5;
 return vec2(smoothstep(0.,.07,x)*smoothstep(1.,.86,x)*(.10+1.45*smoothstep(.36,.66,b1*.6+b2*.42))*(.35+1.3*b3)*(1.-.94*smoothstep(.028,.012,abs(x-.62)))*(1.-.7*smoothstep(.014,.006,abs(x-.27))),b2*.7+x*.45);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y);vec3 rd=normalize(uF*uFoc+uR*uv.x+uU*uv.y),ro=uC;float px=2./(uFoc*min(uRes.x,uRes.y));float j=h2(gl_FragCoord.xy+17.);
 float sh,tc=-dot(ro,rd);vec3 bv=ro+rd*tc;float L=length(bv);vec3 bn=bv/max(L,1e-4);
 float cov=tc>0.&&uSr>.012&&uD>uSr?clamp((uSr-L)/(px*tc)+.5,0.,1.):0.;vec3 col=vec3(0);if(cov<1.){col=deep(lens(rd,sh)); // nothing is spent on sky the star will cover
  if(uHole>0.){float q=L/uHole;col*=1.+uHole*3.3*(5.*exp(-pow((q-1.35)/.30,2.))+1.6*exp(-pow((q-2.1)/.8,2.)));}} // bent light gathers around the dark
 vec3 S=normalize(-uPl.xyz);
 // the world
 float tp=1e9;if(uPl.w>.001){vec3 q=ro-uPl.xyz;float b=dot(q,rd),c=dot(q,q)-uPl.w*uPl.w,D=b*b-c;float pcl=sqrt(max(dot(q,q)-b*b,0.)),tcp=-b;
  float fw=smoothstep(.55,1.,dot(rd,S)),lt=uLum;float night=1.;
  if(D>0.&&-b>0.){tp=-b-sqrt(D);vec3 n=(q+rd*tp)/uPl.w;float nl=dot(n,S);vec3 nn=n;float far=smoothstep(.004,.03,px*tp/uPl.w);vec4 t=texture(uN,nn*.62+.3),t2=mix(texture(uN,nn*2.1+t.rgb*.2),vec4(.5),far);float lnd=smoothstep(.49,.56,t.r*.75+t2.r*.27);float cl=(1.-.45*far)*smoothstep(.50,.86,texture(uN,nn*vec3(.9,1.7,.9)+t2.rgb*.16+uT*.0004).b*.72+t2.b*.36);
   vec3 al=mix(vec3(.012,.032,.058),mix(vec3(.11,.075,.055),vec3(.15,.13,.12),t2.b),lnd);al=mix(al,vec3(.55,.56,.60),cl*.85);float day=smoothstep(-.09,.26,nl);
   float mu=max(dot(n,-rd),0.),rim=pow(1.-mu,3.2);float rk=dot(S,uRingN),rt=-dot(n,uRingN)/rk,rs=rt>0.?1.-.80*smoothstep(.02,.85,ringD(length(n+S*rt),0.).x):1.;
   vec3 lit=al*max(nl,0.)*rs*vec3(1.35,1.10,.86)*1.15+al*vec3(.9,.34,.14)*day*(1.-day)*1.3;
   vec3 at=mix(vec3(1.1,.44,.17),vec3(.17,.40,.80),smoothstep(-.10,.34,nl))*rim*smoothstep(-.30,.16,nl)*(1.4+3.2*fw);col=lit*lt+at*lt+vec3(.0007,.0011,.0022)*(1.+rim)+al*vec3(.040,.027,.019)*lt*(.35+.65*smoothstep(.9,-.5,dot(n,uRingN)))
    +vec3(1.6,1.1,.7)*lt*rs*(1.-lnd)*(1.-cl)*pow(max(dot(reflect(rd,n),S),0.),70.)*.9;} // ringlight on the night side, the star on open water
  else if(tcp>0.){float e=(pcl-uPl.w)/uPl.w;if(e<.12){vec3 n=normalize(q+rd*tcp);float nl=dot(n,S);col+=lt*mix(vec3(1.3,.55,.22),vec3(.20,.45,.95),smoothstep(-.12,.32,nl))*(exp(-e*75.)+.16*exp(-e*22.))*smoothstep(-.34,.18,nl)*(.5+2.6*fw);}}
 }
 // the star
 float D=uSr*uSr-L*L,th=-1.;bool front=true;
 if(tc>0.){if(cov>0.){D=max(D,0.);th=tc-sqrt(D);if(th<tp){vec3 bg=col;if(cov<1.&&uD<90.)bg+=corona(ro,rd,L,bn);vec3 n=(ro+rd*th)/uSr;float gl=mix(1.,2.6,smoothstep(.1,.85,uInf));vec2 ap=uRev>.1?aperture(n):vec2(0);vec3 c=ap.x<1.?surf(n,rd,px*th/uSr):vec3(0);float mu=max(dot(n,-rd),0.);c=mix(c,mix(vec3(2.3,1.05,.38),vec3(4.6,3.3,2.0),pow(mu,.7)),smoothstep(7.,34.,uD)*.86)*uLum*gl;
    if(uInf>0.)c*=mix(vec3(1),vec3(1.05,.42,.22),smoothstep(.80,.96,uInf));
    if(uRev>.1){if(ap.x>0.){vec3 in_=inside(ro,rd,th,tc+sqrt(D),L,j);c=mix(c,in_,ap.x);}c+=vec3(2.2,.72,.16)*ap.y*ap.y*(.45+.75*sin(3.14159*rv()))*uLum;}
    col=mix(bg,c,cov);}else front=false;}
  if(uD<90.&&front){vec3 q=vec3(0);if(tp>tc||L<uSr)q=corona(ro,rd,L,bn);if(uInf<=0.&&uD<40.)q+=prom(bn,L);
   if(th>0.)q=vec3(0);
   col+=q*(tp<tc?0.:1.);}
  // matter going in: long threads of light drawn to one point, no outward motion
  if(uInf>0.&&uAft<6.){float l=max(L,.02),re=mix(1.9,.42,uInf)*exp(-uAft*.9);vec3 k=bn;float tw=(uInf*1.5+uAft*.8)*.35/(l+.16);vec3 ax=-uC/uD;k=k*cos(tw)+cross(ax,k)*sin(tw);float lg=log(l)*.07+uInf*.55+uAft*.25;
   float f=texture(uN,k*2.2+ax*lg).r,f2=texture(uN,k*7.5+ax*(lg*1.6+.3)).b,f3=texture(uN,k*19.+ax*lg*2.5).r;float v=pow(clamp(f*.62+f2*.45+f3*.22-.22,0.,1.),2.6)*3.4*smoothstep(re,re*.35,l)*smoothstep(.02,.35,uInf);
   col+=mix(vec3(1.9,.80,.32),vec3(.85,.20,.09),smoothstep(.15,1.1,l/re))*v*1.1/(1.+l*1.6);}
  if(uHole>0.){float q=L/uHole,dop=1.+.75*dot(bn,normalize(uR*.94+uU*.34)),un=.45+1.1*texture(uN,bn*.7+uT*.004).r; // one side approaches, and is brighter
   float ring=(exp(-pow((q-1.045)/.022,2.))+.34*exp(-pow((q-1.125)/.022,2.))*un+.28*exp(-pow((q-1.24)/.12,2.))*un)*dop;col*=smoothstep(.985,1.03,q);
   col+=vec3(1.7,.76,.36)*ring*(uEmb*1.7)+mix(vec3(.80,.66,.62),vec3(.50,.68,1.),smoothstep(.7,1.5,dop))*(exp(-pow((q-1.035)/.013,2.))*.17+.030*exp(-pow((q-1.12)/.05,2.))*un)*dop*smoothstep(0.,2.5,uAft);}
 }
 // distant glare of a small bright disc
 if(uD>5.&&tp>uD*.98){float an=acos(clamp(dot(rd,-ro/uD),-1.,1.)),k=smoothstep(5.,30.,uD)*uLum*smoothstep(700.,90.,uD);vec3 of=rd+ro/uD;float ry=0.;vec2 oq=vec2(dot(of,uR),dot(of,uU)),od=oq/max(length(oq),1e-4);
  if(an<.7&&k>.01)ry=smoothstep(.30,1.05,texture(uN,vec3(od*.9,uT*.006)).a*.62+texture(uN,vec3(od*2.7,.4-uT*.009)).b*.55);
  col+=vec3(1.,.60,.31)*k*(.00040/(an*an+.0011)+.020*exp(-an*7.)+ry*ry*ry*(.30*exp(-an*30.)+.034*exp(-an*8.)))+vec3(1.,.72,.48)*k*.032*exp(-abs(oq.y)*260.)*exp(-abs(oq.x)*7.);}
 // ring of the world
 if(uPl.w>.001){vec3 q=ro-uPl.xyz;float dn=dot(rd,uRingN);if(abs(dn)>1e-4){float t=-dot(q,uRingN)/dn;if(t>0.&&t<tp&&!(th>0.&&t>th)){vec3 p=q+rd*t;float r=length(p)/uPl.w;if(r>1.42&&r<2.42){float x=(r-1.42);vec2 rg=ringD(r,smoothstep(.02,.004,px*t/uPl.w));float den=rg.x;
    float al=1.-exp(-den*.60/max(abs(dn),.10)*.5);vec3 pp=p;float sd=dot(pp,S),sc=length(pp-S*sd);float shd=sd<0.?smoothstep(uPl.w*.985,uPl.w*1.03,sc):1.;float tw=max(dot(rd,-ro/uD),0.),ph=.16+.62*pow(max(dot(rd,S),0.),5.)+1.9*pow(tw,26.)+5.5*pow(tw,260.);
    col=col*(1.-al*.85)+mix(vec3(.92,.60,.38),vec3(.56,.60,.72),smoothstep(.30,.75,rg.y))*al*ph*shd*uLum*.40;}}}}
 o=vec4(max(col,0.),1);}`;
/* starsilk ribbon: silhouette, striation and palette follow the Compendium's canonical reference pages 1-4 */
const VS_RIB=HEAD+`
layout(location=0)in vec2 a;layout(location=1)in vec4 k;layout(location=2)in vec4 dj;
out vec2 vUv;out vec3 vP,vN;out float vS,vK,vTw,vW,vSeed;
float gS;
vec3 cv(float x){ // x 0..1 along the material
 float sh=uExt*3.3;if(k.x<1.5){float s=x*2.-1.+sh;gS=s;vec3 c=core(s);if(k.x>.5){float an=s*2.9+k.w+uT*.04,r=(.10+.10*sin(s*3.1+k.w))*(1.-.5*exp(-s*s*14.))+.05;c+=(uE1*cos(an)+uE2*sin(an))*r;}return c;}
 vec3 A=dj.xyz*.955,B=core(dj.w+sh),M=mix(A,B,.48)*.92+uAX*sign(dj.w)*.10+cross(dj.xyz,uAX)*.20*sin(k.w);vec3 w=vec3(sin(x*7.+k.w+uT*.13),cos(x*6.+k.w*2.-uT*.1),sin(x*5.-k.w))*.035*sin(x*3.1416);
 gS=x;return mix(mix(A,M,x),mix(M,B,x),x)+w;}
void main(){float x=a.x;vec3 p=cv(x);float s=gS;vec3 q=cv(x+.003);vec3 T=normalize(q-p),V=normalize(uC-p),sd=normalize(cross(T,V)),nn=cross(sd,T);
 float big=k.x<.5?1.:0.;float tw=k.x<1.5?1.45*sin(s*6.2+.5+.12*sin(uT*.13)+k.w*.7)*smoothstep(.12,.42,abs(s)):.9*sin(x*9.+k.w);
 float w=k.z*(k.x<.5?mix(1.,.72,smoothstep(.2,1.,abs(s))):1.);if(k.x>1.5)w*=mix(1.,.55,x);
 vec3 fl=sd*cos(tw)+nn*sin(tw);vN=cross(T,fl);p+=fl*a.y*w*.5;vP=p;vUv=vec2((k.x<1.5?x*3.:x*1.)/k.z,a.y);vS=s;vK=k.x;vTw=cos(tw);vW=w;vSeed=k.y;
 vec3 e=p-uC;float z=dot(e,uF);gl_Position=vec4(dot(e,uR)*uFoc*min(uRes.x,uRes.y)/uRes.x,dot(e,uU)*uFoc*min(uRes.x,uRes.y)/uRes.y,z*.9-.2,z);}`;
const FS_RIB=HEAD+`
in vec2 vUv;in vec3 vP,vN;in float vS,vK,vTw,vW,vSeed;out vec4 o;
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
 vec3 N=normalize(vN);float fc=abs(dot(N,rd)),pu=vK<1.5?pulse(vS):pow(.5+.5*sin(vS*7.-uT*1.15+vSeed),10.);
 if(vK<1.5){float lie=v-.75*sin(vS*4.3+uT*.21+vSeed);c+=(AZ2*.16+AZ4*.10)*exp(-lie*lie*7.)*(.35+co)*(1.-.5*fc); // light sliding over silk
  c*=1.+.05*sin(v*70.)*smoothstep(.09,.03,fe);c+=AZ3*pow(1.-fc,4.)*.35;}
 c+=c*pu*.85+AZ3*pu*eg*.25;float fr=(uRev-.16)*1.7,ig=exp(-pow((abs(vS)-fr)*7.,2.))*smoothstep(1.,.85,uRev);if(vK<1.5&&uExt<=0.)c+=(AZ4+vec3(.35,.15,.05))*ig*(.5+co); // it wakes from the centre outward
 if(uExt>0.&&vK<1.5){float tl=(vS-uExt*3.3+1.);c+=AZ4*exp(-tl*9.)*smoothstep(0.,.03,uExt)*.55;} // the trailing end burns brightest as it leaves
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
  float Y=float(gl_VertexID>>1)/8.*2.-1.;q=vec2(Q.x,Y);vec3 ax=normalize(x.xyz);ax=normalize(ax+.22*sin(P.zxy*.0011+vec3(0,2,4)));float lx=x.w*(gl_InstanceID==0?.62:.78);vec2 s1=pj(e+ax*lx),s0=pj(e-ax*lx);vec2 dl=s1-s0;float ln=length(dl);if(ln<pix*2.||ln>1.6)return;dl/=ln;float h=c.w*37.,wd=max(pix*.62*un,ln*.0125);vec2 pr=vec2(-dl.y,dl.x);
  gl_Position=vec4((mix(s0,s1,Y*.5+.5)+pr*(Q.x*wd*5.*(.50+.50*abs(cos(Y*2.2+h+uT*.05)))+ln*.050*(sin(Y*2.8+h+uT*.06)-sin(h+uT*.06))*.8))*asp,0,1);float dm=smoothstep(26000.,7000.,m)*smoothstep(1.4,.25,ln);vc=vec4(ln/wd,wd/pix,h,uThr*dm*clamp(ln*mr/40.,.35,1.)*(gl_InstanceID==0?5.:.30+.06*c.w)*(.75+1.5*pow(.5+.5*sin(P.x*.0012+P.y*.0005-uT*.42),8.)));vk=9.;vl=uT*.6+h;return;}
 float I,rp;
 if(p.w>2.5){float w=x.w/m;if(w>.75)return;I=c.w*.017*smoothstep(.6,.25,w)*uThr;rp=w*uFoc*1.15;}
 else if(p.w>1.5){I=c.w*.9*uLum/(1.+dot(P,P)*.05);I*=smoothstep(26.,9.,m);rp=pix*clamp(.010*c.w/m/pix*uFoc,.9*un,2.4*un)*1.7;float st=uInf*(1.-uInf)*4.;if(st>0.){vec2 o0=pj(-uC),dr=normalize(s-o0+1e-5);q=Q;gl_Position=vec4((s+dr*Q.y*rp*(1.+st*9.)+vec2(-dr.y,dr.x)*Q.x*rp)*asp,0,1);vc=vec4(c.rgb*I,1);return;}}
 else if(p.w>.5){I=c.w*1.15;rp=pix*un*(1.6+1.3*sqrt(c.w));if(c.w>1.05){vl=1.;rp*=3.4;}}
 else{float f=c.w*mix(1.,1.7,uWide)*pow(3900./max(m,mix(2600.,900.,uThr)),1.15);if(gl_InstanceID==0)f*=1.3*smoothstep(60.,520.,uD);float nr=(1.-uThr)*(gl_InstanceID==0?0.:1.);f=mix(f,.16*f*f*(.4+fract(c.w*57.)),nr); // from inside, the river is mostly faint stars and a few bright ones
  f*=1.+.9*uThr*pow(.5+.5*sin(P.x*.0012+P.y*.0005-uT*.42),8.);
  I=min(f,gl_InstanceID==0?5.:14.)*.34;rp=pix*un*(mix(1.7,1.35,nr)+1.7*pow(min(f,40.),.42))*(gl_InstanceID==0?1.55:1.);if(f>7.5||gl_InstanceID==0){vl=1.;rp*=gl_InstanceID==0?9.:2.4;}}
 float tk=1.+.10*sin(uT*(.7+fract(c.w*91.)*1.4)+c.w*300.)*(p.w<1.5?1.:0.);vec3 hue=mix(vec3(dot(c.rgb,vec3(.333))),c.rgb,p.w>2.5?1.:1.5);vc=vec4(max(hue,0.)*I*tk,p.w>2.5?fract(c.w*37.)*7.:rp/(pix*un));gl_Position=vec4((s+Q*rp)*asp,0,1);}`;
const FS_SPR=`#version 300 es
precision highp float;precision highp sampler3D;uniform sampler3D uN;uniform float uT;in vec2 q;in vec4 vc;in float vk,vl;out vec4 o;float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){if(vk>8.){float w=abs(q.x)*5.,y=q.y*vc.x*1.7+vc.z,c=floor(y),wp=vc.y;float on=step(.45,h(c))*step(fract(y),.35+.6*h(c+9.)),b=mix(.62,.16+.95*on,smoothstep(1.6,3.6,wp)),e=smoothstep(1.,.15,abs(q.y));e*=e;
  float ed=smoothstep(.72,.95,w)*smoothstep(1.2,1.,w)*smoothstep(2.5,5.,wp),pu=pow(.5+.5*sin(abs(q.y)*5.+vl),10.);vec3 k=mix(vec3(.01,.24,.86),vec3(.20,.78,1.),clamp(b*.7+ed*.6+exp(-q.y*q.y*9.)*.5+pu*.4,0.,1.));
  float a=(smoothstep(1.15,.70,w)*b*(1.+pu)+ed*.7)*e+(exp(-w*w*.55)-.001)*.13*e*smoothstep(5.,3.5,w);o=vec4(k*a*vc.a,0);return;} // a fine lit thread in a soft azure breath
 float r=dot(q,q);if(r>1.)discard;float f=1.-r,g;
 if(vk>2.5){vec4 n=texture(uN,vec3(q*.27+vc.a,vc.a*.37+uT*.0006));g=f*f*(.10+3.2*smoothstep(.38,.80,n.r*.62+n.b*.42));} // clouds with structure instead of round blurs
 else if(vl>.5){float k=min(vc.a*vc.a*.42,150.);vec2 a=abs(q);g=exp(-r*k)+.035*exp(-r*9.)*f+.13*f*(exp(-a.x*vc.a*2.6-a.y*4.5)+exp(-a.y*vc.a*2.6-a.x*4.5));} // the brightest few carry fine diffraction points
 else g=exp(-r*9.)+.20*f*f*f*exp(-r*2.5);o=vec4(vc.rgb*g,0);}`;
/* arches of plasma standing on the active regions, in true 3D so they turn with the star */
const VS_LOOP=HEAD+`
uniform float uMn;out vec3 vP;out vec2 q;out float vA,vI;float h(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
vec3 arch(vec3 c,vec3 e,vec3 f,float x,float w,float H,float of,float ln){float a=x*3.14159,s=sin(a);vec3 p=normalize(c+e*cos(a)*w+f*(of+ln*s*w))*(.997+pow(max(s,0.),.85)*H);p.xz=rot(-uT*.006-uInf*uInf*2.2)*p.xz;return p*uSr;}
void main(){gl_Position=vec4(2,2,2,1);float id=float(gl_InstanceID),g=floor(id/8.),k=id-g*8.,x=float(gl_VertexID>>1)/40.,y=float(gl_VertexID&1)*2.-1.;q=vec2(x,y);vI=id;
 float z=1.-2.*(g+.5)/uMn,a=g*2.39996+h(g)*.9,s=sqrt(1.-z*z);vec3 c=vec3(s*cos(a),z,s*sin(a));vA=smoothstep(.44,.62,texture(uN,c*.36+.61).b)*smoothstep(20.,11.,uD)*uLum*mix(1.,.40,rv())*(1.-smoothstep(.15,.6,uInf));if(vA<.01)return;
 vec3 t1=normalize(cross(c,vec3(.3,1.,.2))),t2=cross(c,t1);float o=h(g+9.)*6.283;vec3 e=t1*cos(o)+t2*sin(o),f=cross(c,e);
 float w=(.045+.075*h(g+3.))*(.55+.45*h(id+17.)),H=w*(.62+.55*h(g+31.))*(.80+.2*(k+1.)/8.)*(1.+.05*sin(uT*.21+id)),of=(k-3.5)*w*.27,ln=(h(g+5.)-.5)*.8;
 vec3 p=arch(c,e,f,x,w,H,of,ln),T=normalize(arch(c,e,f,x+.01,w,H,of,ln)-p),V=uC-p;float d=length(V);p+=normalize(cross(T,V))*y*max(.0038+.0040*h(id+7.),1.7*d/(uFoc*min(uRes.x,uRes.y)));vP=p;
 vec3 E=p-uC;float zz=dot(E,uF);if(zz<.05)return;gl_Position=vec4(dot(E,uR)*uFoc*min(uRes.x,uRes.y)/uRes.x,dot(E,uU)*uFoc*min(uRes.x,uRes.y)/uRes.y,0,zz);}`;
const FS_LOOP=HEAD+`
in vec3 vP;in vec2 q;in float vA,vI;out vec4 o;
void main(){vec3 rd=normalize(vP-uC);float tc=-dot(uC,rd),L=length(uC+rd*tc),dp=distance(vP,uC),on=1.;if(L<uSr){if(dp>tc-sqrt(uSr*uSr-L*L)+.004)discard;on=.24*(1.-aperture(normalize(uC+rd*(tc-sqrt(uSr*uSr-L*L)))).x*step(.1,uRev));}else if(dp>tc)on=.55;
 float fl=texture(uN,vec3(q.x*.9-uT*.022,vI*.371,.2)).r,f2=texture(uN,vec3(q.x*3.1-uT*.06,vI*.613,.7)).b,ft=abs(q.x*2.-1.);
 o=vec4(mix(vec3(1.7,.42,.15),vec3(2.2,1.15,.50),clamp(ft*ft+fl*fl-.2,0.,1.))*exp(-q.y*q.y*3.)*(1.-q.y*q.y)*(.05+2.6*fl*fl*(.2+1.3*f2))*(.25+.8*ft*ft)*smoothstep(1.,.72,ft)*vA*on*.70,0);}`;
/* sparks: every position is a function of time and index, so nothing is allocated, updated or left behind */
const VS_SPK=HEAD+`
out vec2 q;out vec4 vc;float h(float n){return fract(sin(n*12.9898+1.7)*43758.5453);}vec3 dir(float n){float z=h(n)*2.-1.,a=h(n+.37)*6.2832,s=sqrt(1.-z*z);return vec3(s*cos(a),z,s*sin(a));}
vec2 pj(vec3 e,float z){return vec2(dot(e,uR),dot(e,uU))*uFoc/z;}
float open(vec3 P){vec3 d=normalize(P-uC);float tc=-dot(uC,d),L=length(uC+d*tc);if(L>=uSr)return tc>distance(P,uC)?1.:.6;float th=tc-sqrt(uSr*uSr-L*L);return distance(P,uC)<th?1.:uRev>.1?aperture(normalize(uC+d*th)).x:0.;}
vec3 mote(float id,float u){vec3 D=dir(id)*.86;float s=(h(id+2.)*2.-1.)*.62,k=u*u*(3.-2.*u);vec3 c=core(s),r=D-c;float a=k*2.4;r=r*cos(a)+cross(uAX,r)*sin(a);return c+r*mix(1.,.035,k);} // gathered to the filament
vec3 ember(float id,float u){vec3 D=dir(id+400.),e=normalize(cross(D,dir(id+900.)));return normalize(D+e*u*.22)*(1.+4.*u*(1.-u)*(.03+.13*h(id+5.)*h(id+6.)))*uSr;} // thrown up, and pulled back
vec3 fall(float id,float t){vec3 D=dir(id+70.);D=normalize(D-uAX*dot(D,uAX)*.45);float k=clamp(t/(.7+2.5*h(id+8.)),0.,1.),r=(1.05+2.6*h(id+4.))*pow(1.-k,.62),a=.9*k*k+.22/(r+.18);vec3 b=cross(uAX,D);return(D*cos(a)+b*sin(a))*r;}
void main(){gl_Position=vec4(2,2,2,1);vec2 Q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=Q;float id=float(gl_InstanceID),k=mod(id,3.),a=0.,sz=.004;vec3 p,o,c;if(uD>16.)return;
 if(uInf>0.){float t=uInf*2.6+uAft;p=fall(id,t);o=fall(id,t-.055);float r=length(p);if(r<max(uSr*1.01,uHole*1.06)||t>3.4)return;{vec3 d=normalize(p-uC);if(length(uC-d*dot(uC,d))<uHole*1.05)return;}a=.75*smoothstep(0.,.25,uInf)*smoothstep(3.4,2.4,t)*1.5;c=mix(vec3(1.3,.36,.12),vec3(1.7,1.15,.75),smoothstep(1.4,.35,r));sz=.0045;}
 else if(k<1.){if(uRev<.25||uExt>.9)return;float u=fract(h(id)+uT*(.030+.035*h(id+1.)));p=mote(id,u);o=mote(id,max(u-.007,0.));a=sin(u*3.1416)*smoothstep(.25,.8,uRev)*(1.-uExt)*.95;c=mix(vec3(1.1,.46,.22),AZ3,smoothstep(.10,.42,u));sz=.0036;a*=open(p);}
 else{float u=fract(h(id)+uT*(.05+.06*h(id+1.)));p=ember(id,u);o=ember(id,max(u-.02,0.));a=pow(sin(u*3.1416),.6)*.62*uLum*mix(1.,.3,rv())*(.4+h(id+3.));c=mix(vec3(1.9,.85,.32),vec3(1.4,.30,.12),u);sz=.0034;vec3 d=normalize(p-uC);float tc=-dot(uC,d),L=length(uC+d*tc);if(L<uSr){if(distance(p,uC)>tc)return;a*=.35*(1.-smoothstep(.2,.6,uRev));}else if(distance(p,uC)>tc)a*=.6;}
 if(a<.004)return;vec3 e=p-uC,f=o-uC;float z=dot(e,uF),y=dot(f,uF);if(z<.1||y<.1)return;vec2 s=pj(e,z),t=pj(f,y),d=s-t;float l=length(d),mr=min(uRes.x,uRes.y),px=2./mr;d=l>1e-5?d/l:vec2(1,0);if(l>.35)t=s-d*.35;
 float w=max(sz*uFoc/z,1.5*px*max(mr/900.,.7));vc=vec4(c*a,l/w);q=vec2(Q.x,Q.y);gl_Position=vec4((mix(t,s,Q.y*.5+.5)+d*Q.y*w+vec2(-d.y,d.x)*Q.x*w)*mr/uRes,0,1);}`;
const FS_SPK=`#version 300 es
precision highp float;in vec2 q;in vec4 vc;out vec4 o;void main(){float n=vc.a*.5,y=q.y*(n+1.),e=max(abs(y)-n,0.),r=q.x*q.x+e*e;if(r>1.)discard;o=vec4(vc.rgb*exp(-r*5.)*(1.-r)*mix(1.,.5+.5*q.y,clamp(n,0.,1.)),0);}`;
const FS_DOWN=`#version 300 es
precision highp float;uniform sampler2D uS;uniform vec2 uP;uniform float uK;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*uP*2.;vec4 c=texture(uS,u)*4.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(uS,u+d*uP);}c/=8.;if(uK>.5)c.rgb=min(c.rgb,vec3(9.));o=c;}`;
const FS_UP=`#version 300 es
precision highp float;uniform sampler2D uS;uniform vec2 uP,uO;uniform float uK;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*uO;vec4 c=vec4(0);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(uS,u+d*uP*.75)*2.;c+=texture(uS,u+(i<2?vec2(d.x,0):vec2(0,d.x))*uP*1.5);}o=vec4(c.rgb/12.*uK,1);}`;
const FS_POST=`#version 300 es
precision highp float;uniform sampler2D uS,uB;uniform vec2 uRes;uniform float uT,uVeil,uBl,uExp;uniform vec4 uRip;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tm(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/uRes;
 if(uRip.w>0.){vec2 a=uRes/min(uRes.x,uRes.y),d=(u-uRip.xy)*a;float l=length(d),x=(l-uRip.z)*13.;u-=d/max(l,1e-3)/a*uRip.w*sin(x*2.2)*exp(-x*x);} // space itself settles; no light is added
 vec3 c=texture(uS,u).rgb+texture(uB,u).rgb*uBl;c*=uExp*(1.-uVeil);float l=dot(c,vec3(.3,.6,.1));
 c=tm(c*.82);c=pow(c,vec3(1./2.2));float y=dot(c,vec3(.3,.6,.1));c=mix(vec3(y),c,1.07)+vec3(-.010,.000,.014)*(1.-y)*(1.-y)*smoothstep(0.,.10,y)+vec3(.012,.003,-.012)*y;vec2 q=(u-.5)*vec2(min(uRes.x/uRes.y,1.25),min(uRes.y/uRes.x,1.25));c*=1.-.34*smoothstep(.25,.85,length(q));
 c+=(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)*(.016-.009*min(l,1.));o=vec4(c,1);}`;
