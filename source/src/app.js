/* ===== shell: input, interface, quality, lifecycle ===== */
(()=>{
const $=i=>document.getElementById(i),stage=$('stage'),cg=$('gl'),c2=$('flat'),body=document.body,HASH=new URLSearchParams(location.hash.slice(1));
const S=createSim(),field=buildField(),strands=buildStrands(),snd=createSound();let R=null,glR=null,flR=null,why='';
/* renderer choice */
function useGL(){try{glR=createGL(cg,field,strands)}catch(e){glR=null;why=String(e.message||e).slice(0,200)}if(glR){R=glR;cg.hidden=false;c2.hidden=true}return!!glR}
function useFlat(w){why=w||why;flR=flR||createFlat(c2,field);if(flR){R=flR;c2.hidden=false;cg.hidden=true}else{body.classList.add('norender')}fit(true)}
/* quality */
const Q={mode:'auto',tier:'medium',scale:1,acc:0,n:0,good:0,wait:0,back:4,slow:0,changes:0},order=['low','medium','high'];
const coarse=matchMedia('(pointer:coarse)').matches;Q.tier=coarse||(navigator.hardwareConcurrency||4)<=4?'low':'medium';
function fit(force){const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight,dpr=Math.min(devicePixelRatio||1,3),T=TIERS[Q.tier];let k=Math.min(dpr,Math.sqrt(T.px/(w*h)))*(Q.mode==='auto'?Q.scale:1);if(R&&R.kind==='canvas2d')k=Math.min(dpr,Math.sqrt((Q.tier==='low'?.5e6:.9e6)/(w*h)));k=Math.max(k,Math.sqrt(.12e6/(w*h)));if(R)R.resize(Math.round(w*k),Math.round(h*k),T.lv);vA=vB=null;dirty=true}
function setQuality(m){Q.mode=m;Q.scale=1;Q.good=0;Q.back=4;Q.slow=0;if(m!=='auto')Q.tier=m;fit();ui()}
function adapt(ms){ // hysteresis: quick to yield, slow to ask again, slower after each refusal
 if(Q.mode!=='auto'||ms>1200)return;Q.acc+=ms;Q.n++;if(Q.n<(ms>60?8:40))return;const a=Q.acc/Q.n;Q.acc=Q.n=0;if(Q.wait>0){Q.wait--;return}const i=order.indexOf(Q.tier);
 if(a>21.5){Q.good=0;if(Q.raised){Q.back=Math.min(Q.back*2,64);Q.raised=false}if(Q.scale>.62)Q.scale*=a>40?.7:.86;else if(i>0){Q.tier=order[i-1];Q.scale=.9}else if(Q.scale>.4)Q.scale*=.8;else{if(a>180&&R.kind==='webgl2'&&++Q.slow>2){useFlat('graphics too slow for WebGL2');say('Simplified view for this device');}return}Q.changes++;Q.wait=1;fit()}
 else if(a<17.6){if(++Q.good>=Q.back){Q.good=0;Q.raised=true;if(Q.scale<.97)Q.scale=Math.min(1,Q.scale*1.14);else if(i<2){Q.tier=order[i+1];Q.scale=.75}else return;Q.changes++;Q.wait=1;fit()}}else Q.good=0}
/* frame loop: fixed steps, capped catch-up */
// what is drawn is blended between the last two steps, so motion is even on 75, 120 or 144 Hz screens as well as 60
let last=0,acc=0,dirty=true,manual=false,frames=[],raf=0,vA=null,vB=null;const tall=()=>!!R&&R.size[1]>R.size[0],
 blend=(a,b,k)=>{const o={};for(const q in b){const x=a[q],y=b[q];if(typeof y==='number')o[q]=x+(y-x)*k;else{const c=o[q]=[0,0,0];for(let i=0;i<3;i++)c[i]=x[i]+(y[i]-x[i])*k}}return o};
function frame(now){raf=0;if(document.hidden)return;raf=requestAnimationFrame(frame);const ms=last?now-last:16.7;last=now;if(manual)return;
 if(!S.paused){acc=Math.min(acc+ms/1000,.1);let n=0;while(acc>=DT){if(acc<2*DT)vA=S.view(tall());S.step();acc-=DT;n++}if(n)vB=S.view(tall());events();if(R&&R.kind)adapt(ms);frames.push(ms);if(frames.length>600)frames.shift();dirty=true}
 if(dirty)render(true);const v=curV;if(v)snd.update(S,v,now/1000);ui()}
let curV=null;function render(live){dirty=false;if(!R)return;if(!live||!vA||!vB)vA=vB=S.view(tall());curV=vA===vB?vB:blend(vA,vB,clamp(acc/DT,0,1));R.draw(curV,R.kind==='webgl2'?TIERS[Q.tier]:Q.tier)}
const wake=()=>{if(!raf&&!document.hidden){last=0;acc=0;raf=requestAnimationFrame(frame)}snd.running(!document.hidden&&!S.paused)};
document.addEventListener('visibilitychange',()=>{release();if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;snd.running(false)}else wake()});
addEventListener('resize',()=>fit());addEventListener('orientationchange',()=>fit());if(window.ResizeObserver)new ResizeObserver(()=>fit()).observe(stage);
cg.addEventListener('webglcontextlost',e=>{e.preventDefault();useFlat('context lost');say('Simplified view while graphics recover')});
cg.addEventListener('webglcontextrestored',()=>{if(useGL()){why='';fit();say('')}});
/* words: few, late, and gone again */
const cap=$('cap'),fin=$('final');let capT=0,capS='';function say(t,sec=6){if(t===capS)return;capS=t;if(t){cap.textContent=t;cap.classList.add('on');capT=S.t+sec}else cap.classList.remove('on')}
const said={};const once=(k,t,s)=>{if(!said[k]){said[k]=1;say(t,s)}};
function events(){for(const e of S.events.splice(0)){if(e==='discovered')once('d','A star is an equilibrium. This is what holds it.',9);if(e==='collapse')say('');if(e==='restored')say('Still whole. Still held.',7);if(e==='reset'){for(const k in said)delete said[k];say('')}if(e==='free'&&S.finalDone)once('f','Stay as long as you like.',7)}
 if(S.begun&&S.phase==='sky'&&S.pt>9)once('s',coarse?'Drag to look around':'Drag, or use the arrow keys, to look around',6);
 if(S.phase==='collapse'){if(S.ct>.8&&S.ct<4)say('In equilibrium',3.2);else if(S.ct>=5&&S.ct<8)say('The filament is withdrawn',3);else say('')}
 else if(capS&&S.t>capT)say('')}
/* interface state */
const show=(e,v)=>{if(e.hidden===!v)return;e.hidden=!v},txt=(e,t)=>{if(e.textContent!==t)e.textContent=t},attr=(e,a,v)=>{if(e.getAttribute(a)!==String(v))e.setAttribute(a,v)};let armed=false,shownP='';const ring=$('ring');
function ui(){const near=S.canReveal(),calm=S.phase==='ideal'||S.phase==='free',c=S.phase==='collapse',b=S.begun,wide=S.view_d>900;S.view_d=Math.exp(S.base.l+S.off.l);
 body.classList.toggle('begun',b);show($('title'),!b);
 const offer=b&&near&&(calm||S.phase==='sky'&&S.pt>66);show($('reveal'),offer&&!armed);txt($('hold'),S.reveal>.97?'REVEALED':S.toggle||S.hold?'REVEALING':'HOLD TO REVEAL');attr($('keep'),'aria-pressed',S.toggle);txt($('keep'),S.toggle?'Close':'Keep open');
 const p=S.reveal.toFixed(3);if(p!==shownP){shownP=p;$('hold').style.setProperty('--p',p);ring.style.setProperty('--p',p)}
 body.classList.toggle('open',S.reveal>.97);body.classList.toggle('lit',b&&(offer||c&&S.ct<8||armed||!!capS));body.classList.toggle('fall',c&&!S.veilDir);ring.classList.toggle('on',holds.has('p'));
 if(armed&&!S.canCollapse())armed=false;show($('col'),b&&S.canCollapse()&&!armed);show($('arm'),armed);show($('out'),b&&!armed&&S.discovered&&calm&&S.view_d<60);
 show($('back'),c&&S.ct>16&&!S.veilDir);show($('sim'),c);
 fin.classList.toggle('on',S.phase==='all'&&S.at>42&&S.at<57.5);
 attr($('bp'),'aria-pressed',S.paused);attr($('bp'),'aria-label',S.paused?'Resume':'Pause');attr($('bs'),'aria-pressed',snd.on);attr($('bs'),'aria-label',snd.on?'Mute sound':'Turn sound on');attr($('bm'),'aria-expanded',!$('panel').hidden);
 attr($('rm'),'aria-pressed',S.gentle);attr($('rt'),'aria-pressed',S.toggle);$('rt').disabled=!near;attr($('fr'),'aria-pressed',S.mode==='free');for(const q of['auto','low','medium','high'])attr($('q-'+q),'aria-pressed',Q.mode===q);for(const i of[0,1,2])$('v'+i).disabled=c;$('fr').disabled=c;$('sk').disabled=c||S.phase==='free';
 body.classList.toggle('paused',S.paused);if(c&&S.ct>8.5&&S.ct<15)body.classList.add('hush');else body.classList.remove('hush')}
const begin=s=>{S.begun=true;if(s)snd.enable();snd.running(!S.paused&&!document.hidden);ui();cg.focus({preventScroll:true});stage.focus({preventScroll:true})};
const pause=v=>{S.paused=v;release();if(!v)last=0;snd.running(!v&&!document.hidden);ui()};
const on=(i,f)=>$(i).addEventListener('click',e=>{f(e);ui();if(e.detail)stage.focus({preventScroll:true})});
on('b1',()=>begin(true));on('b0',()=>begin(false));on('bp',()=>pause(!S.paused));on('bs',()=>snd.on?snd.disable():(snd.enable(),snd.running(!S.paused&&!document.hidden)));
const panel=v=>{$('panel').hidden=!v;ui();if(v){$('panel').scrollTop=0;$(S.phase==='collapse'?'rm':'v0').focus()}};$('bm').addEventListener('click',()=>panel($('panel').hidden));on('px',()=>{panel(false);$('bm').focus()});
on('rm',()=>{S.gentle=!S.gentle;body.classList.toggle('gentle',S.gentle)});on('rt',()=>{S.toggle=!S.toggle});on('keep',()=>{S.toggle=!S.toggle});for(const q of['auto','low','medium','high'])on('q-'+q,()=>setQuality(q));
for(const i of[0,1,2])on('v'+i,()=>{S.begun=true;S.act('goto',i);panel(false)});on('fr',()=>{S.begun=true;S.act(S.mode==='free'?'guided':'free')});on('sk',()=>{S.begun=true;S.act('skip');panel(false)});on('rs',()=>{armed=false;S.act('reset');pause(false);panel(false)});
on('col',()=>{armed=true;say('');show($('arm'),true);setTimeout(()=>$('no').focus({preventScroll:true}))});$('no').addEventListener('click',()=>{armed=false;ui();stage.focus({preventScroll:true})});on('yes',()=>{armed=false;release();if(S.paused)pause(false);S.act('collapse')});on('out',()=>{S.act('outward')});on('back',()=>S.act('return'));
/* hold control, for pointer and keyboard alike */
let holds=new Set();const press=k=>{if(!S.paused&&S.begun&&S.canReveal()){holds.add(k);S.hold=true}},lift=k=>{holds.delete(k);S.hold=holds.size>0};function release(){holds.clear();S.hold=false;S.key.x=S.key.y=S.key.z=0;keys.clear();ptr.clear();clearTimeout(ht)}
const hb=$('hold');hb.addEventListener('pointerdown',e=>{e.preventDefault();try{hb.setPointerCapture(e.pointerId)}catch(_){}press('b')});for(const n of['pointerup','pointercancel','lostpointercapture'])hb.addEventListener(n,()=>lift('b'));hb.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();press('b')}});hb.addEventListener('keyup',()=>lift('b'));hb.addEventListener('blur',()=>lift('b'));hb.addEventListener('contextmenu',e=>e.preventDefault());
/* pointer: drag steers; a still press opens the star; the two can be combined once it is open */
const ptr=new Map();let ht=0,pinch=0;
stage.addEventListener('pointerdown',e=>{if(e.button>0)return;try{stage.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,m:0,t:e.timeStamp});if(!$('panel').hidden)panel(false);clearTimeout(ht);if(ptr.size===1)ht=setTimeout(()=>{const p=ptr.get(e.pointerId);if(p&&p.m<9){ring.style.translate=p.x+'px '+p.y+'px';press('p')}},170);else{lift('p');pinch=0}});
stage.addEventListener('pointermove',e=>{const s=Math.min(stage.clientWidth,stage.clientHeight);if(e.pointerType==='mouse')S.leanT=[(e.clientX/stage.clientWidth-.5)*2,(.5-e.clientY/stage.clientHeight)*2];const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.m+=Math.hypot(dx,dy);if(holds.has('p'))ring.style.translate=p.x+'px '+p.y+'px';if(p.m>12&&e.timeStamp-p.t<420){clearTimeout(ht);lift('p')} // judged by event time, so a busy device cannot mistake a drag for a hold
 if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)S.zoom(-Math.log(d/pinch)*3);pinch=d}else if(S.begun&&(p.m>6||S.hold))S.drag(dx/s,dy/s)});
