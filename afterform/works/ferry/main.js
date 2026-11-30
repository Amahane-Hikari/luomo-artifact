import {makeHarbor,waterGlints} from './harbor.js';
const canvas=document.querySelector('#sea'), c=canvas.getContext('2d');
const by=id=>document.getElementById(id);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const cursor={x:.5,z:.55};let keyboard=false;
const startL={x:-.035,z:.7},startR={x:1.04,z:.31};
let marks=[],boats=[],launchCount=0,backup,last=0,time=0,nextFrame=0,w=1,h=1,dpr=1,loop=0;
const demoCourse=[startL,{x:.26,z:.48},{x:.61,z:.59},startR];
function project(p){return {x:p.x*w,y:h*(.443+.548*Math.pow(p.z,1.55))};}
function route(points,demo=false){
  const segments=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,(p.z-points[i].z)*.7));
  return {points:points.map(p=>({...p})),segments,total:segments.reduce((a,b)=>a+b,0),travel:0,wake:[],demo,lastWake:-1,retired:false};
}
function location(b){
  let remain=Math.min(b.travel,b.total);
  for(let i=0;i<b.segments.length;i++){
    if(remain<=b.segments[i]||i===b.segments.length-1){const a=b.points[i],n=b.points[i+1],u=Math.min(1,remain/(b.segments[i]||1));return {x:a.x+(n.x-a.x)*u,z:a.z+(n.z-a.z)*u,dx:n.x-a.x,dz:n.z-a.z};}
    remain-=b.segments[i];
  }
}
function status(msg=''){
  by('status').textContent=msg||('待航 '+marks.length+' / 6 标　·　已发 '+launchCount+' 班');
  by('undo').disabled=!marks.length;by('sail').disabled=!marks.length;
}
function add(point){
  if(marks.length>=6){status('本航路已有六标，请先放渡或撤标。');return;}
  marks.push({...point});status();
}
function send(){
  if(!marks.length)return;
  const rightward=launchCount%2===0;
  const b=route([rightward?startL:startR,...marks,rightward?startR:startL]);b.id=++launchCount;
  boats.push(b);if(boats.length>12)boats.shift();marks=[];status();
}
function reset(){
  const demo=route(demoCourse,true);demo.travel=.45;boats=[demo];marks=[];launchCount=0;keyboard=false;cursor.x=.5;cursor.z=.55;time=0;status('港内班船航行中　·　点击水面，布下第一标。');
}
function resize(){const box=canvas.getBoundingClientRect();w=box.width;h=box.height;dpr=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0);backup=makeHarbor(w,h,dpr);draw(0);}
function hull(b,p){
  const q=project(p),scale=(.45+p.z*.95)*Math.min(1.20,Math.max(.74,w/980)),f=p.dx>=0?1:-1;
  c.save();c.translate(q.x,q.y);c.scale(scale*f,scale);c.fillStyle='rgba(12,28,37,.5)';c.beginPath();c.ellipse(0,3,20,1.8,0,0,Math.PI*2);c.fill();
  c.fillStyle='#242f38';c.beginPath();c.moveTo(-21,-3);c.lineTo(23,-3);c.lineTo(16,1);c.lineTo(-14,1);c.fill();c.fillStyle=b.demo?'#eac198':'#fbcaa0';c.fillRect(-13,-7,25,4);c.fillStyle='#263948';for(let i=-11;i<12;i+=4)c.fillRect(i,-6,2,2);c.fillStyle='#ffb17b';c.fillRect(-16,-3,33,1);c.fillStyle='#222f3d';c.fillRect(-5,-9,12,2);c.fillRect(3,-13,1,6);c.fillStyle='#ffb983';c.fillRect(3,-13,2,1);c.restore();
}
function draw(dt){
  if(!backup)return;
  time+=dt;c.drawImage(backup.canvas,0,0,w,h);waterGlints(c,w,h,motion.matches?0:time,motion.matches);
  for(const b of boats){
    if(!b.retired){b.travel+=dt*(b.demo?(motion.matches?0:.021):.062);if(b.travel>=b.total){if(b.demo)b.travel=0;else b.retired=true;}}
    const p=location(b);
    if(!b.demo&&!b.retired){
      let covered=0;
      for(let j=1;j<b.points.length-1;j++){
        covered+=b.segments[j-1];const u=project(b.points[j]);
        c.fillStyle=covered>b.travel?'#edac7d':'#9a9690';
        c.fillRect(u.x-1,u.y-5,2,6);c.beginPath();c.moveTo(u.x,u.y-7);c.lineTo(u.x+4,u.y-5);c.lineTo(u.x,u.y-3);c.fill();
      }
    }
    if(!b.retired&&time-b.lastWake>.13){b.lastWake=time;b.wake.push({x:p.x,z:p.z,t:time});}
    b.wake=b.wake.filter(t=>time-t.t<10.5);
    for(let i=1;i<b.wake.length;i++){const s=b.wake[i-1],v=b.wake[i];if(Math.abs(v.x-s.x)>.1)continue;
      const a=project(s),q=project(v),age=time-v.t,fade=(1-age/10.5)*.55;
      for(const sign of [-1,1]){const spread=sign*(1+age*(1.12+v.z));c.strokeStyle='rgba(213,218,200,'+fade+')';c.lineWidth=.7+v.z*.66;c.beginPath();c.moveTo(a.x,a.y+spread+.6*Math.sin(i));c.lineTo(q.x,q.y+spread);c.stroke();}
    }
    if(!b.retired)hull(b,p);
  }
  boats=boats.filter(b=>!b.retired||b.wake.length);
  const routePoints=[launchCount%2===0?startL:startR,...marks];
  if(marks.length){c.beginPath();routePoints.map(project).forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle='#f9c8a78a';c.lineWidth=1;c.setLineDash([4,6]);c.stroke();c.setLineDash([]);}
  marks.forEach((m,i)=>{const p=project(m);c.fillStyle='#ffd1a3';c.beginPath();c.moveTo(p.x,p.y-11);c.lineTo(p.x+4,p.y-7);c.lineTo(p.x,p.y-3);c.lineTo(p.x-4,p.y-7);c.fill();c.fillRect(p.x-.6,p.y-4,1.2,5);c.font='10px Plex,monospace';c.fillText(String(i+1).padStart(2,'0'),p.x+7,p.y-7);});
  if(keyboard){const p=project(cursor);c.strokeStyle='#efebd3';c.strokeRect(p.x-7,p.y-7,14,14);}
}
function tick(now){if(now>=nextFrame){const dt=last?Math.min((now-last)/1000,.10):0;last=now;nextFrame=now+(motion.matches?60:26);draw(dt);}loop=requestAnimationFrame(tick);}
let pendingTap=null;
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0){pendingTap=null;return;}
  pendingTap={id:e.pointerId,x:e.clientX,y:e.clientY};
  keyboard=false;
});
canvas.addEventListener('pointermove',e=>{
  if(pendingTap?.id===e.pointerId&&Math.hypot(e.clientX-pendingTap.x,e.clientY-pendingTap.y)>9)pendingTap=null;
});
canvas.addEventListener('pointercancel',()=>{pendingTap=null;});
canvas.addEventListener('pointerleave',()=>{pendingTap=null;});
canvas.addEventListener('pointerup',e=>{
  const tap=pendingTap;pendingTap=null;
  if(tap?.id!==e.pointerId||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>9)return;
  const rect=canvas.getBoundingClientRect(),r=(e.clientY-rect.top)/h;
  if(r<.46){status('航标要布在岸线以下的水面上。');return;}
  add({x:Math.max(.025,Math.min(.975,(e.clientX-rect.left)/w)),z:Math.max(.08,Math.min(.97,Math.pow((r-.443)/.548,1/1.55)))});
});
canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key))return;e.preventDefault();keyboard=true;if(e.key===' ')add(cursor);else if(e.key==='Enter')send();else{cursor.x=Math.max(.03,Math.min(.97,cursor.x+({'ArrowLeft':-.05,'ArrowRight':.05}[e.key]||0)));cursor.z=Math.max(.08,Math.min(.96,cursor.z+({'ArrowUp':-.06,'ArrowDown':.06}[e.key]||0)));}});
canvas.addEventListener('blur',()=>keyboard=false);
by('undo').onclick=()=>{marks.pop();status();};by('sail').onclick=send;by('reset').onclick=reset;
new ResizeObserver(resize).observe(canvas);document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(loop);last=0;if(!document.hidden)loop=requestAnimationFrame(tick);});
window.addEventListener('pagehide',()=>cancelAnimationFrame(loop));window.addEventListener('pageshow',()=>{cancelAnimationFrame(loop);last=0;loop=requestAnimationFrame(tick);});
window.artState=()=>({marks:marks.map(p=>({...p})),launches:launchCount,activeVessels:boats.filter(b=>!b.retired).map(b=>({id:b.id||0,progress:+(b.travel/b.total).toFixed(4),wake:b.wake.length})),reduced:motion.matches});
reset();resize();loop=requestAnimationFrame(tick);
