const TAU = Math.PI * 2;
function random(seed) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath(); ctx.fill();
}
function line(ctx,x,y,x1,y1,color,width=1){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();
}
export function makeHarbor(w,h,dpr) {
  const canvas=document.createElement('canvas'); canvas.width=w*dpr;canvas.height=h*dpr;
  const c=canvas.getContext('2d');c.scale(dpr,dpr);
  const rand=random(783142);const horizon=.443*h;const moonX=w*(w<600?.696:.726);
  const moonY=h*(w<600?.244:.214);const radius=Math.min(w*.118,h*.115);
  const grad=c.createLinearGradient(0,0,0,horizon);grad.addColorStop(0,'#0e1c39');grad.addColorStop(.47,'#243f62');grad.addColorStop(.83,'#788992');grad.addColorStop(1,'#d4ac91');
  c.fillStyle=grad;c.fillRect(0,0,w,horizon+2);
  for(let i=0;i<w*.65;i++) {
    const x=rand()*w,y=rand()*horizon;
    c.fillStyle='rgba(231,221,196,'+(rand()*.34*(1-y/horizon))+')';c.fillRect(x,y,rand()*1.25+.3,rand()*.9+.2);
  }
  c.save();c.beginPath();c.arc(moonX,moonY,radius,0,TAU);c.clip();
  const red=c.createLinearGradient(0,moonY-radius,0,moonY+radius);red.addColorStop(0,'#f7ad77');red.addColorStop(.6,'#eb8f61');red.addColorStop(1,'#c36f50');c.fillStyle=red;c.fillRect(moonX-radius,moonY-radius,2*radius,2*radius);
  for(let i=0;i<radius*14;i++){c.fillStyle='rgba(93,77,88,'+(rand()*.19)+')';c.fillRect(moonX+(rand()*2-1)*radius,moonY+(rand()*2-1)*radius,rand()*16,rand()*1.2);}
  c.restore();
  for(let i=0;i<145;i++){
    let y=horizon*rand();let x=rand()*w;const len=rand()*w*.21;
    line(c,x,y,x+len,y,'rgba(200,192,180,'+(rand()*.055)+')',rand()*2+.3);
  }
  for(let k=0;k<3;k++){
    const ridge=[[0,horizon+3]];let drift=0;
    for(let x=0;x<=w+5;x+=4){drift=drift*.79+(rand()-.5)*2;const nx=x/w;const v=(Math.sin(nx*10.1+k*3.5)*.5+.5)*.58+(Math.sin(nx*25+k)*.5+.5)*.31;ridge.push([x,horizon-h*(.018+.075*(1-k*.28)*v)+drift]);}
    ridge.push([w,horizon+3]);poly(c,ridge,['#808691','#586b7c','#40566a'][k]);
  }
  function warehouse(x,y,a,b,col) {
    c.fillStyle=col;c.fillRect(x,y-b,a,b);c.fillRect(x+a*.1,y-b-2,a*.63,3);
    for(let z=x+3;z<x+a-2;z+=4){if(rand()>.5){c.fillStyle=rand()>.75?'#dca776':'#859396';c.fillRect(z,y-b*.53,rand()*1.9+1,.8);}}
  }
  for(let i=0;i<138;i++){
    const x=rand()*w;const island=.3+.75*Math.pow(Math.abs(Math.sin(x/w*4+.3)),2);
    const b=(2+rand()*h*.019)*island;warehouse(x,horizon-1,2+rand()*w*.024,b,'#334756');
  }
  // Lattice booms, rear stays, suspended spreaders and legs share the quay baseline.
  function crane(x,scale,facing){
    c.save();c.translate(x,horizon);c.scale(scale*facing,scale);
    const col='#233847';const tr=(a,b,d,e,s=1.6)=>line(c,a,b,d,e,col,s);
    tr(-14,0,-8,-30,3.3);tr(13,0,8,-30,3);tr(-11,-8,9,-27,1.3);tr(7,-7,-7,-27,1);
    tr(-9,-29,-8,-55,3);tr(-8,-55,-2,-55,1.5);tr(-2,-55,0,-31,2);
    tr(-28,-33,49,-39,2.2);tr(-28,-30,49,-35.5,2);tr(-8,-54,38,-38,1.3);tr(-7,-54,-24,-33);
    for(let u=-26;u<46;u+=7){tr(u,-30-(u+26)*.074,u+5,-33-(u+31)*.077,.65);}
    c.fillStyle=col;c.fillRect(-12,-33,15,6);tr(38,-36,38,-14,.65);tr(42,-36,42,-14,.65);tr(35,-14,45,-14,1.6);
    c.fillStyle='#e0a274';c.fillRect(-9,-56,1.8,1.5);c.restore();
  }
  const sc=Math.min(w/670,h/460);
  [[.05,.62,-1],[.132,.9,1],[.173,.73,1],[.77,.62,-1],[.824,.91,-1],[.891,1.04,-1],[.97,.86,-1]].forEach(([x,s,f])=>crane(x*w,sc*s,f));
  for(let i=0;i<45;i++){const x=rand()*w;c.fillStyle='#ffc18c';c.fillRect(x,horizon-rand()*3-1,rand()*2+.5,1);}
  const sea=c.createLinearGradient(0,horizon,0,h);sea.addColorStop(0,'#647a85');sea.addColorStop(.075,'#425f73');sea.addColorStop(.40,'#223f58');sea.addColorStop(1,'#0b253c');c.fillStyle=sea;c.fillRect(0,horizon+1,w,h-horizon);
  for(let i=0;i<w*h/47;i++){
    const s=rand(), y=horizon+(h-horizon)*s, x=rand()*w;
    const length=(.6+Math.pow(s,.9)*10)*(.25+rand()*2.8);
    const shade=rand();const opacity=(rand()*.22+.025);
    c.strokeStyle=shade>.45?'rgba(158,187,191,'+opacity+')':'rgba(6,34,56,'+opacity*1.7+')';
    c.lineWidth=.24+rand()*Math.max(.65,s*.99);
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+length*.53,y-.52-s*rand()*1.4,x+length,y+.25*s);c.stroke();
  }
  // Broken reflections below each port light.
  for(const x0 of [.056,.128,.18,.221,.38,.459,.583,.813,.894,.953]){
    for(let i=0;i<65;i++){let s=Math.pow(rand(),2);let x=w*x0+(rand()-.5)*s*w*.027;let y=horizon+2+s*s*h*.13;line(c,x,y,x+.5+s*w*.008*rand(),y,'rgba(241,179,123,'+(.25*(1-s))+')',.7);}
  }
  // A timber landing enters only at the near edge, giving the crossing a departure scale.
  const deck=Math.min(w*.15,h*.29), lift=deck*.28;
  poly(c,[[0,h-lift],[deck*.73,h-lift*.35],[deck,h-1],[0,h]],'#1b303a');
  poly(c,[[0,h-lift],[deck*.72,h-lift*.38],[deck*.71,h-lift*.33],[0,h-lift*.92]],'#94806a');
  for(let j=0;j<14;j++){let u=j/14;line(c,deck*.72*u,h-lift*(1-.65*u),deck*.94*u,h,'#526067',.75);}
  for(const [x,y] of [[deck*.1,h-lift*.89],[deck*.66,h-lift*.4]]){
    c.fillStyle='#182b36';c.fillRect(x-3,y-deck*.108,6,deck*.135);
    c.fillStyle='#aa9b83';c.fillRect(x-3,y-deck*.108,6,1.1);
    c.fillStyle='#776a5b';c.fillRect(x-3,y-deck*.068,6,1.5);
  }
  c.strokeStyle='#677376';c.lineWidth=1.3;c.beginPath();c.moveTo(deck*.1,h-lift*.89-deck*.068);c.quadraticCurveTo(deck*.34,h-lift*.52+deck*.03,deck*.66,h-lift*.4-deck*.068);c.stroke();
  return {canvas,horizon,moonX};
}
export function waterGlints(c,w,h,time,reduced){
  const rand=random(2417),hz=h*.443,center=w*(w<600?.696:.726);
  for(let i=0;i<440;i++){
    const z=Math.pow(rand(),1.39);const offset=(rand()+rand()+rand()-1.5);
    const x=center+offset*w*(.013+.070*z)+w*.012*Math.sin(z*12+time*.23);
    const y=hz+1+z*(h-hz)*.92, phase=rand()*TAU;
    const glint=(.5+.5*Math.sin(time*(reduced?.12:.76)+phase+z*7));
    const strength=(1-z*.74)*glint;
    if(strength<.12) continue;
    const len=(1+z*12)*(.3+rand()*1.6);line(c,x,y,x+len,y-.1,'rgba(244,168,112,'+strength*.54+')',.45+z*.86);
  }
}
