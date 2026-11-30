// A ring of folded leaves. Each pleat has a ridge, recessed valley and a visible inner lip.
const field=document.querySelector('#cover-print');
const ctx=field.getContext('2d');
function shape(a,t,crest){
  const twist=a + .16*Math.sin(2*a-.9) + .21*t + .24*Math.cos(a-.4)*t;
  const inner=.48+.105*Math.sin(a*2+.25);
  const radius=inner + t*(.61+.19*Math.cos(2*a+.45)) + crest*.042*t;
  const z=.28*Math.sin(a*2+.55)+.23*Math.cos(a-.8) + t*.22*Math.cos(a*2+1.65)+crest*(.035+.13*t);
  const x=radius*Math.cos(twist),y=radius*Math.sin(twist);
  const py=y*.66-z*.75;
  return [x*.925-py*.38,x*.38+py*.925,y*.75+z*.66];
}
const verts=[];
for(let i=0;i<94;i++){
  for(let face=0;face<2;face++){
    const a=(i+face*.5)/94*Math.PI*2,b=a+Math.PI/94;
    for(let j=0;j<12;j++){
      const t=j/12,t1=(j+1)/12;
      const v=[shape(a,t,face),shape(a,t1,face),shape(b,t1,1-face),shape(b,t,1-face)];
      const u=v[1].map((n,k)=>n-v[0][k]),vv=v[3].map((n,k)=>n-v[0][k]);
      const n=[u[1]*vv[2]-u[2]*vv[1],u[2]*vv[0]-u[0]*vv[2],u[0]*vv[1]-u[1]*vv[0]],len=Math.hypot(...n);
      const light=(n[0]*-.42+n[1]*-.55+n[2]*.72)/len;
      const lit=Math.max(0,Math.min(1,.23+light*.35+face*.28+t*.18+.07*Math.sin(a*1.8)));
      const color='rgb('+[78+lit*170,18+lit*65,11+lit*40].map(Math.round).join(',')+')';
      verts.push({v,d:v.reduce((s,v)=>s+v[2],0)/4,color,lip:j===11});
    }
  }
}
verts.sort((a,b)=>a.d-b.d);
function render(){
  const rect=field.getBoundingClientRect(),w=rect.width,h=rect.height;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  field.width=Math.round(w*dpr);field.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const k=Math.min(w*.426,h*.498),ox=w*.51,oy=h*.511,xy=(v)=>[ox+v[0]*k,oy-v[1]*k];
  ctx.save();ctx.translate(ox+k*.015,oy+k*.67);ctx.scale(k*.95,k*.095);const grad=ctx.createRadialGradient(0,0,.02,0,0,1);grad.addColorStop(0,'rgba(77,55,30,.23)');grad.addColorStop(.65,'rgba(93,71,48,.09)');grad.addColorStop(1,'rgba(93,71,48,0)');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.lineJoin='round';
  for(const f of verts){ctx.fillStyle=f.color;ctx.strokeStyle=f.color;ctx.lineWidth=.62;ctx.beginPath();f.v.forEach((v,i)=>{const [x,y]=xy(v);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.closePath();ctx.fill();ctx.stroke();}
}
new ResizeObserver(render).observe(field);