for(const n of['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(n,e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;clearTimeout(ht);lift('p')});stage.addEventListener('contextmenu',e=>e.preventDefault());stage.addEventListener('wheel',e=>{e.preventDefault();if(S.begun)S.zoom(clamp(e.deltaY*(e.deltaMode?18:1),-120,120)*.0022)},{passive:false});
/* keys */
const keys=new Set(),K=(a,b)=>(keys.has(a)?1:0)-(keys.has(b)?1:0),axes=()=>{S.key.x=clamp(K('arrowright','arrowleft')+K('d','a'),-1,1);S.key.y=K('arrowup','arrowdown');S.key.z=clamp(K('s','w')+K('-','+')+K('_','='),-1,1)};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),inB=e.target.closest&&e.target.closest('button');if(k==='escape'){if(armed){armed=false;ui();stage.focus()}else if(!$('panel').hidden){panel(false);$('bm').focus()}return}
 if(k===' '){if(inB)return;e.preventDefault();if(!S.begun){if(!e.repeat)begin(true)}else if(!e.repeat)press('k');return}if(k==='enter'&&!inB&&!S.begun)return begin(true);if(e.repeat)return;if(k==='p')return pause(!S.paused);if(k==='m')return $('bs').click();
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','-','=','+','_'].includes(k)){if(k.startsWith('arrow'))e.preventDefault();if(S.begun){keys.add(k);axes()}}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k===' ')lift('k');keys.delete(k);axes()});addEventListener('blur',()=>release());
/* start */
const mq=matchMedia('(prefers-reduced-motion: reduce)'),mr=()=>{S.gentle=mq.matches;body.classList.toggle('gentle',S.gentle)};mr();mq.addEventListener&&mq.addEventListener('change',mr);
if(HASH.has('q')&&TIERS[HASH.get('q')])Q.tier=Q.mode=HASH.get('q');if(HASH.has('flat')||!useGL())useFlat(HASH.has('flat')?'requested':why||'WebGL2 unavailable');fit();ui();
window.STARSILK={S,Q,snd,frames,get R(){return R},get why(){return why},manual(v){manual=v},run(s){for(let i=0,n=Math.round(s*60);i<n;i++){S.step();events()}dirty=true;render();ui()},draw(){dirty=true;render();ui()},fit,setQuality,adapt};wake();
})();
