/* ===== sound: original synthesis, one fixed graph, built once on an intentional gesture ===== */
function createSound(){
 let cx=null,L={},n=0,last=-1,on=false,run=false;const A={get state(){return cx?cx.state:'none'},get nodes(){return n},get on(){return on},builds:0,levels:{}};
 const N=(k,o={})=>{const x=cx['create'+k]();n++;for(const q in o)x[q]&&x[q].setValueAtTime?x[q].value=o[q]:x[q]=o[q];return x};
 function build(){A.builds++;const r=rng(SEED+3),sr=cx.sampleRate;
  const buf=(sec,f)=>{const b=cx.createBuffer(2,sec*sr|0,sr);for(let c=0;c<2;c++)f(b.getChannelData(c),c);return b};
  const noise=buf(6,(d)=>{let a=0,b=0;const m=d.length,x=sr*.5|0;for(let i=0;i<m;i++){a+=(r()*2-1-a)*.03;b+=(a-b)*.25;d[i]=b*5}for(let i=0;i<x;i++){const k=i/x;d[i]=d[i]*k+d[m-x+i]*(1-k)}}); // crossfaded loop
  const room=buf(3.6,d=>{for(let i=0;i<d.length;i++)d[i]=(r()*2-1)*Math.pow(1-i/d.length,2.8)*.5});
  // the azure voice is struck in the same uneven spacing as the bars on the filament
  const tones=[587.3,880,1174.7,1318.5,1760,2349.3],code=buf(14,(d,c)=>{let x=0;for(let i=0;i<54;i++){x+=.06+.62*Math.pow(h1(i+31),2.4);if(x>12.4)break;const f=tones[Math.floor(h1(i*3.1+7)*6)]*(1+(c?.0012:-.0012)),v=(.05+.12*h1(i+77))*(c?h1(i+5):1-h1(i+5)*.8),s=x*sr|0,m=Math.min(d.length-s,1.5*sr|0);for(let j=0;j<m;j++){const t=j/sr;d[s+j]+=Math.sin(6.28318*f*t)*Math.exp(-t*4.2)*Math.min(1,t*180)*v+Math.sin(6.28318*f*2.76*t)*Math.exp(-t*11)*v*.22}}});
  const master=N('Gain',{gain:0}),comp=N('DynamicsCompressor',{threshold:-16,ratio:4}),cv=N('Convolver',{buffer:room}),wet=N('Gain',{gain:.55});master.connect(comp);comp.connect(cx.destination);cv.connect(wet);wet.connect(master);L.master=master.gain;
  const layer=(k,w)=>{const g=N('Gain',{gain:0});g.connect(master);if(w){const s=N('Gain',{gain:w});g.connect(s);s.connect(cv)}L[k]=g.gain;return g};
  const loop=(b,to,rate=1)=>{const s=N('BufferSource',{buffer:b,loop:true,playbackRate:rate});s.connect(to);s.start();return s},osc=(f,g,to,t='sine',det=0)=>{const o=N('Oscillator',{type:t,frequency:f,detune:det}),v=N('Gain',{gain:g});o.connect(v);v.connect(to);o.start();return[o,v]},lfo=(f,d,p)=>{const o=N('Oscillator',{frequency:f}),v=N('Gain',{gain:d});o.connect(v);v.connect(p);o.start()};
  const sp=layer('space',.5),f1=N('BiquadFilter',{type:'lowpass',frequency:260,Q:.3});f1.connect(sp);loop(noise,f1);lfo(.043,90,f1.frequency);for(const[f,g,d]of[[73.42,.10,0],[73.42,.09,6],[110,.05,-4],[164.8,.022,3]]){const[,v]=osc(f,g,sp,'sine',d);lfo(.03+f*.0004,g*.45,v.gain)}
  const st=layer('star',.35),f2=N('BiquadFilter',{type:'lowpass',frequency:240,Q:.5});L.starF=f2.frequency;f2.connect(st);for(const[f,g,d]of[[36.71,.30,0],[55,.16,4],[73.42,.13,-5],[110.2,.10,3],[146.8,.07,-3],[185,.045,2],[220,.04,-6]]){const[,v]=osc(f,g,f2,'triangle',d);lfo(.05+h1(f)*.09,g*.4,v.gain)}const f3=N('BiquadFilter',{type:'bandpass',frequency:120,Q:.6}),g3=N('Gain',{gain:1.1});f3.connect(g3);g3.connect(f2);loop(noise,f3,.7);
  const az=layer('azure',1.1);loop(code,az);for(const[f,g,d]of[[293.7,.020,0],[440,.014,5],[587.3,.012,-4],[880,.007,3]]){const[,v]=osc(f,g,az,'sine',d);lfo(.09+h1(f)*.1,g*.6,v.gain)}
  const fa=layer('fall',.6),[o]=osc(58,.5,fa);L.fallF=o.frequency;const f4=N('BiquadFilter',{type:'lowpass',frequency:150}),g4=N('Gain',{gain:1.2});f4.connect(g4);g4.connect(fa);loop(noise,f4,.45);
  const al=layer('all',.9);for(const[f,g,d]of[[146.8,.055,0],[220,.050,4],[293.7,.038,-5],[329.6,.030,3],[440,.022,-3],[659.3,.011,5]]){const[,v]=osc(f,g,al,'sine',d);lfo(.035+h1(f)*.06,g*.7,v.gain)}
 }
 A.enable=()=>{if(!cx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;try{cx=new C()}catch(e){return false}build()}on=true;A.sync(true);return true};
 A.disable=()=>{on=false;A.sync(true)};
 A.sync=f=>{if(!cx||!f)return;const want=on&&run;if(want&&cx.state!=='running')cx.resume();if(!want&&cx.state==='running')cx.suspend()};
 A.running=v=>{if(v!==run){run=v;A.sync(true)}};
 A.update=(S,v,now)=>{if(!cx||!on||!run||now-last<.11)return;last=now;const t=cx.currentTime,set=(k,x,tc)=>{A.levels[k]=x;L[k].setTargetAtTime(x,t,tc)};
  const fill=1-sm(.4,3.4,Math.log(v.d)),c=S.phase==='collapse',q=c?1-sm(.55,.98,v.inf):1,dread=c?1-.45*sm(5,9,S.ct):1,re=S.returned>=0?sm(0,7,S.t-S.returned):1,h=q*re*(1-v.veil);
  set('master',.62*(S.paused?0:1),.5);set('space',(.30+.22*(1-fill))*h*dread,c?.10:.9);set('star',(.02+.55*fill)*h*dread*(1-.35*v.reveal),c?.10:.7);set('starF',170+520*fill*(1-.4*v.reveal),.6);
  set('azure',(c?Math.max(0,1-v.ext*1.4)*.8:S.reveal>.1||S.reveal>0&&S.hold?.25+.75*S.reveal:0)*h*.62,c?.25:.35);set('all',.55*v.thread*h,1.2);
  set('fall',c&&v.inf>0&&v.inf<.9?.55*sm(0,.5,v.inf):0,v.inf>=.9?.05:.2);set('fallF',c?58-34*v.inf:58,.15)};
 return A}
