const get=id=>document.getElementById(id);
const scope=get('scope'),c=scope.getContext('2d'),tau=2*Math.PI,base=110;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const initialPhase=.47;
let p=3,q=2,delta=.12,phase=initialPhase,plates=[],width=0,height=0,grid,frame=0,last=0,elapsed=0;
let audio=null,pair=null,muted=true,audioVersion=0;
function message(text){get('message').textContent=text;}
function repaintControls(){
  document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.p===p&&+b.dataset.q===q)));
  get('fine').value=Math.round(delta*100);get('freq').textContent=(delta<0?'−':'+')+Math.abs(delta).toFixed(2)+' Hz';
  document.querySelector('.knob').style.setProperty('--angle',delta*106+'deg');
  get('plates').textContent='MEM '+String(plates.length).padStart(2,'0')+' / 03';get('erase').disabled=!plates.length;
  get('readout').textContent=p+':'+q+'  ·  '+(base*p/q+delta).toFixed(2)+' Hz';
  get('sound').setAttribute('aria-pressed',String(!muted));get('sound').innerHTML='<i></i> '+(muted?'启用声音':'关闭声音');
}
function makeGrid(){
  grid=document.createElement('canvas');grid.width=Math.ceil(width);grid.height=Math.ceil(height);const x=grid.getContext('2d');
  const grad=x.createRadialGradient(width*.48,height*.45,0,width*.5,height*.5,width*.65);grad.addColorStop(0,'#284234');grad.addColorStop(.6,'#1c3229');grad.addColorStop(1,'#101b19');
  x.fillStyle=grad;x.fillRect(0,0,width,height);
  const sx=width*.094,sy=height*.108;
  for(let i=-5;i<=5;i++){const u=width*.5+i*sx;x.strokeStyle=i?'#67816940':'#8ba18475';x.lineWidth=1;x.beginPath();x.moveTo(u,height*.11);x.lineTo(u,height*.89);x.stroke();}
  for(let i=-3;i<=3;i++){const v=height*.5+i*sy;x.strokeStyle=i?'#67816940':'#8ba18475';x.beginPath();x.moveTo(width*.06,v);x.lineTo(width*.94,v);x.stroke();}
  x.fillStyle='#92a98a85';
  for(let i=-22;i<=22;i++){x.fillRect(width*.5+i*sx/5,height*.5-2,1,4);}
  for(let i=-16;i<=16;i++){x.fillRect(width*.5-2,height*.5+i*sy/5,4,1);}
  for(let y=0;y<height;y+=3){x.fillStyle='rgba(0,0,0,.045)';x.fillRect(0,y,width,1);}
}
function trace(a,b,ph,color,weight,glow=0,detune=0){
  const rx=width*.365,ry=height*.321;
  c.strokeStyle=color;c.lineWidth=weight;c.shadowBlur=glow;c.shadowColor='#aaf294';c.beginPath();
  const n=640;
  for(let i=0;i<=n;i++){const t=i/n*tau;const x=width*.5+rx*Math.sin(b*t);const y=height*.5+ry*Math.sin((a+detune*b/base)*t+ph);if(!i)c.moveTo(x,y);else c.lineTo(x,y);}
  c.stroke();c.shadowBlur=0;
}
function draw(){
  if(!grid)return;c.drawImage(grid,0,0,width,height);
  plates.forEach((s,i)=>trace(s.p,s.q,s.phase,['#eeb56c','#dba07f','#b99476'][i],1.15,0,s.delta));
  if(!motion.matches&&Math.abs(delta)>.005){for(let i=3;i>0;i--)trace(p,q,phase-i*.035*tau*delta,'rgba(140,212,142,'+(.13-i*.023)+')',2.7,0,delta);}
  trace(p,q,phase,'#aadd9360',4.1,5,delta);trace(p,q,phase,'#d5ffb8',1.45,2,delta);
}
function resize(){const rect=scope.getBoundingClientRect();width=rect.width;height=rect.height;const d=Math.min(2,devicePixelRatio||1);scope.width=Math.round(width*d);scope.height=Math.round(height*d);c.setTransform(d,0,0,d,0,0);makeGrid();draw();}
function phaseAt(t) {
  if (!pair) return phase;
  // Start the portrait at a shared carrier-cycle boundary, as on a triggered scope.
  const cycles = Math.floor(Math.max(0,t-pair.start)*base/pair.q);
  return (pair.phase + tau * pair.delta * cycles * pair.q / base) % tau;
}
function loop(now) {
  if (!last) last=now;
  const dt=Math.min(.15,(now-last)/1000);last=now;
  phase=pair ? phaseAt(audio.currentTime) : (phase+tau*delta*dt)%tau;
  elapsed+=dt;
  if(elapsed>=(motion.matches?.065:.028)){elapsed=0;draw();}
  frame=requestAnimationFrame(loop);
}
function releasePair(t) {
  if(!pair)return;
  const old=pair;pair=null;
  old.level.gain.cancelScheduledValues(t);
  old.level.gain.setTargetAtTime(0,t,.004);
  for(const voice of old.oscillators)voice.stop(t+.025);
}
function tune() {
  if(muted||!audio)return;
  const start=audio.currentTime+.005;
  phase=phaseAt(start);
  releasePair(start);
  const level=audio.createGain();
  level.gain.setValueAtTime(0,start);level.gain.linearRampToValueAtTime(.075,start+.012);
  level.connect(audio.destination);
  const oscillators=[audio.createOscillator(),audio.createOscillator()];
  const shifted=audio.createPeriodicWave(new Float32Array([0,Math.sin(phase)]),new Float32Array([0,Math.cos(phase)]),{disableNormalization:true});
  oscillators[0].frequency.value=base;
  oscillators[1].frequency.value=base*p/q+delta;
  oscillators[1].setPeriodicWave(shifted);
  let remaining=oscillators.length;
  oscillators.forEach((voice,i)=>{
    const pan=audio.createStereoPanner?.();
    if(pan){pan.pan.value=i?.52:-.52;voice.connect(pan).connect(level);}
    else voice.connect(level);
    voice.onended=()=>{voice.disconnect();pan?.disconnect();if(!--remaining)level.disconnect();};
    voice.start(start);
  });
  pair={oscillators,level,start,phase,delta,q};
}
function silence(){
  if(pair){phase=phaseAt(audio.currentTime);releasePair(audio.currentTime);}
  muted=true;
}
async function toggleAudio(){
  const version=++audioVersion;
  if(!muted){silence();repaintControls();return;}
  try{
    if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('unavailable');audio=new Audio();}
    await audio.resume();
    if(version!==audioVersion||document.hidden)return;
    muted=false;tune();repaintControls();
    message('两路正弦已启用。频比、频偏和初相同时决定声音与线谱。');
  }catch{silence();repaintControls();message('此浏览器无法启动音频，线谱仍可操作。');}
}
function reset(){
  audioVersion++;silence();p=3;q=2;delta=motion.matches?0:.12;phase=initialPhase;plates=[];
  repaintControls();draw();message('频偏越接近零，线谱开合越慢。留样最多保留三张。');
}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{p=+b.dataset.p;q=+b.dataset.q;tune();repaintControls();draw();});
function setOffset(value){delta=Math.max(-1.2,Math.min(1.2,Math.round(value*100)/100));tune();repaintControls();draw();}
get('fine').oninput=e=>setOffset(Number(e.target.value)/100);
const knob=document.querySelector('.knob');
let drag=null;
knob.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,value:delta};knob.setPointerCapture(e.pointerId);});
knob.addEventListener('pointermove',e=>{if(drag)setOffset(drag.value+(e.clientX-drag.x+drag.y-e.clientY)/110);});
knob.addEventListener('lostpointercapture',()=>drag=null);
get('zero').onclick=()=>{delta=0;tune();repaintControls();draw();message('频偏已归零。线谱会稳在此刻的相位。');};
get('hold').onclick=()=>{if(plates.length>=3)plates.shift();plates.push({p,q,phase,delta});repaintControls();draw();message('已截取一张琥珀色线谱。改动频比或让活线继续漂移，就能与它比较。');};
get('erase').onclick=()=>{plates=[];repaintControls();draw();message('已清除留样。');};get('reset').onclick=reset;get('sound').onclick=toggleAudio;
function pause(){cancelAnimationFrame(frame);last=0;if(audio){audioVersion++;silence();audio.suspend().catch(()=>{});repaintControls();}}
function resume(){cancelAnimationFrame(frame);last=0;frame=requestAnimationFrame(loop);}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',e=>{pause();if(!e.persisted&&audio){audio.close().catch(()=>{});audio=null;}});window.addEventListener('pageshow',resume);
motion.addEventListener('change',()=>{if(motion.matches)setOffset(0);});
new ResizeObserver(resize).observe(scope);window.artState=()=>({p,q,delta,phase:Number(phase.toFixed(4)),plates:plates.map(v=>({...v})),audible:!muted,audioState:audio?.state||'inactive',reduced:motion.matches});reset();resize();resume();
