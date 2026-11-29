(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();class ic{ctx=null;masterGain=null;enabled=!1;listeners=new Set;isEnabled(){return this.enabled}onChange(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e(this.enabled)}ensureContext(){if(typeof window>"u")return null;const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;if(!this.ctx){this.ctx=new e;const t=this.ctx.createDynamicsCompressor();t.threshold.value=-12,t.knee.value=18,t.ratio.value=6,t.attack.value=.004,t.release.value=.14,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=0,this.masterGain.connect(t),t.connect(this.ctx.destination)}return this.ctx}async setEnabled(e){const t=this.ensureContext();if(!t||!this.masterGain)return this.enabled=!1,this.emit(),!1;if(this.enabled=e,e&&t.state==="suspended")try{await t.resume()}catch{this.enabled=!1}const n=t.currentTime;return this.masterGain.gain.cancelScheduledValues(n),this.masterGain.gain.setTargetAtTime(this.enabled?.72:1e-4,n,.035),this.emit(),this.enabled}async toggle(){return this.setEnabled(!this.enabled)}async unlockIfEnabled(){if(!(!this.enabled||!this.ctx)&&this.ctx.state==="suspended")try{await this.ctx.resume()}catch{}}createChannel(e=.85){const t=this.ensureContext();if(!t||!this.masterGain)return null;const n=t.createGain();n.gain.value=e,n.connect(this.masterGain);let s=!1;return{ctx:t,bus:n,dispose:()=>{if(!s){s=!0;try{const r=t.currentTime;n.gain.cancelScheduledValues(r),n.gain.setTargetAtTime(0,r,.02),window.setTimeout(()=>{try{n.disconnect()}catch{}},90)}catch{try{n.disconnect()}catch{}}}}}}}function sc(i,e,t,n,s){if(e.save(),i==="aeolian-strata"){e.fillStyle="#efeae1",e.fillRect(0,0,t,n),e.fillStyle="rgba(72, 62, 52, 0.14)",e.beginPath(),e.ellipse(t*.56,n*.84,t*.25,n*.06,0,0,Math.PI*2),e.fill();const r=["#d8c5a8","#b77451","#dfd4c1","#6e4334","#cfb38a","#484546","#e3d8c6"],a=n*.15,c=(n*.83-a)/r.length;r.forEach((l,u)=>{const h=u===2||u===4?Math.sin(s*.8+u)*4+14:u===5?-4:3;e.fillStyle=l,e.fillRect(t*.36+h,a+u*c,t*.28-h*1.15,c+1)}),e.strokeStyle="rgba(143, 71, 48, 0.38)",e.lineWidth=1.2;for(let l=0;l<4;l++){const u=n*(.3+l*.13),h=(s*44+l*28)%(t*.34);e.beginPath(),e.moveTo(t*.08+h*.5,u),e.lineTo(t*.28+h*.7,u-3),e.stroke()}}else if(i==="caustic-basin"){e.fillStyle="#0c1116",e.fillRect(0,0,t,n),e.globalCompositeOperation="lighter";const r=[["rgba(255, 115, 65, 0.34)",-4],["rgba(120, 245, 170, 0.34)",0],["rgba(85, 175, 255, 0.38)",4]];for(const[a,o]of r){e.strokeStyle=a,e.lineWidth=1.8;for(let c=0;c<5;c++){e.beginPath();for(let l=0;l<=t;l+=10){const u=n*.5+Math.sin(l*.032+s*1.1+c*.95)*n*.22+Math.cos(l*.019-s*.7+c)*n*.1+o;l===0?e.moveTo(l,u):e.lineTo(l,u)}e.stroke()}}e.globalCompositeOperation="source-over",e.strokeStyle="rgba(235, 245, 255, 0.65)",e.lineWidth=1.4,e.beginPath(),e.moveTo(t*.38,n*.28),e.lineTo(t*.58,n*.66),e.lineTo(t*.26,n*.68),e.closePath(),e.stroke()}else if(i==="crease-memory"){e.fillStyle="#565a60",e.fillRect(0,0,t,n),e.strokeStyle="rgba(210, 205, 195, 0.22)",e.lineWidth=1,e.strokeRect(t*.14,n*.12,t*.72,n*.76);const r=Math.sin(s*.9)*6;e.fillStyle="rgba(18, 20, 24, 0.28)",e.beginPath(),e.moveTo(t*.25,n*.8),e.lineTo(t*.75,n*.8),e.lineTo(t*.72,n*.26),e.lineTo(t*.28,n*.26),e.closePath(),e.fill(),e.fillStyle="#f6f1e8",e.beginPath(),e.moveTo(t*.26,n*.76),e.lineTo(t*.72,n*.76),e.lineTo(t*.72,n*.22),e.lineTo(t*.26,n*.76),e.closePath(),e.fill(),e.fillStyle="#c94127",e.beginPath(),e.moveTo(t*.26,n*.76),e.lineTo(t*.72,n*.22),e.lineTo(t*.56-r*.4,n*.62-r),e.closePath(),e.fill(),e.setLineDash([4,4]),e.strokeStyle="rgba(36, 31, 27, 0.45)",e.beginPath(),e.moveTo(t*.26,n*.76),e.lineTo(t*.72,n*.22),e.stroke()}else if(i==="silver-halide"){const r=.5+.18*Math.sin(s*.65);e.fillStyle="#180506",e.fillRect(0,0,t*r,n),e.fillStyle="#efece4",e.fillRect(t*r,0,t*(1-r),n),e.save(),e.beginPath(),e.rect(0,0,t*r,n),e.clip(),e.strokeStyle="rgba(235, 62, 54, 0.78)",e.lineWidth=10,e.beginPath(),e.arc(t*.5,n*.5,n*.27,0,Math.PI*2),e.stroke(),e.restore(),e.save(),e.beginPath(),e.rect(t*r,0,t*(1-r),n),e.clip(),e.fillStyle="#181817",e.fillRect(t*r,n*.12,t*(.86-r),n*.76),e.strokeStyle="#ece8de",e.lineWidth=10,e.beginPath(),e.arc(t*.5,n*.5,n*.27,0,Math.PI*2),e.stroke(),e.restore(),e.strokeStyle="rgba(217, 45, 37, 0.85)",e.lineWidth=1.5,e.beginPath(),e.moveTo(t*r,0),e.lineTo(t*r,n),e.stroke()}else if(i==="ferrofluid-dish"){e.fillStyle="#cfd5dc",e.fillRect(0,0,t,n),e.strokeStyle="rgba(22, 26, 32, 0.22)",e.lineWidth=1.2,e.beginPath(),e.ellipse(t*.5,n*.66,t*.37,n*.22,0,0,Math.PI*2),e.stroke(),e.fillStyle="#0c0e12",e.beginPath(),e.moveTo(t*.16,n*.68);const r=9;for(let a=0;a<=r*2;a++){const o=a/(r*2),c=t*(.16+o*.68),l=Math.sin(o*Math.PI),h=a%2===1?n*(.34+.08*Math.sin(s*2+a))*l:n*.09*l;e.lineTo(c,n*.68-h)}e.lineTo(t*.84,n*.68),e.ellipse(t*.5,n*.68,t*.34,n*.16,0,0,Math.PI),e.closePath(),e.fill(),e.strokeStyle="rgba(235, 242, 250, 0.78)",e.lineWidth=1.1;for(let a=1;a<r*2;a+=2){const o=a/(r*2),c=t*(.16+o*.68),l=Math.sin(o*Math.PI),u=n*(.34+.08*Math.sin(s*2+a))*l;e.beginPath(),e.moveTo(c,n*.68-u+2),e.lineTo(c+3,n*.68-u*.45),e.stroke()}e.fillStyle="#d14334",e.beginPath(),e.arc(t*.34,n*.82,4,0,Math.PI*2),e.fill(),e.fillStyle="#2d6ab8",e.beginPath(),e.arc(t*.66,n*.82,4,0,Math.PI*2),e.fill()}else{e.fillStyle="#f3f1eb",e.fillRect(0,0,t,n),e.strokeStyle="rgba(31, 34, 38, 0.14)",e.lineWidth=1;for(let o=0;o<t;o+=22)e.beginPath(),e.moveTo(o,0),e.lineTo(o,n),e.stroke();for(let o=0;o<n;o+=22)e.beginPath(),e.moveTo(0,o),e.lineTo(t,o),e.stroke();e.strokeStyle="rgba(34, 58, 84, 0.48)";for(let o=14;o<=78;o+=16)e.beginPath(),e.ellipse(t*.44,n*.54,o*1.15,o*.64,-.14,0,Math.PI*2),e.stroke();const r=s*1.15,a=-s*1.5+1.8;e.fillStyle="#b8883b",e.beginPath(),e.arc(t*.44+Math.cos(r)*58,n*.54+Math.sin(r)*32,6.5,0,Math.PI*2),e.fill(),e.fillStyle="#255c93",e.beginPath(),e.arc(t*.44+Math.cos(a)*34,n*.54+Math.sin(a)*19,5,0,Math.PI*2),e.fill()}e.restore()}function rc(i,e){const t=document.createElement("main");t.className="lobby-root",t.setAttribute("aria-label","六物工坊数字艺术展览入口");const n=document.createElement("header");n.className="lobby-header";const s=document.createElement("div");s.className="lobby-title-block",s.innerHTML=`
    <div class="lobby-kicker">SIX MATTERS · GENERATED BY GEMINI 4 NEON XHIGH</div>
    <h1 class="lobby-title">六物工坊</h1>
    <p class="lobby-lead">六件围绕实时三维图形、物理材料、光学折射、化学时延与空间声律的独立数字体验作品。点击任意展签<span class="lobby-kbd-only">或按数字键 1–6 </span>进入。</p>
  `;const r=document.createElement("div");if(r.className="lobby-actions",window.location.pathname.includes("/six-matters")){const R=document.createElement("a");R.className="lobby-toggle",R.href="../",R.style.textDecoration="none",R.textContent="← artifact.luomo.moe",r.appendChild(R)}const a=document.createElement("button");a.type="button",a.className="lobby-toggle";const o=R=>{a.textContent=R?"全局声音 · 开":"全局声音 · 关",a.setAttribute("aria-pressed",String(R))};o(i.audio.isEnabled()),a.addEventListener("click",()=>{i.audio.toggle()});const c=i.audio.onChange(o);r.appendChild(a),n.append(s,r),t.appendChild(n);const l=document.createElement("section");l.className="lobby-grid",l.setAttribute("aria-label","六件参展作品目录");const u=[];for(const R of e){const M=R.meta,P=document.createElement("button");P.type="button",P.className="lobby-plate",P.dataset.exhibit=M.slug,P.setAttribute("aria-label",`进入 ${M.index} ${M.titleZh} (${M.titleEn})`),P.innerHTML=`
      <div class="lobby-plate-head">
        <span class="lobby-plate-num">NO.${M.index}</span>
        <span class="lobby-plate-en">${M.titleEn}</span>
      </div>
      <div class="lobby-plate-stage"><canvas class="lobby-plate-canvas"></canvas></div>
      <h2 class="lobby-plate-title"><span>${M.titleZh}</span><span class="lobby-plate-arrow">→</span></h2>
      <p class="lobby-plate-desc">${M.tagline}</p>
      <div class="lobby-plate-meta">${M.medium}</div>
    `;const x=P.querySelector("canvas"),T=x.getContext("2d");u.push({id:M.id,canvas:x,ctx2d:T}),P.addEventListener("click",()=>{i.navigate(`/${M.slug}`)}),l.appendChild(P)}t.appendChild(l);const h=document.createElement("footer");h.className="lobby-footer",h.innerHTML=`
    <span>由 Gemini 4 Neon xHigh 生成 · 零外部依赖运行 · 快捷键 1–6 进入作品 · ESC 返回展厅</span>
    <span>WEBGL2 · THREE.JS · WEB AUDIO</span>
  `,t.appendChild(h),i.container.appendChild(t);const d=R=>{const M=Number(R.key)-1;M>=0&&M<e.length&&i.navigate(`/${e[M].meta.slug}`)};window.addEventListener("keydown",d);let g=i.reducedMotion;const v=i.onReducedMotionChange(R=>{g=R}),b=()=>{const R=Math.min(2,window.devicePixelRatio||1);for(const M of u){const P=M.canvas.getBoundingClientRect(),x=Math.max(1,Math.round(P.width*R)),T=Math.max(1,Math.round(P.height*R));(M.canvas.width!==x||M.canvas.height!==T)&&(M.canvas.width=x,M.canvas.height=T)}};b();const p=new ResizeObserver(b);p.observe(l);let f=0,y=!1;const w=performance.now(),m=R=>{if(y)return;const M=g?.6:(R-w)*.001,P=Math.min(2,window.devicePixelRatio||1);for(const x of u){const T=x.canvas.width/P,W=x.canvas.height/P;x.ctx2d.setTransform(P,0,0,P,0,0),sc(x.id,x.ctx2d,T,W,M)}g||(f=requestAnimationFrame(m))};return f=requestAnimationFrame(m),window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.telemetry={workId:"lobby",fps:60,frameMsAvg:16.6,frameMsP95:16.7,renderer:"2d-catalog",dpr:window.devicePixelRatio||1,width:window.innerWidth,height:window.innerHeight,reducedMotion:g,extra:{exhibits:e.length}}),{getStateSnapshot(){return{view:"lobby",exhibits:e.length}},unmount(){y=!0,cancelAnimationFrame(f),p.disconnect(),c(),v(),window.removeEventListener("keydown",d),t.remove()}}}function Ks(i,e={}){const t=i.getContext("webgl2",{antialias:!0,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:!1,...e});if(!t)return{gl:null,caps:{ok:!1,renderer:"unavailable",maxTextureSize:0,max3DTextureSize:0,colorBufferFloat:!1,colorBufferHalfFloat:!1,floatLinear:!1,halfFloatLinear:!1}};const n=t.getExtension("WEBGL_debug_renderer_info"),s=String(n?t.getParameter(n.UNMASKED_RENDERER_WEBGL):t.getParameter(t.RENDERER)),r=!!t.getExtension("EXT_color_buffer_float"),a=!!t.getExtension("EXT_color_buffer_half_float"),o=!!t.getExtension("OES_texture_float_linear"),c=!!t.getExtension("OES_texture_half_float_linear");return{gl:t,caps:{ok:!0,renderer:s,maxTextureSize:Number(t.getParameter(t.MAX_TEXTURE_SIZE)),max3DTextureSize:Number(t.getParameter(t.MAX_3D_TEXTURE_SIZE)),colorBufferFloat:r,colorBufferHalfFloat:a,floatLinear:o,halfFloatLinear:c}}}function eo(i,e,t){const n=i.createShader(e);if(!n)throw new Error("Failed to create WebGL2 shader");if(i.shaderSource(n,t),i.compileShader(n),!i.getShaderParameter(n,i.COMPILE_STATUS)){const s=i.getShaderInfoLog(n)||"Unknown shader compile error";throw i.deleteShader(n),new Error(`Shader compile error:
${s}`)}return n}function fn(i,e,t){const n=eo(i,i.VERTEX_SHADER,e),s=eo(i,i.FRAGMENT_SHADER,t),r=i.createProgram();if(!r)throw i.deleteShader(n),i.deleteShader(s),new Error("Failed to create WebGL2 program");if(i.attachShader(r,n),i.attachShader(r,s),i.linkProgram(r),i.deleteShader(n),i.deleteShader(s),!i.getProgramParameter(r,i.LINK_STATUS)){const a=i.getProgramInfoLog(r)||"Unknown link error";throw i.deleteProgram(r),new Error(`Program link error:
${a}`)}return r}const Nn=`#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID & 1) << 2, (gl_VertexID & 2) << 1) - 1.0;
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;function dn(i,e,t,n,s,r,a=i.LINEAR){const o=i.createTexture();i.bindTexture(i.TEXTURE_2D,o),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,a),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,a),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.texImage2D(i.TEXTURE_2D,0,n,e,t,0,s,r,null);const c=i.createFramebuffer();i.bindFramebuffer(i.FRAMEBUFFER,c),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,o,0);const l=i.checkFramebufferStatus(i.FRAMEBUFFER);if(i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindTexture(i.TEXTURE_2D,null),l!==i.FRAMEBUFFER_COMPLETE)throw i.deleteFramebuffer(c),i.deleteTexture(o),new Error(`Framebuffer incomplete: 0x${l.toString(16)}`);return{fbo:c,tex:o,width:e,height:t}}function Bi(i,e,t,n){const s=document.createElement("div");s.style.cssText="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center;background:#141413;color:#ece9e0;font-family:system-ui,sans-serif;gap:1rem;",s.innerHTML=`<h2 style="margin:0;font-size:1.3rem;font-weight:500;">${e}</h2><p style="margin:0;max-width:440px;opacity:0.78;line-height:1.6;">${t}</p>`;const r=document.createElement("button");r.textContent="返回展厅",r.style.cssText="padding:0.6rem 1.2rem;border:1px solid rgba(255,255,255,0.28);background:transparent;color:inherit;cursor:pointer;",r.addEventListener("click",n),s.appendChild(r),i.appendChild(s)}class Oi{samples=[];lastTime=0;maxSamples=90;workId;renderer="unknown";constructor(e,t="unknown"){this.workId=e,this.renderer=t}setRenderer(e){this.renderer=e}tick(e){if(this.lastTime===0)return this.lastTime=e,16.67;const t=Math.min(100,Math.max(1,e-this.lastTime));return this.lastTime=e,this.samples.push(t),this.samples.length>this.maxSamples&&this.samples.shift(),t}snapshot(e,t,n,s,r={}){const a=this.samples.length;if(a===0)return{workId:this.workId,fps:0,frameMsAvg:0,frameMsP95:0,renderer:this.renderer,dpr:e,width:t,height:n,reducedMotion:s,extra:r};const c=this.samples.reduce((h,d)=>h+d,0)/a,u=[...this.samples].sort((h,d)=>h-d)[Math.min(a-1,Math.floor(a*.95))];return{workId:this.workId,fps:Number((1e3/c).toFixed(1)),frameMsAvg:Number(c.toFixed(2)),frameMsP95:Number(u.toFixed(2)),renderer:this.renderer,dpr:Number(e.toFixed(2)),width:t,height:n,reducedMotion:s,extra:r}}}function zi(i=2){const e=typeof window<"u"&&window.devicePixelRatio||1,t=typeof window<"u"&&window.innerWidth<=500;return Math.min(e,t?Math.min(i,1.5):i)}const ir={0:{zh:"水平雅丹",en:"Horizontal Yardang"},1:{zh:"斜层丹霞",en:"Tilted Danxia"},2:{zh:"玄武夹层",en:"Basalt Interbed"}},es=84,Ct=[-1,-1.25,-1],vn=[1,1.25,1];function ac(i){return i-Math.floor(i)}function Wn(i,e,t){const n=Math.sin(i*127.1+e*311.7+t*74.7)*43758.5453123;return ac(n)}function to(i,e,t){const n=Math.floor(i),s=Math.floor(e),r=Math.floor(t),a=i-n,o=e-s,c=t-r,l=a*a*(3-2*a),u=o*o*(3-2*o),h=c*c*(3-2*c),d=Wn(n,s,r),g=Wn(n+1,s,r),v=Wn(n,s+1,r),b=Wn(n+1,s+1,r),p=Wn(n,s,r+1),f=Wn(n+1,s,r+1),y=Wn(n,s+1,r+1),w=Wn(n+1,s+1,r+1),m=d+(g-d)*l,R=v+(b-v)*l,M=p+(f-p)*l,P=y+(w-y)*l,x=m+(R-m)*u,T=M+(P-M)*u;return x+(T-x)*h}function oc(i,e,t,n){const s=Math.sin(i*2.1+t*1.4)*.065+Math.cos(t*2.7-i*1.8)*.045;if(n===0)return e*3.8+s*2.4;if(n===1)return(e*.84+i*.54-t*.18)*4.4+s*2.1;const r=Math.sin(i*1.9+Math.cos(t*2.1)*.8)*.32;return(e+r)*4.6+s*1.8}function no(i,e,t,n){const s=oc(i,e,t,n),r=Math.sin(s*2.45),a=Math.sin(s*6.3+1.15)*.45,o=Math.cos(s*12.1-.5)*.2,c=r+a+o;if(n===2){const u=Math.abs(Math.sin(s*1.85));return u>.72?.94:.16+.34*u}const l=Math.max(0,Math.min(1,.5+.38*c));return .14+.84*Math.pow(l,1.55)}class lc{res=es;data;formation=0;initialSolidCount=1;currentSolidCount=1;dirty=null;constructor(e=0){this.data=new Uint8Array(this.res*this.res*this.res),this.reset(e)}reset(e=this.formation){this.formation=e;const t=this.res;let n=0;for(let s=0;s<t;s++){const r=Ct[2]+(s+.5)/t*(vn[2]-Ct[2]);for(let a=0;a<t;a++){const o=Ct[1]+(a+.5)/t*(vn[1]-Ct[1]);for(let c=0;c<t;c++){const l=Ct[0]+(c+.5)/t*(vn[0]-Ct[0]),u=1-(o+1.25)*.055,h=.68*u,d=1.06,g=.64*u,v=Math.abs(l)-h,b=Math.abs(o)-d,p=Math.abs(r)-g,f=Math.hypot(Math.max(v,0),Math.max(b,0),Math.max(p,0)),y=Math.min(Math.max(v,Math.max(b,p)),0);let w=f+y-.065;const m=to(l*2.4+4.1,o*2.4+1.7,r*2.4+7.3)-.5,R=to(l*6.2+9.2,o*6.2+2.8,r*6.2+3.4)-.5,P=(.56-no(l,o,r,e))*.135,x=Math.max(0,Math.min(1,(o+1.12)*3.5));w+=(m*.12+R*.045+P)*x;const T=-1.12-o;w=Math.max(w,T);const W=Math.max(0,Math.min(1,.5-w*7.8)),C=Math.round(W*255);this.data[c+a*t+s*t*t]=C,C>=128&&n++}}}this.initialSolidCount=Math.max(1,n),this.currentSolidCount=n,this.dirty={minX:0,minY:0,minZ:0,maxX:t-1,maxY:t-1,maxZ:t-1}}massPercent(){return Math.max(0,Math.min(100,this.currentSolidCount/this.initialSolidCount*100))}sampleWorld(e,t,n){const s=(e-Ct[0])/(vn[0]-Ct[0]),r=(t-Ct[1])/(vn[1]-Ct[1]),a=(n-Ct[2])/(vn[2]-Ct[2]);if(s<=0||s>=1||r<=0||r>=1||a<=0||a>=1)return 0;const o=this.res,c=s*o-.5,l=r*o-.5,u=a*o-.5,h=Math.max(0,Math.min(o-1,Math.floor(c))),d=Math.max(0,Math.min(o-1,Math.floor(l))),g=Math.max(0,Math.min(o-1,Math.floor(u))),v=Math.min(o-1,h+1),b=Math.min(o-1,d+1),p=Math.min(o-1,g+1),f=Math.max(0,Math.min(1,c-h)),y=Math.max(0,Math.min(1,l-d)),w=Math.max(0,Math.min(1,u-g)),m=this.data,R=o,M=o*o,P=m[h+d*R+g*M],x=m[v+d*R+g*M],T=m[h+b*R+g*M],W=m[v+b*R+g*M],C=m[h+d*R+p*M],N=m[v+d*R+p*M],E=m[h+b*R+p*M],G=m[v+b*R+p*M],I=P+(x-P)*f,z=T+(W-T)*f,B=C+(N-C)*f,ee=E+(G-E)*f,j=I+(z-I)*y,me=B+(ee-B)*y;return(j+(me-j)*w)/255}raycast(e,t){let n=.001,s=20;for(let o=0;o<3;o++){const c=Math.abs(t[o])>1e-6?1/t[o]:1e6;let l=(Ct[o]-e[o])*c,u=(vn[o]-e[o])*c;if(l>u){const h=l;l=u,u=h}if(n=Math.max(n,l),s=Math.min(s,u),s<n)return null}const r=.018;let a=n;this.sampleWorld(e[0]+t[0]*a,e[1]+t[1]*a,e[2]+t[2]*a);for(let o=n+r;o<=s;o+=r){const c=e[0]+t[0]*o,l=e[1]+t[1]*o,u=e[2]+t[2]*o;if(this.sampleWorld(c,l,u)>=.5){let d=a,g=o;for(let P=0;P<5;P++){const x=.5*(d+g);this.sampleWorld(e[0]+t[0]*x,e[1]+t[1]*x,e[2]+t[2]*x)>=.5?g=x:d=x}const v=.5*(d+g),b=e[0]+t[0]*v,p=e[1]+t[1]*v,f=e[2]+t[2]*v,y=.025,w=this.sampleWorld(b-y,p,f)-this.sampleWorld(b+y,p,f),m=this.sampleWorld(b,p-y,f)-this.sampleWorld(b,p+y,f),R=this.sampleWorld(b,p,f-y)-this.sampleWorld(b,p,f+y),M=Math.hypot(w,m,R)||1;return{point:[b,p,f],normal:[w/M,m/M,R/M]}}a=o}return null}erode(e,t,n,s,r,a){const o=this.res,c=vn[0]-Ct[0],l=vn[1]-Ct[1],u=vn[2]-Ct[2],h=s*2.15,d=e[0]+n[0]*s*.58,g=e[1]+n[1]*s*.58,v=e[2]+n[2]*s*.58,b=Math.max(1,Math.floor((d-h-Ct[0])/c*o)),p=Math.min(o-2,Math.ceil((d+h-Ct[0])/c*o)),f=Math.max(2,Math.floor((g-h-Ct[1])/l*o)),y=Math.min(o-2,Math.ceil((g+h-Ct[1])/l*o)),w=Math.max(1,Math.floor((v-h-Ct[2])/u*o)),m=Math.min(o-2,Math.ceil((v+h-Ct[2])/u*o));let R=0,M=0,P=0;const x=r*a*1180;for(let T=w;T<=m;T++){const W=Ct[2]+(T+.5)/o*u;for(let C=f;C<=y;C++){const N=Ct[1]+(C+.5)/o*l;if(!(N<-1.07))for(let E=b;E<=p;E++){const G=Ct[0]+(E+.5)/o*c,I=E+C*o+T*o*o,z=this.data[I];if(z===0)continue;const B=G-d,ee=N-g,j=W-v,me=B*n[0]+ee*n[1]+j*n[2],be=B-n[0]*me,de=ee-n[1]*me,ge=j-n[2]*me,$e=Math.hypot(be,de,ge),De=Math.hypot($e/s,me/(s*1.95));if(De>=1)continue;const q=(1-De)*(1-De)*(1+.55*De),K=no(G,N,W,this.formation),te=.22+1.55*Math.pow(1-K,1.65),_e=.86+.28*Math.sin(N*28+G*8-W*8),se=Math.round(x*q*te*_e);if(se<=0)continue;const Se=Math.max(0,z-se);z>=128&&Se<128&&(this.currentSolidCount=Math.max(0,this.currentSolidCount-1),R++),this.data[I]=Se,M+=K,P++}}}return P>0&&(this.dirty?(this.dirty.minX=Math.min(this.dirty.minX,b),this.dirty.minY=Math.min(this.dirty.minY,f),this.dirty.minZ=Math.min(this.dirty.minZ,w),this.dirty.maxX=Math.max(this.dirty.maxX,p),this.dirty.maxY=Math.max(this.dirty.maxY,y),this.dirty.maxZ=Math.max(this.dirty.maxZ,m)):this.dirty={minX:b,minY:f,minZ:w,maxX:p,maxY:y,maxZ:m}),{world:e,normal:t,removedVoxels:R,hardness:P>0?M/P:.5}}consumeDirtyBox(){const e=this.dirty;return this.dirty=null,e}}const cc=`#version 300 es
precision highp float;
precision highp sampler3D;

in vec2 vUv;
out vec4 fragColor;

uniform sampler3D uVolume;
uniform vec2 uResolution;
uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform float uTime;
uniform int uFormation;
uniform vec3 uSunDir;
uniform vec3 uJetOrigin;
uniform vec3 uJetHit;
uniform float uJetActive;
uniform float uJetRadius;
uniform int uQuality; // 0 = mobile/low, 1 = high

const vec3 BOX_MIN = vec3(-1.0, -1.25, -1.0);
const vec3 BOX_MAX = vec3(1.0, 1.25, 1.0);
const float PLINTH_Y = -1.14;

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i + vec3(0,0,0)), hash13(i + vec3(1,0,0)), f.x),
        mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x),
        mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float sampleVol(vec3 p) {
  vec3 uvw = (p - BOX_MIN) / (BOX_MAX - BOX_MIN);
  if (any(lessThan(uvw, vec3(0.002))) || any(greaterThan(uvw, vec3(0.998)))) return 0.0;
  return texture(uVolume, uvw).r;
}

float strataCoord(vec3 p) {
  float warp = sin(p.x * 2.1 + p.z * 1.4) * 0.065 + cos(p.z * 2.7 - p.x * 1.8) * 0.045;
  if (uFormation == 0) {
    return p.y * 3.8 + warp * 2.4;
  }
  if (uFormation == 1) {
    return (p.y * 0.84 + p.x * 0.54 - p.z * 0.18) * 4.4 + warp * 2.1;
  }
  float fold = sin(p.x * 1.9 + cos(p.z * 2.1) * 0.8) * 0.32;
  return (p.y + fold) * 4.6 + warp * 1.8;
}

float rockHardness(vec3 p) {
  float s = strataCoord(p);
  if (uFormation == 2) {
    float ridge = abs(sin(s * 1.85));
    return ridge > 0.72 ? 0.94 : 0.16 + 0.34 * ridge;
  }
  float combined = sin(s * 2.45) + sin(s * 6.3 + 1.15) * 0.45 + cos(s * 12.1 - 0.5) * 0.2;
  float t = clamp(0.5 + 0.38 * combined, 0.0, 1.0);
  return 0.14 + 0.84 * pow(t, 1.55);
}

vec3 rockAlbedo(vec3 p, float hardness, float grain) {
  float s = strataCoord(p);
  float fineBand = 0.5 + 0.5 * sin(s * 16.0 + grain * 2.0);
  vec3 col;
  if (uFormation == 0) {
    // Richer Yardang sandstone ochre, warm sienna, pale chalk & ironstone mineral contrast
    vec3 chalk = vec3(0.88, 0.83, 0.74);
    vec3 ochre = vec3(0.76, 0.54, 0.34);
    vec3 iron  = vec3(0.50, 0.26, 0.18);
    vec3 shale = vec3(0.30, 0.28, 0.29);
    col = mix(chalk, ochre, smoothstep(0.16, 0.52, hardness));
    col = mix(col, iron, smoothstep(0.50, 0.82, hardness) * (0.72 + 0.28 * sin(s * 3.1)));
    col = mix(col, shale, smoothstep(0.84, 0.97, hardness));
  } else if (uFormation == 1) {
    // Tilted Danxia terracotta, cream calcite & crimson ironstone
    vec3 cream = vec3(0.89, 0.84, 0.76);
    vec3 sand  = vec3(0.79, 0.54, 0.38);
    vec3 terra = vec3(0.60, 0.27, 0.20);
    vec3 umber = vec3(0.33, 0.21, 0.19);
    col = mix(cream, sand, smoothstep(0.20, 0.52, hardness));
    col = mix(col, terra, smoothstep(0.48, 0.80, hardness));
    col = mix(col, umber, smoothstep(0.82, 0.96, hardness));
  } else {
    // Basalt Interbed: pale volcanic tuff with razor-dark basalt slabs
    vec3 tuff   = vec3(0.83, 0.80, 0.75);
    vec3 ash    = vec3(0.68, 0.65, 0.60);
    vec3 basalt = vec3(0.21, 0.22, 0.24);
    col = mix(tuff, ash, smoothstep(0.2, 0.55, hardness));
    col = mix(col, basalt, smoothstep(0.68, 0.88, hardness));
  }
  col *= (0.91 + 0.13 * fineBand);
  col *= (0.93 + 0.12 * grain);
  return col;
}

vec2 intersectBox(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
  vec3 inv = 1.0 / (rd + sign(rd) * 1e-6);
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  float tn = max(max(tmin.x, tmin.y), tmin.z);
  float tf = min(min(tmax.x, tmax.y), tmax.z);
  return vec2(tn, tf);
}

vec3 calcNormal(vec3 p) {
  const float e = 0.014;
  vec3 g = vec3(
    sampleVol(p - vec3(e,0,0)) - sampleVol(p + vec3(e,0,0)),
    sampleVol(p - vec3(0,e,0)) - sampleVol(p + vec3(0,e,0)),
    sampleVol(p - vec3(0,0,e)) - sampleVol(p + vec3(0,0,e))
  );
  float len = length(g);
  return len > 1e-5 ? g / len : vec3(0.0, 1.0, 0.0);
}

float marchShadow(vec3 ro, vec3 rd) {
  vec2 box = intersectBox(ro, rd, BOX_MIN, BOX_MAX);
  if (box.y < max(box.x, 0.02)) return 1.0;
  float t = max(box.x, 0.028);
  float tEnd = min(box.y, 3.6);
  float stepLen = uQuality == 1 ? 0.024 : 0.038;
  float occ = 1.0;
  for (int i = 0; i < 84; i++) {
    if (t > tEnd) break;
    float d = sampleVol(ro + rd * t);
    if (d > 0.5) return 0.08;
    occ = min(occ, 1.0 - smoothstep(0.30, 0.5, d) * 0.90);
    t += stepLen;
  }
  return clamp(occ, 0.09, 1.0);
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0;
  occ += sampleVol(p + n * 0.045) * 0.52;
  occ += sampleVol(p + n * 0.11) * 0.42;
  occ += sampleVol(p + n * 0.22) * 0.32;
  occ += sampleVol(p + vec3(0.0, 0.14, 0.0)) * 0.24;
  return clamp(1.0 - occ * 1.12, 0.14, 1.0);
}

vec3 galleryBackdrop(vec3 rd) {
  // Warm limestone plaster museum backdrop (lower luminance than blown white so sunlit top rock edge separates crisply!)
  float h = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 low = vec3(0.68, 0.64, 0.58);
  vec3 mid = vec3(0.77, 0.74, 0.69);
  vec3 high = vec3(0.84, 0.81, 0.76);
  vec3 sky = mix(low, mid, smoothstep(0.25, 0.58, h));
  sky = mix(sky, high, smoothstep(0.58, 0.92, h));
  float sunAmt = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += vec3(0.055, 0.044, 0.028) * pow(sunAmt, 5.0);
  return sky;
}

void main() {
  vec2 ndc = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  ndc.x *= uResolution.x / uResolution.y;

  vec3 rd = normalize(uCamForward + uCamRight * (ndc.x * uFovScale) + uCamUp * (ndc.y * uFovScale));
  vec3 ro = uCamPos;
  vec3 sunDir = normalize(uSunDir);

  vec3 col = galleryBackdrop(rd);

  // Intersect ground museum gallery floor / travertine plinth
  float floorT = 1e9;
  if (rd.y < -0.001) {
    float tFloor = (PLINTH_Y - ro.y) / rd.y;
    if (tFloor > 0.0) {
      floorT = tFloor;
      vec3 fp = ro + rd * tFloor;
      float r2 = dot(fp.xz, fp.xz);
      float plinthMask = 1.0 - smoothstep(1.34, 1.38, sqrt(r2));
      float plinthRing = smoothstep(1.30, 1.335, sqrt(r2)) * (1.0 - smoothstep(1.345, 1.375, sqrt(r2)));
      // Crisp museum travertine floor & grounded cast shadow
      float gFloor = noise3(vec3(fp.xz * 12.0, 1.2)) * 0.045;
      vec3 floorBase = mix(vec3(0.73, 0.695, 0.64), vec3(0.66, 0.62, 0.565), plinthMask) - gFloor;
      floorBase -= vec3(0.07) * plinthRing;

      // Real raymarched cast shadow of the carved 3D monolith (sunlight shines straight through carved holes!)
      float sh = marchShadow(fp + vec3(0.0, 0.015, 0.0), sunDir);
      float baseD = sampleVol(vec3(fp.x, -1.06, fp.z));
      float contactAO = 1.0 - smoothstep(0.12, 0.62, baseD) * 0.58;
      vec3 litFloor = floorBase * (0.46 + 0.58 * sh) * contactAO;

      float fog = 1.0 - exp(-0.020 * tFloor * tFloor);
      col = mix(litFloor, col, clamp(fog, 0.0, 1.0));
    }
  }

  // Raymarch the 3D volumetric rock monolith
  vec2 box = intersectBox(ro, rd, BOX_MIN, BOX_MAX);
  float rockT = 1e9;
  if (box.y > max(box.x, 0.0)) {
    float tStart = max(box.x, 0.005);
    float tEnd = min(box.y, floorT);
    float stepSize = uQuality == 1 ? 0.012 : 0.018;
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    float t = tStart + jitter * stepSize;
    float prevT = tStart;
    bool hit = false;

    for (int i = 0; i < 260; i++) {
      if (t > tEnd) break;
      vec3 p = ro + rd * t;
      float d = sampleVol(p);
      if (d >= 0.5) {
        float a = prevT;
        float b = t;
        for (int k = 0; k < 6; k++) {
          float m = 0.5 * (a + b);
          if (sampleVol(ro + rd * m) >= 0.5) b = m;
          else a = m;
        }
        rockT = 0.5 * (a + b);
        hit = true;
        break;
      }
      prevT = t;
      float boost = d < 0.06 ? 2.1 : (d < 0.24 ? 1.35 : 1.0);
      t += stepSize * boost;
    }

    if (hit) {
      vec3 p = ro + rd * rockT;
      vec3 n = calcNormal(p);
      float hardness = rockHardness(p);
      float grain = noise3(p * 34.0) * 0.55 + noise3(p * 86.0) * 0.30 + noise3(p * 170.0) * 0.15;

      // Freshly carved interior rock retains warm sandstone grit & crisp micro-chisel bump
      float sCoord = strataCoord(p);
      float ledgeBump = cos(sCoord * 16.0) * 0.14 + cos(sCoord * 36.0) * 0.08;
      vec3 microGrad = vec3(
        noise3((p + vec3(0.012, 0.0, 0.0)) * 46.0) - grain,
        noise3((p + vec3(0.0, 0.012, 0.0)) * 46.0) - grain + ledgeBump,
        noise3((p + vec3(0.0, 0.0, 0.012)) * 46.0) - grain
      );
      n = normalize(n + microGrad * 0.52);

      vec3 albedo = rockAlbedo(p, hardness, grain);
      albedo *= (0.86 + 0.20 * smoothstep(0.15, 0.85, hardness));

      float ndl = max(dot(n, sunDir), 0.0);
      float sh = ndl > 0.01 ? marchShadow(p + n * 0.025, sunDir) : 0.09;
      float ao = calcAO(p, n);

      vec3 direct = vec3(1.52, 1.38, 1.18) * ndl * sh;
      vec3 skyFill = vec3(0.28, 0.31, 0.36) * (0.45 + 0.55 * n.y) * ao;
      vec3 plinthBounce = vec3(0.26, 0.21, 0.16) * max(-n.y, 0.0) * ao;
      vec3 hVec = normalize(sunDir - rd);
      float spec = pow(max(dot(n, hVec), 0.0), 34.0) * smoothstep(0.50, 0.94, hardness) * sh * 0.28;

      vec3 rockCol = albedo * (direct + skyFill + plinthBounce) + vec3(1.0, 0.95, 0.88) * spec;

      if (uJetActive > 0.01) {
        float distHit = length(p - uJetHit);
        float ring = smoothstep(uJetRadius * 1.15, uJetRadius * 0.82, distHit) *
                     smoothstep(uJetRadius * 0.62, uJetRadius * 0.88, distHit);
        float core = exp(-distHit * distHit / (uJetRadius * uJetRadius * 0.45));
        rockCol = mix(rockCol, vec3(0.95, 0.82, 0.64), (ring * 0.34 + core * 0.20) * uJetActive);
      }

      col = rockCol;
    }
  }

  // Subtle volumetric air-stream haze cue when actively eroding
  if (uJetActive > 0.01) {
    vec3 seg = uJetHit - uJetOrigin;
    float segLen = max(length(seg), 0.001);
    vec3 segDir = seg / segLen;
    // Closest distance between camera ray and jet ray segment
    vec3 w0 = ro - uJetOrigin;
    float a = 1.0;
    float b = dot(rd, segDir);
    float c = 1.0;
    float d = dot(rd, w0);
    float e = dot(segDir, w0);
    float denom = max(a * c - b * b, 1e-4);
    float sRay = (b * e - c * d) / denom;
    float tSeg = clamp((a * e - b * d) / denom, 0.0, segLen);
    if (sRay > 0.0 && sRay < min(rockT, floorT)) {
      vec3 pRay = ro + rd * sRay;
      vec3 pSeg = uJetOrigin + segDir * tSeg;
      float coneR = mix(0.018, uJetRadius * 0.92, tSeg / segLen);
      float dist = length(pRay - pSeg);
      float streak = 0.6 + 0.4 * sin(tSeg * 24.0 - uTime * 34.0);
      float haze = exp(-(dist * dist) / (coneR * coneR * 0.45)) * smoothstep(0.0, 0.25, tSeg / segLen);
      col = mix(col, vec3(0.95, 0.91, 0.83), haze * 0.22 * streak * uJetActive);
    }
  }

  // Filmic gentle roll-off + sRGB gamma
  col = col / (col + vec3(0.92)) * 1.88;
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`,uc=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in float aLife;
layout(location = 2) in float aSize;
layout(location = 3) in vec3 aColor;

uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform vec2 uResolution;

out float vLife;
out vec3 vColor;

void main() {
  vec3 rel = aPos - uCamPos;
  float z = dot(rel, uCamForward);
  if (z <= 0.1 || aLife <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vLife = 0.0;
    vColor = aColor;
    return;
  }
  float aspect = uResolution.x / uResolution.y;
  float x = dot(rel, uCamRight) / (z * uFovScale * aspect);
  float y = dot(rel, uCamUp) / (z * uFovScale);
  gl_Position = vec4(x, y, 0.0, 1.0);
  gl_PointSize = clamp((aSize * uResolution.y) / (z * 260.0), 1.5, 9.0);
  vLife = aLife;
  vColor = aColor;
}
`,dc=`#version 300 es
precision highp float;

in float vLife;
in vec3 vColor;
out vec4 fragColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float alpha = smoothstep(0.25, 0.02, r2) * smoothstep(0.0, 0.2, vLife) * smoothstep(1.0, 0.45, vLife) * 0.78;
  fragColor = vec4(vColor, alpha);
}
`;class hc{channel=null;windGain=null;windFilter=null;gritGain=null;gritFilter=null;sources=[];hub;active=!1;constructor(e){this.hub=e}ensureInit(){if(this.channel)return!0;const e=this.hub.createChannel(.8);if(!e)return!1;this.channel=e;const{ctx:t,bus:n}=e,s=t.sampleRate*2,r=t.createBuffer(1,s,t.sampleRate),a=r.getChannelData(0);let o=0,c=0,l=0;for(let v=0;v<s;v++){const b=Math.random()*2-1;o=.997*o+b*.029,c=.985*c+b*.032,l=.95*l+b*.048,a[v]=(o+c+l+b*.08)*.45}const u=t.createBuffer(1,s,t.sampleRate),h=u.getChannelData(0);for(let v=0;v<s;v++)h[v]=Math.random()<.018?(Math.random()*2-1)*.9:0;const d=t.createBufferSource();d.buffer=r,d.loop=!0,this.windFilter=t.createBiquadFilter(),this.windFilter.type="bandpass",this.windFilter.frequency.value=420,this.windFilter.Q.value=1.6,this.windGain=t.createGain(),this.windGain.gain.value=0,d.connect(this.windFilter).connect(this.windGain).connect(n),d.start();const g=t.createBufferSource();return g.buffer=u,g.loop=!0,this.gritFilter=t.createBiquadFilter(),this.gritFilter.type="highpass",this.gritFilter.frequency.value=2400,this.gritGain=t.createGain(),this.gritGain.gain.value=0,g.connect(this.gritFilter).connect(this.gritGain).connect(n),g.start(),this.sources=[d,g],this.active=!0,!0}update(e,t,n){if(!this.hub.isEnabled()){if(this.windGain&&this.channel){const l=this.channel.ctx.currentTime;this.windGain.gain.setTargetAtTime(0,l,.06),this.gritGain?.gain.setTargetAtTime(0,l,.05)}return}if(!this.ensureInit()||!this.channel||!this.windGain||!this.windFilter||!this.gritGain||!this.gritFilter)return;const s=this.channel.ctx.currentTime,a=e?.16+.22*t:.025,o=e?360+n*640+t*280:280,c=e?.05+t*(.28+.18*(1-n)):0;this.windGain.gain.setTargetAtTime(a,s,.05),this.windFilter.frequency.setTargetAtTime(o,s,.06),this.gritGain.gain.setTargetAtTime(c,s,.04),this.gritFilter.frequency.setTargetAtTime(1900+n*2400,s,.06)}dispose(){if(this.active){this.active=!1;for(const e of this.sources)try{e.stop(),e.disconnect()}catch{}this.sources=[],this.channel?.dispose(),this.channel=null}}}function ds(i){const e=Math.hypot(i[0],i[1],i[2])||1;return[i[0]/e,i[1]/e,i[2]/e]}function io(i,e){return[i[1]*e[2]-i[2]*e[1],i[2]*e[0]-i[0]*e[2],i[0]*e[1]-i[1]*e[0]]}const fc={meta:{index:"01",id:"aeolian-strata",slug:"aeolian-strata",titleZh:"风蚀岩层",titleEn:"Aeolian Strata",medium:"WebGL2 3D Volume Raymarching · 减法风化",tagline:"在日光展厅以定向风沙吹蚀软硬各异的 3D 沉积岩碑，亲手掏出悬檐与穿洞。",accent:"#8f4730",bgTone:"#efeae1",textTone:"#24211d"},mount(i){const e=document.createElement("section");e.className="aeolian-root",e.dataset.mode="fine",e.setAttribute("aria-label","风蚀岩层 3D 体积风化体验");const t=document.createElement("canvas");t.className="aeolian-canvas",e.appendChild(t);const n=document.createElement("header");n.className="aeolian-top";const s=document.createElement("button");s.className="aeolian-back",s.type="button",s.textContent="← 展厅",s.addEventListener("click",()=>i.navigate("/"));const r=document.createElement("div");r.className="aeolian-title-block",r.innerHTML='<div class="aeolian-index">01 · AEOLIAN STRATA</div><h1 class="aeolian-title">风蚀岩层</h1>';const a=document.createElement("button");a.className="aeolian-sound",a.type="button";const o=oe=>{a.textContent=oe?"风声：开":"风声：关",a.setAttribute("aria-pressed",String(oe))};o(i.audio.isEnabled()),a.addEventListener("click",()=>{i.audio.toggle()});const c=i.audio.onChange(o);n.append(s,r,a),e.appendChild(n);const l=document.createElement("aside");l.className="aeolian-mass-ruler",l.setAttribute("aria-live","polite"),l.innerHTML=`
      <span class="aeolian-ruler-label">存余岩体</span>
      <div class="aeolian-ruler-track"><div class="aeolian-ruler-fill" style="height:100%"></div></div>
      <span class="aeolian-mass-value">100.0%</span>
    `;const u=l.querySelector(".aeolian-ruler-fill"),h=l.querySelector(".aeolian-mass-value");e.appendChild(l);const d=document.createElement("div");d.className="aeolian-dock";const g=document.createElement("div");g.className="aeolian-hint",g.textContent="在岩体上按住拖动发射风沙吹蚀软岩层（右键或切至「环绕」可 360° 检视掏空的孔洞；键盘方向键亦可旋转）。";const v=document.createElement("div");v.className="aeolian-controls";const b=document.createElement("div");b.className="aeolian-group",b.setAttribute("role","group"),b.setAttribute("aria-label","风嘴与观察模式");const p={fine:document.createElement("button"),broad:document.createElement("button"),orbit:document.createElement("button")},f={fine:"细风刀",broad:"宽风沙",orbit:"环绕检视"};Object.keys(p).forEach(oe=>{const Q=p[oe];Q.type="button",Q.className="aeolian-btn",Q.textContent=f[oe],Q.setAttribute("aria-pressed",String(oe==="fine")),Q.addEventListener("click",()=>$(oe)),b.appendChild(Q)});const y=document.createElement("div");y.className="aeolian-group",y.setAttribute("role","group"),y.setAttribute("aria-label","地质岩层");const w=[];[0,1,2].forEach(oe=>{const Q=document.createElement("button");Q.type="button",Q.className="aeolian-btn",Q.textContent=ir[oe].zh,Q.setAttribute("aria-pressed",String(oe===0)),Q.addEventListener("click",()=>pe(oe)),y.appendChild(Q),w.push(Q)});const m=document.createElement("div");m.className="aeolian-group";const R=document.createElement("button");R.type="button",R.className="aeolian-btn",R.textContent="新石碑",R.addEventListener("click",()=>pe(C.formation)),m.appendChild(R),v.append(b,y,m),d.append(g,v),e.appendChild(d),i.container.appendChild(e);const{gl:M,caps:P}=Ks(t,{antialias:!1});if(!M||!P.ok)return Bi(e,"当前浏览器环境不支持 WebGL2 3D 体积渲染","《风蚀岩层》依赖 WebGL2 三维纹理与实时光线步进，请在支持硬件 WebGL2 的现代浏览器中打开。",()=>i.navigate("/")),{unmount(){c(),e.remove()}};const x=fn(M,Nn,cc),T=fn(M,uc,dc),W=M.createVertexArray(),C=new lc(0),N=M.createTexture();M.bindTexture(M.TEXTURE_3D,N),M.texParameteri(M.TEXTURE_3D,M.TEXTURE_MIN_FILTER,M.LINEAR),M.texParameteri(M.TEXTURE_3D,M.TEXTURE_MAG_FILTER,M.LINEAR),M.texParameteri(M.TEXTURE_3D,M.TEXTURE_WRAP_S,M.CLAMP_TO_EDGE),M.texParameteri(M.TEXTURE_3D,M.TEXTURE_WRAP_T,M.CLAMP_TO_EDGE),M.texParameteri(M.TEXTURE_3D,M.TEXTURE_WRAP_R,M.CLAMP_TO_EDGE),M.pixelStorei(M.UNPACK_ALIGNMENT,1),M.texImage3D(M.TEXTURE_3D,0,M.R8,es,es,es,0,M.RED,M.UNSIGNED_BYTE,C.data),C.consumeDirtyBox();const E=700,G=[],I=new Float32Array(E*8),z=M.createVertexArray(),B=M.createBuffer();M.bindVertexArray(z),M.bindBuffer(M.ARRAY_BUFFER,B),M.bufferData(M.ARRAY_BUFFER,I.byteLength,M.DYNAMIC_DRAW),M.enableVertexAttribArray(0),M.vertexAttribPointer(0,3,M.FLOAT,!1,32,0),M.enableVertexAttribArray(1),M.vertexAttribPointer(1,1,M.FLOAT,!1,32,12),M.enableVertexAttribArray(2),M.vertexAttribPointer(2,1,M.FLOAT,!1,32,16),M.enableVertexAttribArray(3),M.vertexAttribPointer(3,3,M.FLOAT,!1,32,20),M.bindVertexArray(null);const ee={uVolume:M.getUniformLocation(x,"uVolume"),uResolution:M.getUniformLocation(x,"uResolution"),uCamPos:M.getUniformLocation(x,"uCamPos"),uCamRight:M.getUniformLocation(x,"uCamRight"),uCamUp:M.getUniformLocation(x,"uCamUp"),uCamForward:M.getUniformLocation(x,"uCamForward"),uFovScale:M.getUniformLocation(x,"uFovScale"),uTime:M.getUniformLocation(x,"uTime"),uFormation:M.getUniformLocation(x,"uFormation"),uSunDir:M.getUniformLocation(x,"uSunDir"),uJetOrigin:M.getUniformLocation(x,"uJetOrigin"),uJetHit:M.getUniformLocation(x,"uJetHit"),uJetActive:M.getUniformLocation(x,"uJetActive"),uJetRadius:M.getUniformLocation(x,"uJetRadius"),uQuality:M.getUniformLocation(x,"uQuality")},j={uCamPos:M.getUniformLocation(T,"uCamPos"),uCamRight:M.getUniformLocation(T,"uCamRight"),uCamUp:M.getUniformLocation(T,"uCamUp"),uCamForward:M.getUniformLocation(T,"uCamForward"),uFovScale:M.getUniformLocation(T,"uFovScale"),uResolution:M.getUniformLocation(T,"uResolution")},me=new hc(i.audio),be=new Oi("aeolian-strata",P.renderer);let de="fine",ge=i.reducedMotion,$e=.54,De=.54,q=.24,K=.24,te=3.55,_e=3.55,se=.54,Se=1,st=1,Xe=1,Je=0,Ve=!1,Ae="erode",rt=0,L=0,Ke=0,He=0,tt=0,Me=[0,0,3],A=[0,0,0],_=.5,F=0;const Z=new Map;let re=0;function $(oe){de=oe,e.dataset.mode=oe,Object.keys(p).forEach(Q=>{p[Q].setAttribute("aria-pressed",String(Q===oe))})}function Pe(){const oe=C.massPercent();u.style.setProperty("--mass",`${oe.toFixed(1)}%`),u.style.height=window.innerWidth<=768?"100%":`${oe.toFixed(1)}%`,u.style.width=window.innerWidth<=768?`${oe.toFixed(1)}%`:"100%",h.textContent=`${oe.toFixed(1)}%`}function pe(oe){C.reset(oe),w.forEach((Q,he)=>Q.setAttribute("aria-pressed",String(he===oe))),we(),G.length=0,Je=0,Pe()}function we(){const oe=C.consumeDirtyBox();if(!oe)return;const Q=es;M.bindTexture(M.TEXTURE_3D,N),M.pixelStorei(M.UNPACK_ALIGNMENT,1);const he=oe.maxX-oe.minX+1,qe=oe.maxY-oe.minY+1,We=oe.maxZ-oe.minZ+1;if(he===Q&&qe===Q&&We===Q){M.texSubImage3D(M.TEXTURE_3D,0,0,0,0,Q,Q,Q,M.RED,M.UNSIGNED_BYTE,C.data);return}const Fe=new Uint8Array(he*qe*We);let nt=0;for(let lt=oe.minZ;lt<=oe.maxZ;lt++){const ie=lt*Q*Q;for(let ye=oe.minY;ye<=oe.maxY;ye++){const Ie=ie+ye*Q+oe.minX;Fe.set(C.data.subarray(Ie,Ie+he),nt),nt+=he}}M.texSubImage3D(M.TEXTURE_3D,0,oe.minX,oe.minY,oe.minZ,he,qe,We,M.RED,M.UNSIGNED_BYTE,Fe)}function Ee(){const oe=[0,-.05,0],Q=[oe[0]+Math.sin($e)*Math.cos(q)*te,oe[1]+Math.sin(q)*te,oe[2]+Math.cos($e)*Math.cos(q)*te],he=ds([oe[0]-Q[0],oe[1]-Q[1],oe[2]-Q[2]]),qe=ds(io(he,[0,1,0])),We=ds(io(qe,he));return{pos:Q,right:qe,up:We,forward:he}}function ue(oe,Q,he,qe,We){if(!ge)for(let Fe=0;Fe<qe;Fe++){G.length>=E&&G.shift();const nt=.22,lt=he[0]*.9+Q[0]*.65+(Math.random()-.5)*1.1,ie=he[1]*.6+Q[1]*.55+(Math.random()-.2)*.8,ye=he[2]*.9+Q[2]*.65+(Math.random()-.5)*1.1,Ie=.85-We*.45;G.push({x:oe[0]+(Math.random()-.5)*nt,y:oe[1]+(Math.random()-.5)*nt,z:oe[2]+(Math.random()-.5)*nt,vx:lt,vy:ie,vz:ye,life:.01,maxLife:.55+Math.random()*.65,size:1.8+Math.random()*2.8,r:Math.min(.95,Ie+.08),g:Math.max(.25,Ie*.78),b:Math.max(.2,Ie*.58)})}}function fe(oe,Q){const he=t.getBoundingClientRect();rt=(oe-he.left)/Math.max(1,he.width)*2-1,L=1-(Q-he.top)/Math.max(1,he.height)*2}const Le=oe=>{if(oe.target===t){if(i.audio.unlockIfEnabled(),t.setPointerCapture(oe.pointerId),Z.set(oe.pointerId,{x:oe.clientX,y:oe.clientY}),fe(oe.clientX,oe.clientY),Ke=oe.clientX,He=oe.clientY,Z.size===2){const Q=[...Z.values()];re=Math.hypot(Q[0].x-Q[1].x,Q[0].y-Q[1].y),Ae="orbit",Ve=!0;return}Ve=!0,Ae=oe.button===2||oe.shiftKey||de==="orbit"?"orbit":"erode",e.classList.toggle("is-dragging",Ae==="orbit")}},Re=oe=>{if(Z.has(oe.pointerId)&&Z.set(oe.pointerId,{x:oe.clientX,y:oe.clientY}),fe(oe.clientX,oe.clientY),Z.size===2){const Q=[...Z.values()],he=Math.hypot(Q[0].x-Q[1].x,Q[0].y-Q[1].y);re>0&&(_e=Math.max(2.35,Math.min(5.2,_e-(he-re)*.008))),re=he;return}if(Ve&&Ae==="orbit"){const Q=oe.clientX-Ke,he=oe.clientY-He;De-=Q*.0072,K=Math.max(-.08,Math.min(1.02,K+he*.0062))}Ke=oe.clientX,He=oe.clientY},xe=oe=>{Z.delete(oe.pointerId),Z.size<2&&(re=0),Z.size===0&&(Ve=!1,e.classList.remove("is-dragging"))},ce=oe=>{oe.preventDefault(),_e=Math.max(2.35,Math.min(5.2,_e+oe.deltaY*.0022))},D=oe=>oe.preventDefault(),ne=oe=>{oe.key==="Escape"?i.navigate("/"):oe.key==="ArrowLeft"?De-=.22:oe.key==="ArrowRight"?De+=.22:oe.key==="ArrowUp"?K=Math.min(1,K+.14):oe.key==="ArrowDown"?K=Math.max(-.06,K-.14):oe.key===" "?(oe.preventDefault(),$(de==="orbit"?"fine":de==="fine"?"broad":"orbit")):oe.key==="1"?pe(0):oe.key==="2"?pe(1):oe.key==="3"?pe(2):(oe.key==="r"||oe.key==="R")&&pe(C.formation)};t.addEventListener("pointerdown",Le),window.addEventListener("pointermove",Re),window.addEventListener("pointerup",xe),window.addEventListener("pointercancel",xe),t.addEventListener("wheel",ce,{passive:!1}),t.addEventListener("contextmenu",D),window.addEventListener("keydown",ne);const le=()=>{const oe=e.getBoundingClientRect();Xe=zi(oe.width<600?1.25:1.5),Se=Math.max(1,Math.floor(oe.width*Xe)),st=Math.max(1,Math.floor(oe.height*Xe)),t.width=Se,t.height=st;const Q=oe.width<oe.height;se=Q?.68:.52,_e=Q?4.55:3.65,Je===0&&(te=_e)};le();const ve=new ResizeObserver(le);ve.observe(e);const ae=i.onReducedMotionChange(oe=>{ge=oe});let X=0,Te=performance.now(),ke=0,Ze=!1;const Ge=oe=>{if(Ze)return;const Q=be.tick(oe),he=Math.min(.05,Q/1e3),qe=(oe-Te)*.001;!Ve&&!ge&&(De+=he*.045);const We=ge?.35:1-Math.exp(-9.5*he);$e+=(De-$e)*We,q+=(K-q)*We,te+=(_e-te)*We;const Fe=Ee(),nt=Se/Math.max(1,st);let lt=!1;const ie=de==="broad"?.36:.24,ye=de==="broad"?2.15:3.25;if(Ve&&Ae==="erode"){const at=ds([Fe.forward[0]+Fe.right[0]*(rt*nt*se)+Fe.up[0]*(L*se),Fe.forward[1]+Fe.right[1]*(rt*nt*se)+Fe.up[1]*(L*se),Fe.forward[2]+Fe.right[2]*(rt*nt*se)+Fe.up[2]*(L*se)]),Oe=C.raycast(Fe.pos,at);if(Oe){lt=!0,Me=[Fe.pos[0]+Fe.right[0]*rt*.4,Fe.pos[1]+Fe.up[1]*L*.4,Fe.pos[2]],A=Oe.point;const J=C.erode(Oe.point,Oe.normal,at,ie,ye,he);we(),_=J.hardness,F=Math.min(1,.35+J.removedVoxels*.03),J.removedVoxels>0&&(Je++,Pe(),Je>8&&(g.style.opacity="0.42")),ue(Oe.point,Oe.normal,at,Math.min(14,3+Math.ceil(J.removedVoxels*.35)),J.hardness)}}tt+=((lt?1:0)-tt)*Math.min(1,he*14),me.update(lt,F,_);let Ie=0;for(let at=G.length-1;at>=0;at--){const Oe=G[at];if(Oe.life+=he/Oe.maxLife,Oe.life>=1){G.splice(at,1);continue}Oe.vy-=1.65*he,Oe.vx*=1-.8*he,Oe.vz*=1-.8*he,Oe.x+=Oe.vx*he,Oe.y+=Oe.vy*he,Oe.z+=Oe.vz*he,Oe.y<-1.13&&(Oe.y=-1.13,Oe.vy*=-.18,Oe.vx*=.6,Oe.vz*=.6);const J=Ie*8;I[J]=Oe.x,I[J+1]=Oe.y,I[J+2]=Oe.z,I[J+3]=Oe.life,I[J+4]=Oe.size,I[J+5]=Oe.r,I[J+6]=Oe.g,I[J+7]=Oe.b,Ie++}if(M.viewport(0,0,Se,st),M.disable(M.BLEND),M.useProgram(x),M.bindVertexArray(W),M.activeTexture(M.TEXTURE0),M.bindTexture(M.TEXTURE_3D,N),M.uniform1i(ee.uVolume,0),M.uniform2f(ee.uResolution,Se,st),M.uniform3fv(ee.uCamPos,Fe.pos),M.uniform3fv(ee.uCamRight,Fe.right),M.uniform3fv(ee.uCamUp,Fe.up),M.uniform3fv(ee.uCamForward,Fe.forward),M.uniform1f(ee.uFovScale,se),M.uniform1f(ee.uTime,qe),M.uniform1i(ee.uFormation,C.formation),M.uniform3f(ee.uSunDir,.84,.5,.34),M.uniform3fv(ee.uJetOrigin,Me),M.uniform3fv(ee.uJetHit,A),M.uniform1f(ee.uJetActive,tt),M.uniform1f(ee.uJetRadius,ie),M.uniform1i(ee.uQuality,Se>900?1:0),M.drawArrays(M.TRIANGLES,0,3),Ie>0&&(M.enable(M.BLEND),M.blendFunc(M.SRC_ALPHA,M.ONE_MINUS_SRC_ALPHA),M.useProgram(T),M.bindVertexArray(z),M.bindBuffer(M.ARRAY_BUFFER,B),M.bufferSubData(M.ARRAY_BUFFER,0,I.subarray(0,Ie*8)),M.uniform3fv(j.uCamPos,Fe.pos),M.uniform3fv(j.uCamRight,Fe.right),M.uniform3fv(j.uCamUp,Fe.up),M.uniform3fv(j.uCamForward,Fe.forward),M.uniform1f(j.uFovScale,se),M.uniform2f(j.uResolution,Se,st),M.drawArrays(M.POINTS,0,Ie)),ke+=Q,ke>250){ke=0;const at=be.snapshot(Xe,Se,st,ge,{massPercent:Number(C.massPercent().toFixed(2)),formation:ir[C.formation].en,mode:de,erodedSteps:Je,particles:Ie});window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.telemetry=at),i.reportTelemetry("aeolian-strata",at.extra)}X=requestAnimationFrame(Ge)};return X=requestAnimationFrame(Ge),{getStateSnapshot(){return{massPercent:Number(C.massPercent().toFixed(2)),formation:ir[C.formation].en,mode:de,erodedSteps:Je}},unmount(){Ze=!0,cancelAnimationFrame(X),ve.disconnect(),c(),ae(),me.dispose(),t.removeEventListener("pointerdown",Le),window.removeEventListener("pointermove",Re),window.removeEventListener("pointerup",xe),window.removeEventListener("pointercancel",xe),t.removeEventListener("wheel",ce),t.removeEventListener("contextmenu",D),window.removeEventListener("keydown",ne),M.deleteTexture(N),M.deleteBuffer(B),M.deleteVertexArray(z),M.deleteVertexArray(W),M.deleteProgram(x),M.deleteProgram(T),e.remove()}}}},ml=`
uniform vec4 uElemPos[4];
uniform int uElemKind[4];

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Signed distance & clean analytical 3D optical surface height & gradient for 4 flint-glass elements
vec4 evalGlassElement(vec2 p, int idx) {
  vec4 ep = uElemPos[idx];
  int kind = uElemKind[idx];
  vec2 lp = rot2(-ep.z) * (p - ep.xy) / ep.w;
  float sd = 1.0;
  float h = 0.0;
  vec2 gradLocal = vec2(0.0);

  if (kind == 0) {
    // Clean faceted Equilateral Flint-Glass Prism (planar crystal wedge slope -> pure directional rainbow dispersion, zero swirl!)
    const float k = 1.7320508;
    vec2 q = lp;
    q.x = abs(q.x) - 0.84;
    q.y = q.y + 0.84 / k;
    if (q.x + k * q.y > 0.0) q = vec2(q.x - k * q.y, -k * q.x - q.y) * 0.5;
    q.x -= clamp(q.x, -1.68, 0.0);
    sd = -length(q) * sign(q.y);
    if (sd < 0.0) {
      // Smoothly beveled 2-plane optical wedge prism (deflects light cleanly to one side with crisp RGB dispersion!)
      float bevel = smoothstep(0.0, -0.14, sd);
      h = 0.24 + clamp(-sd * 0.85, 0.0, 0.36);
      // Clean constant planar optical wedge tilt + subtle edge chamfer
      vec2 edgeDir = normalize(lp + vec2(1e-4));
      gradLocal = mix(edgeDir * 0.65, vec2(0.76, 0.18), bevel);
    }
  } else if (kind == 1) {
    // Biconvex Focusing Crown-Glass Lens (smooth spherical cap -> crisp converging caustic focus!)
    float r = length(lp);
    sd = r - 0.78;
    if (sd < 0.0) {
      float t = clamp(1.0 - (r * r) / (0.86 * 0.86), 0.0, 1.0);
      h = 0.14 + 0.38 * sqrt(t);
      gradLocal = -lp * 0.78;
    }
  } else if (kind == 2) {
    // Concave Diverging Optical Block (smooth optical bowl)
    vec2 b = vec2(0.70, 0.52);
    vec2 d = abs(lp) - b;
    sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.14;
    if (sd < 0.0) {
      float r2 = dot(lp, lp);
      h = 0.14 + 0.28 * clamp(r2 / 0.75, 0.0, 1.0);
      gradLocal = lp * 0.76;
    }
  } else {
    // Crystal Fluted Architectural Glass Bar (gentle clear optical ribs, NOT opaque barcode!)
    vec2 b = vec2(0.88, 0.28);
    vec2 d = abs(lp) - b;
    sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.07;
    if (sd < 0.0) {
      h = 0.20 + 0.048 * sin(lp.x * 11.0);
      gradLocal = vec2(cos(lp.x * 11.0) * 0.62, -lp.y * 0.45);
    }
  }

  vec2 gradWorld = rot2(ep.z) * gradLocal;
  return vec4(sd * ep.w, h, gradWorld.x, gradWorld.y);
}
`,pc=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevWave;
uniform vec2 uTexel;
uniform vec4 uDrop;
uniform vec4 uWake;
uniform float uDamping;
uniform float uTime;
uniform int uAmbient;

void main() {
  vec4 cur = texture(uPrevWave, vUv);
  float h = cur.r;
  float v = cur.g;

  float hL = texture(uPrevWave, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture(uPrevWave, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture(uPrevWave, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture(uPrevWave, vUv + vec2(0.0, uTexel.y)).r;

  float lap = (hL + hR + hD + hU - 4.0 * h);
  v += lap * 0.24;
  v *= uDamping;
  h += v;

  vec2 edge = min(vUv, 1.0 - vUv);
  float wallFade = smoothstep(0.0, 0.04, min(edge.x, edge.y));
  h *= mix(0.90, 1.0, wallFade);
  v *= mix(0.86, 1.0, wallFade);

  if (abs(uDrop.w) > 0.0001) {
    float d = length(vUv - uDrop.xy);
    v += exp(-(d * d) / (uDrop.z * uDrop.z)) * uDrop.w;
  }

  if (abs(uWake.w) > 0.0001) {
    float d = length(vUv - uWake.xy);
    v += exp(-pow((d - uWake.z) / (uWake.z * 0.52), 2.0)) * uWake.w;
  }

  if (uAmbient == 1) {
    vec2 src1 = vec2(0.5 + 0.34 * cos(uTime * 0.40), 0.5 + 0.34 * sin(uTime * 0.34));
    vec2 src2 = vec2(0.5 - 0.30 * sin(uTime * 0.27), 0.5 + 0.30 * cos(uTime * 0.45));
    float d1 = length(vUv - src1);
    float d2 = length(vUv - src2);
    v += exp(-(d1 * d1) / 0.0014) * sin(uTime * 4.8) * 0.0064;
    v += exp(-(d2 * d2) / 0.0014) * cos(uTime * 4.1) * 0.0052;
  }

  h = clamp(h, -1.2, 1.2);
  v = clamp(v, -0.6, 0.6);

  float gx = (hR - hL) * 0.5;
  float gy = (hU - hD) * 0.5;
  fragColor = vec4(h, v, gx, gy);
}
`,mc=`#version 300 es
precision highp float;

uniform sampler2D uWaveTex;
uniform int uGridSize;
uniform int uChannel;
uniform vec3 uLightDir;
uniform float uWaterDepth;
`+ml+`

out vec3 vColor;
out float vEnergy;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 computeNormal(vec2 basinP, out bool inGlass, out float glassHeight) {
  vec2 wUv = clamp(basinP * 0.5 + 0.5, 0.004, 0.996);
  vec4 w = texture(uWaveTex, wUv);
  vec2 waterSlope = w.ba * 22.0;

  inGlass = false;
  glassHeight = 0.0;
  vec2 totalSlope = waterSlope;

  for (int i = 0; i < 4; i++) {
    vec4 g = evalGlassElement(basinP, i);
    if (g.x < 0.0) {
      inGlass = true;
      glassHeight = g.y;
      float edgeMask = smoothstep(0.0, -0.025, g.x);
      totalSlope = mix(waterSlope, g.zw * 1.15 + waterSlope * 0.14, edgeMask);
      break;
    }
  }
  return normalize(vec3(-totalSlope.x, 1.0, -totalSlope.y));
}

vec2 traceFloor(vec2 basinP, float iorWater, float iorGlass, out bool hitGlass) {
  float gh;
  vec3 n = computeNormal(basinP, hitGlass, gh);
  vec3 inc = normalize(-uLightDir);
  float ior = hitGlass ? iorGlass : iorWater;
  vec3 refr = refract(inc, n, 1.0 / ior);
  if (length(refr) < 0.001) refr = inc;
  float travelY = uWaterDepth + (hitGlass ? gh * 0.65 : 0.0);
  float t = travelY / max(-refr.y, 0.22);
  return basinP + refr.xz * t;
}

void main() {
  int idx = gl_VertexID;
  int gx = idx % uGridSize;
  int gy = idx / uGridSize;
  vec2 cell = vec2(float(gx), float(gy));
  vec2 jitter = vec2(hash21(cell + 1.3), hash21(cell + 7.9)) - 0.5;
  vec2 basinP = ((cell + 0.5 + jitter * 0.65) / float(uGridSize) * 2.0 - 1.0) * 1.16;

  float iorWater = (uChannel == 0) ? 1.318 : ((uChannel == 1) ? 1.342 : 1.374);
  float iorGlass = (uChannel == 0) ? 1.460 : ((uChannel == 1) ? 1.555 : 1.670);

  bool inGlass;
  vec2 floorP = traceFloor(basinP, iorWater, iorGlass, inGlass);

  // Smoothly cull photons outside basin interior so ZERO straight rectangular border pileup ever occurs!
  float maxEdge = max(abs(floorP.x), abs(floorP.y));
  float borderFade = 1.0 - smoothstep(0.92, 0.995, maxEdge);
  if (borderFade <= 0.001) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
    vColor = vec3(0.0);
    vEnergy = 0.0;
    return;
  }

  float eps = 2.0 / float(uGridSize);
  bool dummy;
  vec2 floorPx = traceFloor(basinP + vec2(eps, 0.0), iorWater, iorGlass, dummy);
  vec2 floorPy = traceFloor(basinP + vec2(0.0, eps), iorWater, iorGlass, dummy);
  vec2 dX = (floorPx - floorP) / eps;
  vec2 dY = (floorPy - floorP) / eps;
  float area = abs(dX.x * dY.y - dX.y * dY.x);
  float convergence = clamp(1.10 / (area + 0.16), 0.16, 6.2);

  vec3 tint = (uChannel == 0)
    ? vec3(1.15, 0.28, 0.05)
    : ((uChannel == 1) ? vec3(0.20, 1.08, 0.38) : vec3(0.08, 0.44, 1.20));

  vColor = tint;
  float glassBoost = inGlass ? 1.38 : 1.0;
  // Soft overlapping Gaussian splats coalesce into silky ribbons instead of single-pixel confetti!
  vEnergy = pow(convergence, 1.20) * 0.058 * glassBoost * borderFade;

  gl_Position = vec4(floorP, 0.0, 1.0);
  gl_PointSize = clamp(5.2 + (1.0 / (convergence + 0.55)) * 2.2, 4.4, 7.6);
}
`,gc=`#version 300 es
precision highp float;

in vec3 vColor;
in float vEnergy;
out vec4 fragColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float kernel = exp(-r2 * 11.5);
  fragColor = vec4(vColor * vEnergy * kernel, 1.0);
}
`,vc=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSrc;
uniform vec2 uStep;

void main() {
  // 9-tap separable Gaussian filter merging photon splats into velvety liquid caustic filaments
  vec3 sum = texture(uSrc, vUv).rgb * 0.227027;
  sum += texture(uSrc, vUv + uStep * 1.3846).rgb * 0.316216;
  sum += texture(uSrc, vUv - uStep * 1.3846).rgb * 0.316216;
  sum += texture(uSrc, vUv + uStep * 3.2308).rgb * 0.070270;
  sum += texture(uSrc, vUv - uStep * 3.2308).rgb * 0.070270;
  fragColor = vec4(sum, 1.0);
}
`,xc=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uWaveTex;
uniform sampler2D uCausticTex;
uniform vec2 uResolution;
uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform vec3 uLightDir;
uniform float uWaterDepth;
uniform int uSelectedElem;
uniform float uTime;
`+ml+`

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbmStone(vec2 p) {
  return noise2(p * 8.0) * 0.52 + noise2(p * 24.0) * 0.30 + noise2(p * 64.0) * 0.18;
}

vec3 sampleFloorColor(vec2 floorBasinPos) {
  vec2 fUv = floorBasinPos * 0.5 + 0.5;
  float inside = smoothstep(-0.005, 0.015, fUv.x) * smoothstep(1.005, 0.985, fUv.x) *
                 smoothstep(-0.005, 0.015, fUv.y) * smoothstep(1.005, 0.985, fUv.y);
  if (inside < 0.01) {
    float grain = fbmStone(floorBasinPos * 2.4);
    return vec3(0.024, 0.032, 0.042) * (0.85 + 0.35 * grain);
  }

  float stone = fbmStone(floorBasinPos * 2.8);
  vec2 tileGrid = abs(fract(floorBasinPos * 2.5 + 0.5) - 0.5);
  float seam = smoothstep(0.482, 0.496, max(tileGrid.x, tileGrid.y));
  vec3 stoneAlbedo = mix(vec3(0.072, 0.086, 0.098), vec3(0.125, 0.142, 0.154), stone);
  stoneAlbedo *= (1.0 - seam * 0.45);

  vec3 caust = texture(uCausticTex, clamp(fUv, 0.004, 0.996)).rgb;

  vec2 edgeDist = 1.0 - abs(floorBasinPos);
  float wallAO = smoothstep(0.0, 0.20, min(edgeDist.x, edgeDist.y));

  vec3 absorb = exp(-vec3(0.30, 0.14, 0.10) * uWaterDepth);
  // Silky luminous caustic light filaments playing cleanly across dark carved stone
  vec3 lit = stoneAlbedo * (0.14 + 0.14 * wallAO + caust * 2.45) * absorb;
  lit += caust * vec3(0.48, 0.52, 0.56) * absorb * (0.68 + 0.32 * stone);
  return lit * inside + vec3(0.022, 0.028, 0.036) * (1.0 - inside);
}

void main() {
  vec2 ndc = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  ndc.x *= uResolution.x / uResolution.y;

  vec3 rd = normalize(uCamForward + uCamRight * (ndc.x * uFovScale) + uCamUp * (ndc.y * uFovScale));
  vec3 ro = uCamPos;
  vec3 lightDir = normalize(uLightDir);

  vec3 col = vec3(0.024, 0.030, 0.038);

  if (rd.y < -0.001) {
    float tDeck = (0.048 - ro.y) / rd.y;
    vec3 pDeck = ro + rd * tDeck;
    vec2 ad = abs(pDeck.xz);
    float maxAD = max(ad.x, ad.y);

    if (maxAD >= 1.0) {
      float grain = fbmStone(pDeck.xz * 4.2);
      float outerDrop = 1.0 - smoothstep(1.15, 1.17, maxAD);
      vec3 slate = vec3(0.064, 0.072, 0.082) * (0.86 + 0.28 * grain);
      vec3 table = vec3(0.022, 0.028, 0.035) * (0.90 + 0.20 * grain);
      col = mix(table, slate, outerDrop);
      float innerEdge = smoothstep(1.022, 1.001, maxAD);
      float outerEdge = smoothstep(1.135, 1.152, maxAD) * outerDrop;
      col += vec3(0.24, 0.27, 0.30) * innerEdge * 0.55 - vec3(0.03) * outerEdge;
    } else {
      float tWater = (0.0 - ro.y) / rd.y;
      vec3 pWater = ro + rd * tWater;

      if (max(abs(pWater.x), abs(pWater.z)) > 1.0) {
        float grain = fbmStone(pWater.xz * 4.5);
        col = vec3(0.038, 0.046, 0.055) * (0.85 + 0.3 * grain);
      } else {
        vec2 wUv = pWater.xz * 0.5 + 0.5;
        vec4 wave = texture(uWaveTex, wUv);
        vec3 waterN = normalize(vec3(-wave.b * 18.0, 1.0, -wave.a * 18.0));

        int hitGlassIdx = -1;
        vec4 hitGlassData = vec4(1.0);
        float tGlass = (0.064 - ro.y) / rd.y;
        vec3 pGlass = ro + rd * tGlass;
        for (int i = 0; i < 4; i++) {
          vec4 g = evalGlassElement(pGlass.xz, i);
          if (g.x < 0.0) {
            hitGlassIdx = i;
            hitGlassData = g;
            break;
          }
        }

        if (hitGlassIdx >= 0) {
          // Ultra-clear museum optical flint glass: subtle physical RGB floor warp + delicate Fresnel edge (no pasted white dots!)
          vec3 gNorm = normalize(vec3(-hitGlassData.z * 0.58, 1.0, -hitGlassData.w * 0.58));
          vec3 rR = refract(rd, gNorm, 1.0 / 1.48);
          vec3 rG = refract(rd, gNorm, 1.0 / 1.54);
          vec3 rB = refract(rd, gNorm, 1.0 / 1.60);

          float dTotal = uWaterDepth + 0.064;
          vec2 fR = pGlass.xz + rR.xz * (dTotal / max(-rR.y, 0.24));
          vec2 fG = pGlass.xz + rG.xz * (dTotal / max(-rG.y, 0.24));
          vec2 fB = pGlass.xz + rB.xz * (dTotal / max(-rB.y, 0.24));

          vec3 underCol = vec3(
            sampleFloorColor(fR).r,
            sampleFloorColor(fG).g,
            sampleFloorColor(fB).b
          );

          float ndv = max(dot(gNorm, -rd), 0.0);
          float fresnel = pow(1.0 - ndv, 4.0);
          float thinBevel = smoothstep(-0.013, -0.001, hitGlassData.x);
          float darkWall = smoothstep(-0.026, -0.011, hitGlassData.x) * (1.0 - thinBevel);
          vec3 halfV = normalize(lightDir - rd);
          float spec = pow(max(dot(gNorm, halfV), 0.0), 260.0);

          // Cool clear crown-glass attenuation with delicate crisp rim reflection
          col = underCol * vec3(0.88, 0.97, 1.05) * (1.0 - darkWall * 0.42);
          col += vec3(0.42, 0.68, 0.84) * fresnel * 0.24;
          vec3 edgeTint = (hitGlassIdx == uSelectedElem) ? vec3(1.0, 0.88, 0.60) : vec3(0.72, 0.86, 0.95);
          col += edgeTint * thinBevel * (hitGlassIdx == uSelectedElem ? 0.62 : 0.30);
          col += vec3(1.0, 0.99, 0.94) * spec * 0.85;
        } else {
          vec3 refr = refract(rd, waterN, 1.0 / 1.333);
          float tFloor = uWaterDepth / max(-refr.y, 0.2);
          vec2 floorPos = pWater.xz + refr.xz * tFloor;
          vec3 floorCol = sampleFloorColor(floorPos);

          float ndv = max(dot(waterN, -rd), 0.0);
          float fresnel = 0.025 + 0.30 * pow(1.0 - ndv, 4.2);
          vec3 reflDir = reflect(rd, waterN);
          vec3 envRefl = mix(vec3(0.02, 0.035, 0.05), vec3(0.10, 0.14, 0.19), smoothstep(0.0, 0.8, reflDir.y));
          vec3 halfV = normalize(lightDir - rd);
          float spec = pow(max(dot(waterN, halfV), 0.0), 220.0);

          col = mix(floorCol, envRefl, fresnel) + vec3(1.0, 0.97, 0.90) * spec * 0.65;
        }
      }
    }
  }

  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;class _c{channel=null;hub;lastPing=0;constructor(e){this.hub=e}ensure(){return this.channel?this.channel:(this.channel=this.hub.createChannel(.55),this.channel)}playRipple(e=.4,t=0){if(!this.hub.isEnabled())return;const n=performance.now();if(n-this.lastPing<95)return;this.lastPing=n;const s=this.ensure();if(!s)return;const{ctx:r,bus:a}=s,o=r.currentTime,c=r.createOscillator(),l=r.createGain(),u=r.createStereoPanner();u.pan.value=Math.max(-.85,Math.min(.85,t));const h=360+Math.random()*260;c.type="sine",c.frequency.setValueAtTime(h,o),c.frequency.exponentialRampToValueAtTime(h*1.42,o+.16);const d=Math.min(.11,.03+e*.08);l.gain.setValueAtTime(1e-4,o),l.gain.linearRampToValueAtTime(d,o+.012),l.gain.exponentialRampToValueAtTime(1e-4,o+.34),c.connect(l).connect(u).connect(a),c.start(o),c.stop(o+.36)}playGlassShift(e,t=0){if(!this.hub.isEnabled())return;const n=performance.now();if(n-this.lastPing<120)return;this.lastPing=n;const s=this.ensure();if(!s)return;const{ctx:r,bus:a}=s,o=r.currentTime,c=[528,594,660,792,880,1056],l=Math.abs(Math.round(e*2.5))%c.length,u=c[l],h=r.createOscillator(),d=r.createOscillator(),g=r.createGain(),v=r.createStereoPanner();v.pan.value=Math.max(-.8,Math.min(.8,t)),h.type="sine",d.type="triangle",h.frequency.value=u,d.frequency.value=u*2.756,g.gain.setValueAtTime(1e-4,o),g.gain.linearRampToValueAtTime(.07,o+.008),g.gain.exponentialRampToValueAtTime(1e-4,o+.65),h.connect(g),d.connect(g),g.connect(v).connect(a),h.start(o),d.start(o),h.stop(o+.68),d.stop(o+.68)}dispose(){this.channel?.dispose(),this.channel=null}}function Xi(i){const e=Math.hypot(i[0],i[1],i[2])||1;return[i[0]/e,i[1]/e,i[2]/e]}function so(i,e){return[i[1]*e[2]-i[2]*e[1],i[2]*e[0]-i[0]*e[2],i[0]*e[1]-i[1]*e[0]]}function ro(){return[{x:-.34,z:-.18,angle:.42,scale:.3,kind:0,label:"三棱镜"},{x:.36,z:-.22,angle:0,scale:.28,kind:1,label:"凸透镜"},{x:-.16,z:.42,angle:-.35,scale:.27,kind:2,label:"凹光块"},{x:.4,z:.34,angle:.62,scale:.32,kind:3,label:"波纹棱条"}]}const Mc={meta:{index:"02",id:"caustic-basin",slug:"caustic-basin",titleZh:"焦散织光",titleEn:"Caustic Basin",medium:"WebGL2 2D Wave PDE · 130k 色散光子焦散",tagline:"在暗石水盆中拖移玻璃棱镜并拨动水面，以实时折射色散光子编织池底光网。",accent:"#f0cf8e",bgTone:"#0a0d11",textTone:"#e6ecf2"},mount(i){const e=document.createElement("section");e.className="caustic-root",e.setAttribute("aria-label","焦散织光实时光学水盆");const t=document.createElement("canvas");t.className="caustic-canvas",e.appendChild(t);const n=document.createElement("header");n.className="caustic-header";const s=document.createElement("button");s.type="button",s.className="caustic-pill",s.textContent="← 展厅",s.addEventListener("click",()=>i.navigate("/"));const r=document.createElement("div");r.className="caustic-title-wrap",r.innerHTML='<div class="caustic-sub">02 · CAUSTIC BASIN</div><h1 class="caustic-title">焦散织光</h1>';const a=document.createElement("button");a.type="button",a.className="caustic-pill";const o=Q=>{a.textContent=Q?"水声：开":"水声：关",a.setAttribute("aria-pressed",String(Q))};o(i.audio.isEnabled()),a.addEventListener("click",()=>{i.audio.toggle()});const c=i.audio.onChange(o);n.append(s,r,a),e.appendChild(n);const l=document.createElement("div");l.className="caustic-footer";const u=document.createElement("div");u.className="caustic-legend",u.textContent="拖动水中透明玻璃体改变折射光路（滚轮或 Q/E 旋转）；拖动空白水面激起波纹；扫动入射光角重组整池色散焦散。";const h=document.createElement("div");h.className="caustic-optics-bar";const d=document.createElement("label");d.className="caustic-dial-wrap",d.innerHTML='<span class="caustic-dial-label">入射光角</span>';const g=document.createElement("input");g.type="range",g.className="caustic-range",g.min="-180",g.max="180",g.value="38",g.setAttribute("aria-label","准直入射光方位角"),d.appendChild(g);const v=document.createElement("label");v.className="caustic-dial-wrap";const b=document.createElement("span");b.className="caustic-dial-label",b.textContent="棱镜偏转";const p=document.createElement("input");p.type="range",p.className="caustic-range",p.min="-180",p.max="180",p.value="24",p.setAttribute("aria-label","当前选中玻璃元件偏转角"),v.append(b,p);const f=document.createElement("button");f.type="button",f.className="caustic-action-btn",f.textContent="投入水滴";const y=document.createElement("button");y.type="button",y.className="caustic-action-btn",y.textContent="静水";const w=document.createElement("button");w.type="button",w.className="caustic-action-btn",w.textContent="复位棱镜",h.append(d,v,f,y,w),l.append(u,h),e.appendChild(l),i.container.appendChild(e);const{gl:m,caps:R}=Ks(t,{antialias:!1});if(!m||!R.ok)return Bi(e,"当前环境不支持 WebGL2 光学焦散管线","《焦散织光》依赖 WebGL2 多通道帧缓冲与实时光子泼溅，请在支持 WebGL2 的浏览器中查看。",()=>i.navigate("/")),{unmount(){c(),e.remove()}};const M=R.colorBufferHalfFloat||R.colorBufferFloat,P=M?m.RGBA16F:m.RGBA8,x=M?m.HALF_FLOAT:m.UNSIGNED_BYTE,T=M&&!R.halfFloatLinear&&!R.floatLinear?m.NEAREST:m.LINEAR,W=224,C=512;let N=dn(m,W,W,P,m.RGBA,x,T),E=dn(m,W,W,P,m.RGBA,x,T);const G=M?m.RGBA16F:m.RGBA8,I=M?m.HALF_FLOAT:m.UNSIGNED_BYTE,z=dn(m,C,C,G,m.RGBA,I,m.LINEAR),B=dn(m,C,C,G,m.RGBA,I,m.LINEAR),ee=dn(m,C,C,G,m.RGBA,I,m.LINEAR),j=fn(m,Nn,pc),me=fn(m,mc,gc),be=fn(m,Nn,vc),de=fn(m,Nn,xc),ge=m.createVertexArray(),$e={uSrc:m.getUniformLocation(be,"uSrc"),uStep:m.getUniformLocation(be,"uStep")},De={uPrevWave:m.getUniformLocation(j,"uPrevWave"),uTexel:m.getUniformLocation(j,"uTexel"),uDrop:m.getUniformLocation(j,"uDrop"),uWake:m.getUniformLocation(j,"uWake"),uDamping:m.getUniformLocation(j,"uDamping"),uTime:m.getUniformLocation(j,"uTime"),uAmbient:m.getUniformLocation(j,"uAmbient")},q={uWaveTex:m.getUniformLocation(me,"uWaveTex"),uGridSize:m.getUniformLocation(me,"uGridSize"),uChannel:m.getUniformLocation(me,"uChannel"),uLightDir:m.getUniformLocation(me,"uLightDir"),uWaterDepth:m.getUniformLocation(me,"uWaterDepth"),uElemPos:m.getUniformLocation(me,"uElemPos"),uElemKind:m.getUniformLocation(me,"uElemKind")},K={uWaveTex:m.getUniformLocation(de,"uWaveTex"),uCausticTex:m.getUniformLocation(de,"uCausticTex"),uResolution:m.getUniformLocation(de,"uResolution"),uCamPos:m.getUniformLocation(de,"uCamPos"),uCamRight:m.getUniformLocation(de,"uCamRight"),uCamUp:m.getUniformLocation(de,"uCamUp"),uCamForward:m.getUniformLocation(de,"uCamForward"),uFovScale:m.getUniformLocation(de,"uFovScale"),uLightDir:m.getUniformLocation(de,"uLightDir"),uWaterDepth:m.getUniformLocation(de,"uWaterDepth"),uSelectedElem:m.getUniformLocation(de,"uSelectedElem"),uTime:m.getUniformLocation(de,"uTime"),uElemPos:m.getUniformLocation(de,"uElemPos"),uElemKind:m.getUniformLocation(de,"uElemKind")},te=new _c(i.audio),_e=new Oi("caustic-basin",R.renderer);let se=ro(),Se=0,st=38*Math.PI/180;const Xe=.94,Je=.56;let Ve=i.reducedMotion,Ae=1,rt=1,L=1,Ke=.54,He=0,tt=[.5,.5,.04,0],Me=[.5,.5,.08,0],A=!1,_="water",F=0,Z=0,re=0,$=0;function Pe(){m.bindFramebuffer(m.FRAMEBUFFER,N.fbo),m.clearColor(0,0,0,0),m.clear(m.COLOR_BUFFER_BIT),m.bindFramebuffer(m.FRAMEBUFFER,E.fbo),m.clear(m.COLOR_BUFFER_BIT),m.bindFramebuffer(m.FRAMEBUFFER,null)}Pe(),tt=[.44,.48,.058,.42],Me=[.64,.36,.085,-.28];function pe(Q){for(let he=0;he<3;he++)for(let qe=0;qe<se.length;qe++)for(let We=qe+1;We<se.length;We++){const Fe=se[qe],nt=se[We],lt=nt.x-Fe.x,ie=nt.z-Fe.z,ye=Math.hypot(lt,ie)||.001,Ie=(Fe.scale+nt.scale)*.92;if(ye<Ie){const at=(Ie-ye)*.52,Oe=lt/ye,J=ie/ye;qe===Q?(nt.x=Math.max(-.74,Math.min(.74,nt.x+Oe*at*1.4)),nt.z=Math.max(-.74,Math.min(.74,nt.z+J*at*1.4))):We===Q?(Fe.x=Math.max(-.74,Math.min(.74,Fe.x-Oe*at*1.4)),Fe.z=Math.max(-.74,Math.min(.74,Fe.z-J*at*1.4))):(Fe.x=Math.max(-.74,Math.min(.74,Fe.x-Oe*at)),Fe.z=Math.max(-.74,Math.min(.74,Fe.z-J*at)),nt.x=Math.max(-.74,Math.min(.74,nt.x+Oe*at)),nt.z=Math.max(-.74,Math.min(.74,nt.z+J*at)))}}}function we(){const Q=se[Se];b.textContent=`${Q.label}偏转`;const he=(Q.angle*180/Math.PI%360+540)%360-180;p.value=String(Math.round(he))}we(),g.addEventListener("input",()=>{st=Number(g.value)*Math.PI/180,He++}),p.addEventListener("input",()=>{const Q=se[Se];Q.angle=Number(p.value)*Math.PI/180,te.playGlassShift(Q.angle,Q.x),He++}),f.addEventListener("click",()=>{i.audio.unlockIfEnabled();const Q=.28+Math.random()*.44,he=.28+Math.random()*.44;tt=[Q,he,.055,.32],te.playRipple(.8,Q*2-1),He++}),y.addEventListener("click",()=>{Pe(),He++}),w.addEventListener("click",()=>{se=ro(),Se=0,st=38*Math.PI/180,g.value="38",we(),Pe(),tt=[.5,.5,.06,.22]});function Ee(){const Q=rt>Ae,he=Q?[0,3.88,1.4]:[0,2.48,1.36],qe=Q?[0,-.02,-.08]:[0,-.05,.04],We=Xi([qe[0]-he[0],qe[1]-he[1],qe[2]-he[2]]),Fe=Xi(so(We,[0,1,0])),nt=Xi(so(Fe,We));return{pos:he,right:Fe,up:nt,forward:We}}function ue(Q,he,qe=0){const We=t.getBoundingClientRect(),Fe=(Q-We.left)/Math.max(1,We.width)*2-1,nt=1-(he-We.top)/Math.max(1,We.height)*2,lt=Ae/Math.max(1,rt),ie=Ee(),ye=Xi([ie.forward[0]+ie.right[0]*(Fe*lt*Ke)+ie.up[0]*(nt*Ke),ie.forward[1]+ie.right[1]*(Fe*lt*Ke)+ie.up[1]*(nt*Ke),ie.forward[2]+ie.right[2]*(Fe*lt*Ke)+ie.up[2]*(nt*Ke)]);if(ye[1]>=-.01)return null;const Ie=(qe-ie.pos[1])/ye[1];return Ie<=0?null:[ie.pos[0]+ye[0]*Ie,ie.pos[2]+ye[2]*Ie]}function fe(Q,he){let qe=-1,We=1e9;for(let Fe=0;Fe<se.length;Fe++){const nt=se[Fe],lt=Math.hypot(Q-nt.x,he-nt.z);lt<nt.scale*.95&&lt<We&&(We=lt,qe=Fe)}return qe}const Le=Q=>{if(Q.target!==t)return;i.audio.unlockIfEnabled(),t.setPointerCapture(Q.pointerId);const he=ue(Q.clientX,Q.clientY,.055),qe=ue(Q.clientX,Q.clientY,0);if(!qe)return;const We=he?fe(he[0],he[1]):-1;A=!0,He++,He>3&&(u.style.opacity="0.42"),We>=0&&he?(Se=We,we(),_="glass",F=se[We].x-he[0],Z=se[We].z-he[1],re=se[We].x,$=se[We].z,e.classList.add("is-drag-glass"),te.playGlassShift(se[We].angle,se[We].x)):(_="water",re=qe[0],$=qe[1],Math.abs(qe[0])<.98&&Math.abs(qe[1])<.98&&(tt=[qe[0]*.5+.5,qe[1]*.5+.5,.048,.28],te.playRipple(.65,qe[0])))},Re=Q=>{const he=ue(Q.clientX,Q.clientY,.055),qe=ue(Q.clientX,Q.clientY,0);if(!A){const We=he?fe(he[0],he[1]):-1;e.classList.toggle("is-hover-glass",We>=0);return}if(_==="glass"&&he){const We=se[Se],Fe=Math.max(-.74,Math.min(.74,he[0]+F)),nt=Math.max(-.74,Math.min(.74,he[1]+Z)),lt=Math.hypot(Fe-re,nt-$);We.x=Fe,We.z=nt,pe(Se),lt>.004&&(Me=[Fe*.5+.5,nt*.5+.5,We.scale*.32,Math.min(.22,lt*2.4)]),re=Fe,$=nt}else if(_==="water"&&qe){if(Math.abs(qe[0])<.98&&Math.abs(qe[1])<.98){const We=Math.hypot(qe[0]-re,qe[1]-$);We>.005&&(tt=[qe[0]*.5+.5,qe[1]*.5+.5,.036,Math.min(.24,.08+We*2.1)],We>.035&&te.playRipple(Math.min(1,We*8),qe[0]))}re=qe[0],$=qe[1]}},xe=()=>{A=!1,e.classList.remove("is-drag-glass")},ce=Q=>{Q.preventDefault();const he=se[Se];he.angle+=Q.deltaY*.0024,we(),te.playGlassShift(he.angle,he.x),He++},D=Q=>{const he=se[Se];Q.key==="Escape"?i.navigate("/"):Q.key==="q"||Q.key==="Q"?(he.angle-=.14,we(),te.playGlassShift(he.angle,he.x)):Q.key==="e"||Q.key==="E"?(he.angle+=.14,we(),te.playGlassShift(he.angle,he.x)):Q.key==="Tab"?(Q.preventDefault(),Se=(Se+1)%se.length,we()):Q.key==="ArrowLeft"?(he.x=Math.max(-.74,he.x-.06),Me=[he.x*.5+.5,he.z*.5+.5,he.scale*.3,.12]):Q.key==="ArrowRight"?(he.x=Math.min(.74,he.x+.06),Me=[he.x*.5+.5,he.z*.5+.5,he.scale*.3,.12]):Q.key==="ArrowUp"?(he.z=Math.max(-.74,he.z-.06),Me=[he.x*.5+.5,he.z*.5+.5,he.scale*.3,.12]):Q.key==="ArrowDown"?(he.z=Math.min(.74,he.z+.06),Me=[he.x*.5+.5,he.z*.5+.5,he.scale*.3,.12]):Q.key===" "&&(Q.preventDefault(),tt=[.5,.5,.055,.3],te.playRipple(.8,0))};t.addEventListener("pointerdown",Le),window.addEventListener("pointermove",Re),window.addEventListener("pointerup",xe),window.addEventListener("pointercancel",xe),t.addEventListener("wheel",ce,{passive:!1}),window.addEventListener("keydown",D);const ne=()=>{const Q=e.getBoundingClientRect();L=zi(Q.width<600?1.5:1.75),Ae=Math.max(1,Math.floor(Q.width*L)),rt=Math.max(1,Math.floor(Q.height*L)),t.width=Ae,t.height=rt,Ke=Q.width<Q.height?.62:.52};ne();const le=new ResizeObserver(ne);le.observe(e);const ve=i.onReducedMotionChange(Q=>{Ve=Q}),ae=new Float32Array(16),X=new Int32Array(4);let Te=0;const ke=performance.now();let Ze=0,Ge=!1;const oe=Q=>{if(Ge)return;const he=_e.tick(Q),qe=(Q-ke)*.001;for(let ie=0;ie<4;ie++){const ye=se[ie];ae[ie*4]=ye.x,ae[ie*4+1]=ye.z,ae[ie*4+2]=ye.angle,ae[ie*4+3]=ye.scale,X[ie]=ye.kind}const We=Xi([Math.cos(st)*Math.cos(Xe),Math.sin(Xe),Math.sin(st)*Math.cos(Xe)]);m.bindVertexArray(ge),m.disable(m.BLEND),m.viewport(0,0,W,W),m.useProgram(j);const Fe=Ve?1:2;for(let ie=0;ie<Fe;ie++){m.bindFramebuffer(m.FRAMEBUFFER,E.fbo),m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,N.tex),m.uniform1i(De.uPrevWave,0),m.uniform2f(De.uTexel,1/W,1/W),ie===0?(m.uniform4fv(De.uDrop,tt),m.uniform4fv(De.uWake,Me),tt[3]=0,Me[3]=0):(m.uniform4f(De.uDrop,.5,.5,.04,0),m.uniform4f(De.uWake,.5,.5,.06,0)),m.uniform1f(De.uDamping,.988),m.uniform1f(De.uTime,qe),m.uniform1i(De.uAmbient,Ve?0:1),m.drawArrays(m.TRIANGLES,0,3);const ye=N;N=E,E=ye}const nt=Ae>720?210:150;m.bindFramebuffer(m.FRAMEBUFFER,z.fbo),m.viewport(0,0,C,C),m.clearColor(0,0,0,0),m.clear(m.COLOR_BUFFER_BIT),m.enable(m.BLEND),m.blendFunc(m.ONE,m.ONE),m.useProgram(me),m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,N.tex),m.uniform1i(q.uWaveTex,0),m.uniform1i(q.uGridSize,nt),m.uniform3fv(q.uLightDir,We),m.uniform1f(q.uWaterDepth,Je),m.uniform4fv(q.uElemPos,ae),m.uniform1iv(q.uElemKind,X);for(let ie=0;ie<3;ie++)m.uniform1i(q.uChannel,ie),m.drawArrays(m.POINTS,0,nt*nt);m.disable(m.BLEND),m.useProgram(be),m.bindFramebuffer(m.FRAMEBUFFER,B.fbo),m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,z.tex),m.uniform1i($e.uSrc,0),m.uniform2f($e.uStep,1.35/C,0),m.drawArrays(m.TRIANGLES,0,3),m.bindFramebuffer(m.FRAMEBUFFER,ee.fbo),m.bindTexture(m.TEXTURE_2D,B.tex),m.uniform2f($e.uStep,0,1.35/C),m.drawArrays(m.TRIANGLES,0,3);const lt=Ee();if(m.bindFramebuffer(m.FRAMEBUFFER,null),m.viewport(0,0,Ae,rt),m.disable(m.BLEND),m.useProgram(de),m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,N.tex),m.uniform1i(K.uWaveTex,0),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,ee.tex),m.uniform1i(K.uCausticTex,1),m.uniform2f(K.uResolution,Ae,rt),m.uniform3fv(K.uCamPos,lt.pos),m.uniform3fv(K.uCamRight,lt.right),m.uniform3fv(K.uCamUp,lt.up),m.uniform3fv(K.uCamForward,lt.forward),m.uniform1f(K.uFovScale,Ke),m.uniform3fv(K.uLightDir,We),m.uniform1f(K.uWaterDepth,Je),m.uniform1i(K.uSelectedElem,Se),m.uniform1f(K.uTime,qe),m.uniform4fv(K.uElemPos,ae),m.uniform1iv(K.uElemKind,X),m.drawArrays(m.TRIANGLES,0,3),Ze+=he,Ze>250){Ze=0;const ie=_e.snapshot(L,Ae,rt,Ve,{photons:nt*nt*3,selectedElement:se[Se].label,sunDeg:Math.round(st*180/Math.PI),interactions:He});window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.telemetry=ie),i.reportTelemetry("caustic-basin",ie.extra)}Te=requestAnimationFrame(oe)};return Te=requestAnimationFrame(oe),{getStateSnapshot(){return{selectedElement:se[Se].label,prism0X:Number(se[0].x.toFixed(3)),prism0Angle:Number(se[0].angle.toFixed(3)),sunDeg:Math.round(st*180/Math.PI),interactions:He}},unmount(){Ge=!0,cancelAnimationFrame(Te),le.disconnect(),c(),ve(),te.dispose(),t.removeEventListener("pointerdown",Le),window.removeEventListener("pointermove",Re),window.removeEventListener("pointerup",xe),window.removeEventListener("pointercancel",xe),t.removeEventListener("wheel",ce),window.removeEventListener("keydown",D),m.deleteFramebuffer(N.fbo),m.deleteTexture(N.tex),m.deleteFramebuffer(E.fbo),m.deleteTexture(E.tex),m.deleteFramebuffer(z.fbo),m.deleteTexture(z.tex),m.deleteFramebuffer(B.fbo),m.deleteTexture(B.tex),m.deleteFramebuffer(ee.fbo),m.deleteTexture(ee.tex),m.deleteVertexArray(ge),m.deleteProgram(j),m.deleteProgram(me),m.deleteProgram(be),m.deleteProgram(de),e.remove()}}}};const Na="183",Sc=0,ao=1,bc=2,Os=1,gl=2,ts=3,An=0,jt=1,Sn=2,On=0,Pi=1,oo=2,lo=3,co=4,yc=5,ai=100,Ec=101,Tc=102,Ac=103,wc=104,Rc=200,Cc=201,Pc=202,Lc=203,kr=204,Gr=205,Dc=206,Uc=207,Ic=208,Fc=209,Nc=210,Bc=211,Oc=212,zc=213,kc=214,Vr=0,Hr=1,Wr=2,Di=3,Xr=4,qr=5,Yr=6,Zr=7,vl=0,Gc=1,Vc=2,En=0,xl=1,_l=2,Ml=3,js=4,Sl=5,bl=6,yl=7,El=300,ui=301,Ui=302,sr=303,rr=304,Js=306,$r=1e3,Bn=1001,Kr=1002,Gt=1003,Hc=1004,hs=1005,Xt=1006,ar=1007,li=1008,sn=1009,Tl=1010,Al=1011,is=1012,Ba=1013,wn=1014,bn=1015,kn=1016,Oa=1017,za=1018,ss=1020,wl=35902,Rl=35899,Cl=1021,Pl=1022,pn=1023,Gn=1026,ci=1027,Ll=1028,ka=1029,Ii=1030,Ga=1031,Va=1033,zs=33776,ks=33777,Gs=33778,Vs=33779,jr=35840,Jr=35841,Qr=35842,ea=35843,ta=36196,na=37492,ia=37496,sa=37488,ra=37489,aa=37490,oa=37491,la=37808,ca=37809,ua=37810,da=37811,ha=37812,fa=37813,pa=37814,ma=37815,ga=37816,va=37817,xa=37818,_a=37819,Ma=37820,Sa=37821,ba=36492,ya=36494,Ea=36495,Ta=36283,Aa=36284,wa=36285,Ra=36286,Wc=3200,Dl=0,Xc=1,jn="",tn="srgb",Fi="srgb-linear",Ws="linear",yt="srgb",fi=7680,uo=519,qc=512,Yc=513,Zc=514,Ha=515,$c=516,Kc=517,Wa=518,jc=519,ho=35044,fo="300 es",yn=2e3,rs=2001;function Jc(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Xs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Qc(){const i=Xs("canvas");return i.style.display="block",i}const po={};function mo(...i){const e="THREE."+i.shift();console.log(e,...i)}function Ul(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ut(...i){i=Ul(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function _t(...i){i=Ul(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function qs(...i){const e=i.join(" ");e in po||(po[e]=!0,ut(...i))}function eu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const tu={[Vr]:Hr,[Wr]:Yr,[Xr]:Zr,[Di]:qr,[Hr]:Vr,[Yr]:Wr,[Zr]:Xr,[qr]:Di};class ki{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Ht=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],or=Math.PI/180,Ca=180/Math.PI;function ls(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ht[i&255]+Ht[i>>8&255]+Ht[i>>16&255]+Ht[i>>24&255]+"-"+Ht[e&255]+Ht[e>>8&255]+"-"+Ht[e>>16&15|64]+Ht[e>>24&255]+"-"+Ht[t&63|128]+Ht[t>>8&255]+"-"+Ht[t>>16&255]+Ht[t>>24&255]+Ht[n&255]+Ht[n>>8&255]+Ht[n>>16&255]+Ht[n>>24&255]).toLowerCase()}function gt(i,e,t){return Math.max(e,Math.min(t,i))}function nu(i,e){return(i%e+e)%e}function lr(i,e,t){return(1-t)*i+t*e}function qi(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Kt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class xt{constructor(e=0,t=0){xt.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Gi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],d=r[a+0],g=r[a+1],v=r[a+2],b=r[a+3];if(h!==b||c!==d||l!==g||u!==v){let p=c*d+l*g+u*v+h*b;p<0&&(d=-d,g=-g,v=-v,b=-b,p=-p);let f=1-o;if(p<.9995){const y=Math.acos(p),w=Math.sin(y);f=Math.sin(f*y)/w,o=Math.sin(o*y)/w,c=c*f+d*o,l=l*f+g*o,u=u*f+v*o,h=h*f+b*o}else{c=c*f+d*o,l=l*f+g*o,u=u*f+v*o,h=h*f+b*o;const y=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=y,l*=y,u*=y,h*=y}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[a],d=r[a+1],g=r[a+2],v=r[a+3];return e[t]=o*v+u*h+c*g-l*d,e[t+1]=c*v+u*d+l*h-o*g,e[t+2]=l*v+u*g+o*d-c*h,e[t+3]=u*v-o*h-c*d-l*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(s/2),h=o(r/2),d=c(n/2),g=c(s/2),v=c(r/2);switch(a){case"XYZ":this._x=d*u*h+l*g*v,this._y=l*g*h-d*u*v,this._z=l*u*v+d*g*h,this._w=l*u*h-d*g*v;break;case"YXZ":this._x=d*u*h+l*g*v,this._y=l*g*h-d*u*v,this._z=l*u*v-d*g*h,this._w=l*u*h+d*g*v;break;case"ZXY":this._x=d*u*h-l*g*v,this._y=l*g*h+d*u*v,this._z=l*u*v+d*g*h,this._w=l*u*h-d*g*v;break;case"ZYX":this._x=d*u*h-l*g*v,this._y=l*g*h+d*u*v,this._z=l*u*v-d*g*h,this._w=l*u*h+d*g*v;break;case"YZX":this._x=d*u*h+l*g*v,this._y=l*g*h+d*u*v,this._z=l*u*v-d*g*h,this._w=l*u*h-d*g*v;break;case"XZY":this._x=d*u*h-l*g*v,this._y=l*g*h-d*u*v,this._z=l*u*v+d*g*h,this._w=l*u*h+d*g*v;break;default:ut("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],h=t[10],d=n+o+h;if(d>0){const g=.5/Math.sqrt(d+1);this._w=.25/g,this._x=(u-c)*g,this._y=(r-l)*g,this._z=(a-s)*g}else if(n>o&&n>h){const g=2*Math.sqrt(1+n-o-h);this._w=(u-c)/g,this._x=.25*g,this._y=(s+a)/g,this._z=(r+l)/g}else if(o>h){const g=2*Math.sqrt(1+o-n-h);this._w=(r-l)/g,this._x=(s+a)/g,this._y=.25*g,this._z=(c+u)/g}else{const g=2*Math.sqrt(1+h-n-o);this._w=(a-s)/g,this._x=(r+l)/g,this._y=(c+u)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(gt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-s*o,this._w=a*u-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){const l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class Y{constructor(e=0,t=0,n=0){Y.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(go.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(go.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),u=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+c*l+a*h-o*u,this.y=n+c*u+o*l-r*h,this.z=s+c*h+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return cr.copy(this).projectOnVector(e),this.sub(cr)}reflect(e){return this.sub(cr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const cr=new Y,go=new Gi;class ft{constructor(e,t,n,s,r,a,o,c,l){ft.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){const u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],h=n[7],d=n[2],g=n[5],v=n[8],b=s[0],p=s[3],f=s[6],y=s[1],w=s[4],m=s[7],R=s[2],M=s[5],P=s[8];return r[0]=a*b+o*y+c*R,r[3]=a*p+o*w+c*M,r[6]=a*f+o*m+c*P,r[1]=l*b+u*y+h*R,r[4]=l*p+u*w+h*M,r[7]=l*f+u*m+h*P,r[2]=d*b+g*y+v*R,r[5]=d*p+g*w+v*M,r[8]=d*f+g*m+v*P,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-n*r*u+n*o*c+s*r*l-s*a*c}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=u*a-o*l,d=o*c-u*r,g=l*r-a*c,v=t*h+n*d+s*g;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);const b=1/v;return e[0]=h*b,e[1]=(s*l-u*n)*b,e[2]=(o*n-s*a)*b,e[3]=d*b,e[4]=(u*t-s*c)*b,e[5]=(s*r-o*t)*b,e[6]=g*b,e[7]=(n*c-l*t)*b,e[8]=(a*t-n*r)*b,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(ur.makeScale(e,t)),this}rotate(e){return this.premultiply(ur.makeRotation(-e)),this}translate(e,t){return this.premultiply(ur.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const ur=new ft,vo=new ft().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xo=new ft().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function iu(){const i={enabled:!0,workingColorSpace:Fi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===yt&&(s.r=zn(s.r),s.g=zn(s.g),s.b=zn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===yt&&(s.r=Li(s.r),s.g=Li(s.g),s.b=Li(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===jn?Ws:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return qs("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return qs("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Fi]:{primaries:e,whitePoint:n,transfer:Ws,toXYZ:vo,fromXYZ:xo,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:tn},outputColorSpaceConfig:{drawingBufferColorSpace:tn}},[tn]:{primaries:e,whitePoint:n,transfer:yt,toXYZ:vo,fromXYZ:xo,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:tn}}}),i}const Mt=iu();function zn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Li(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let pi;class su{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{pi===void 0&&(pi=Xs("canvas")),pi.width=e.width,pi.height=e.height;const s=pi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=pi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Xs("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=zn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(zn(t[n]/255)*255):t[n]=zn(t[n]);return{data:t,width:e.width,height:e.height}}else return ut("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let ru=0;class Xa{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=ls(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(dr(s[a].image)):r.push(dr(s[a]))}else r=dr(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function dr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?su.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ut("Texture: Unable to serialize Texture."),{})}let au=0;const hr=new Y;class qt extends ki{constructor(e=qt.DEFAULT_IMAGE,t=qt.DEFAULT_MAPPING,n=Bn,s=Bn,r=Xt,a=li,o=pn,c=sn,l=qt.DEFAULT_ANISOTROPY,u=jn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:au++}),this.uuid=ls(),this.name="",this.source=new Xa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new xt(0,0),this.repeat=new xt(1,1),this.center=new xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(hr).x}get height(){return this.source.getSize(hr).y}get depth(){return this.source.getSize(hr).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){ut(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ut(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==El)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case $r:e.x=e.x-Math.floor(e.x);break;case Bn:e.x=e.x<0?0:1;break;case Kr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case $r:e.y=e.y-Math.floor(e.y);break;case Bn:e.y=e.y<0?0:1;break;case Kr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}qt.DEFAULT_IMAGE=null;qt.DEFAULT_MAPPING=El;qt.DEFAULT_ANISOTROPY=1;class Rt{constructor(e=0,t=0,n=0,s=1){Rt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const c=e.elements,l=c[0],u=c[4],h=c[8],d=c[1],g=c[5],v=c[9],b=c[2],p=c[6],f=c[10];if(Math.abs(u-d)<.01&&Math.abs(h-b)<.01&&Math.abs(v-p)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+b)<.1&&Math.abs(v+p)<.1&&Math.abs(l+g+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const w=(l+1)/2,m=(g+1)/2,R=(f+1)/2,M=(u+d)/4,P=(h+b)/4,x=(v+p)/4;return w>m&&w>R?w<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(w),s=M/n,r=P/n):m>R?m<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(m),n=M/s,r=x/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=P/r,s=x/r),this.set(n,s,r,t),this}let y=Math.sqrt((p-v)*(p-v)+(h-b)*(h-b)+(d-u)*(d-u));return Math.abs(y)<.001&&(y=1),this.x=(p-v)/y,this.y=(h-b)/y,this.z=(d-u)/y,this.w=Math.acos((l+g+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this.w=gt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this.w=gt(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class ou extends ki{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Xt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Rt(0,0,e,t),this.scissorTest=!1,this.viewport=new Rt(0,0,e,t),this.textures=[];const s={width:e,height:t,depth:n.depth},r=new qt(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Xt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Xa(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Tn extends ou{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Il extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Gt,this.minFilter=Gt,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class lu extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Gt,this.minFilter=Gt,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Pt{constructor(e,t,n,s,r,a,o,c,l,u,h,d,g,v,b,p){Pt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,u,h,d,g,v,b,p)}set(e,t,n,s,r,a,o,c,l,u,h,d,g,v,b,p){const f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=l,f[6]=u,f[10]=h,f[14]=d,f[3]=g,f[7]=v,f[11]=b,f[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Pt().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();const t=this.elements,n=e.elements,s=1/mi.setFromMatrixColumn(e,0).length(),r=1/mi.setFromMatrixColumn(e,1).length(),a=1/mi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const d=a*u,g=a*h,v=o*u,b=o*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=g+v*l,t[5]=d-b*l,t[9]=-o*c,t[2]=b-d*l,t[6]=v+g*l,t[10]=a*c}else if(e.order==="YXZ"){const d=c*u,g=c*h,v=l*u,b=l*h;t[0]=d+b*o,t[4]=v*o-g,t[8]=a*l,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=g*o-v,t[6]=b+d*o,t[10]=a*c}else if(e.order==="ZXY"){const d=c*u,g=c*h,v=l*u,b=l*h;t[0]=d-b*o,t[4]=-a*h,t[8]=v+g*o,t[1]=g+v*o,t[5]=a*u,t[9]=b-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){const d=a*u,g=a*h,v=o*u,b=o*h;t[0]=c*u,t[4]=v*l-g,t[8]=d*l+b,t[1]=c*h,t[5]=b*l+d,t[9]=g*l-v,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){const d=a*c,g=a*l,v=o*c,b=o*l;t[0]=c*u,t[4]=b-d*h,t[8]=v*h+g,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=g*h+v,t[10]=d-b*h}else if(e.order==="XZY"){const d=a*c,g=a*l,v=o*c,b=o*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=d*h+b,t[5]=a*u,t[9]=g*h-v,t[2]=v*h-g,t[6]=o*u,t[10]=b*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cu,e,uu)}lookAt(e,t,n){const s=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),Xn.crossVectors(n,Qt),Xn.lengthSq()===0&&(Math.abs(n.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),Xn.crossVectors(n,Qt)),Xn.normalize(),fs.crossVectors(Qt,Xn),s[0]=Xn.x,s[4]=fs.x,s[8]=Qt.x,s[1]=Xn.y,s[5]=fs.y,s[9]=Qt.y,s[2]=Xn.z,s[6]=fs.z,s[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],h=n[5],d=n[9],g=n[13],v=n[2],b=n[6],p=n[10],f=n[14],y=n[3],w=n[7],m=n[11],R=n[15],M=s[0],P=s[4],x=s[8],T=s[12],W=s[1],C=s[5],N=s[9],E=s[13],G=s[2],I=s[6],z=s[10],B=s[14],ee=s[3],j=s[7],me=s[11],be=s[15];return r[0]=a*M+o*W+c*G+l*ee,r[4]=a*P+o*C+c*I+l*j,r[8]=a*x+o*N+c*z+l*me,r[12]=a*T+o*E+c*B+l*be,r[1]=u*M+h*W+d*G+g*ee,r[5]=u*P+h*C+d*I+g*j,r[9]=u*x+h*N+d*z+g*me,r[13]=u*T+h*E+d*B+g*be,r[2]=v*M+b*W+p*G+f*ee,r[6]=v*P+b*C+p*I+f*j,r[10]=v*x+b*N+p*z+f*me,r[14]=v*T+b*E+p*B+f*be,r[3]=y*M+w*W+m*G+R*ee,r[7]=y*P+w*C+m*I+R*j,r[11]=y*x+w*N+m*z+R*me,r[15]=y*T+w*E+m*B+R*be,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],h=e[6],d=e[10],g=e[14],v=e[3],b=e[7],p=e[11],f=e[15],y=c*g-l*d,w=o*g-l*h,m=o*d-c*h,R=a*g-l*u,M=a*d-c*u,P=a*h-o*u;return t*(b*y-p*w+f*m)-n*(v*y-p*R+f*M)+s*(v*w-b*R+f*P)-r*(v*m-b*M+p*P)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=e[9],d=e[10],g=e[11],v=e[12],b=e[13],p=e[14],f=e[15],y=t*o-n*a,w=t*c-s*a,m=t*l-r*a,R=n*c-s*o,M=n*l-r*o,P=s*l-r*c,x=u*b-h*v,T=u*p-d*v,W=u*f-g*v,C=h*p-d*b,N=h*f-g*b,E=d*f-g*p,G=y*E-w*N+m*C+R*W-M*T+P*x;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const I=1/G;return e[0]=(o*E-c*N+l*C)*I,e[1]=(s*N-n*E-r*C)*I,e[2]=(b*P-p*M+f*R)*I,e[3]=(d*M-h*P-g*R)*I,e[4]=(c*W-a*E-l*T)*I,e[5]=(t*E-s*W+r*T)*I,e[6]=(p*m-v*P-f*w)*I,e[7]=(u*P-d*m+g*w)*I,e[8]=(a*N-o*W+l*x)*I,e[9]=(n*W-t*N-r*x)*I,e[10]=(v*M-b*m+f*y)*I,e[11]=(h*m-u*M-g*y)*I,e[12]=(o*T-a*C-c*x)*I,e[13]=(t*C-n*T+s*x)*I,e[14]=(b*w-v*R-p*y)*I,e[15]=(u*R-h*w+d*y)*I,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+n,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,u=a+a,h=o+o,d=r*l,g=r*u,v=r*h,b=a*u,p=a*h,f=o*h,y=c*l,w=c*u,m=c*h,R=n.x,M=n.y,P=n.z;return s[0]=(1-(b+f))*R,s[1]=(g+m)*R,s[2]=(v-w)*R,s[3]=0,s[4]=(g-m)*M,s[5]=(1-(d+f))*M,s[6]=(p+y)*M,s[7]=0,s[8]=(v+w)*P,s[9]=(p-y)*P,s[10]=(1-(d+b))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinant();if(r===0)return n.set(1,1,1),t.identity(),this;let a=mi.set(s[0],s[1],s[2]).length();const o=mi.set(s[4],s[5],s[6]).length(),c=mi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),ln.copy(this);const l=1/a,u=1/o,h=1/c;return ln.elements[0]*=l,ln.elements[1]*=l,ln.elements[2]*=l,ln.elements[4]*=u,ln.elements[5]*=u,ln.elements[6]*=u,ln.elements[8]*=h,ln.elements[9]*=h,ln.elements[10]*=h,t.setFromRotationMatrix(ln),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=yn,c=!1){const l=this.elements,u=2*r/(t-e),h=2*r/(n-s),d=(t+e)/(t-e),g=(n+s)/(n-s);let v,b;if(c)v=r/(a-r),b=a*r/(a-r);else if(o===yn)v=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===rs)v=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=g,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=b,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=yn,c=!1){const l=this.elements,u=2/(t-e),h=2/(n-s),d=-(t+e)/(t-e),g=-(n+s)/(n-s);let v,b;if(c)v=1/(a-r),b=a/(a-r);else if(o===yn)v=-2/(a-r),b=-(a+r)/(a-r);else if(o===rs)v=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=g,l[2]=0,l[6]=0,l[10]=v,l[14]=b,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const mi=new Y,ln=new Pt,cu=new Y(0,0,0),uu=new Y(1,1,1),Xn=new Y,fs=new Y,Qt=new Y,_o=new Pt,Mo=new Gi;class Rn{constructor(e=0,t=0,n=0,s=Rn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],h=s[2],d=s[6],g=s[10];switch(t){case"XYZ":this._y=Math.asin(gt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,g),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-gt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,g),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(gt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,g),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-gt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,g),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(gt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,g));break;case"XZY":this._z=Math.asin(-gt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,g),this._y=0);break;default:ut("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _o.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_o,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Mo.setFromEuler(this),this.setFromQuaternion(Mo,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Rn.DEFAULT_ORDER="XYZ";class qa{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let du=0;const So=new Y,gi=new Gi,Cn=new Pt,ps=new Y,Yi=new Y,hu=new Y,fu=new Gi,bo=new Y(1,0,0),yo=new Y(0,1,0),Eo=new Y(0,0,1),To={type:"added"},pu={type:"removed"},vi={type:"childadded",child:null},fr={type:"childremoved",child:null};class Ot extends ki{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:du++}),this.uuid=ls(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ot.DEFAULT_UP.clone();const e=new Y,t=new Rn,n=new Gi,s=new Y(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Pt},normalMatrix:{value:new ft}}),this.matrix=new Pt,this.matrixWorld=new Pt,this.matrixAutoUpdate=Ot.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new qa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return gi.setFromAxisAngle(e,t),this.quaternion.multiply(gi),this}rotateOnWorldAxis(e,t){return gi.setFromAxisAngle(e,t),this.quaternion.premultiply(gi),this}rotateX(e){return this.rotateOnAxis(bo,e)}rotateY(e){return this.rotateOnAxis(yo,e)}rotateZ(e){return this.rotateOnAxis(Eo,e)}translateOnAxis(e,t){return So.copy(e).applyQuaternion(this.quaternion),this.position.add(So.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(bo,e)}translateY(e){return this.translateOnAxis(yo,e)}translateZ(e){return this.translateOnAxis(Eo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Cn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ps.copy(e):ps.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Yi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Cn.lookAt(Yi,ps,this.up):Cn.lookAt(ps,Yi,this.up),this.quaternion.setFromRotationMatrix(Cn),s&&(Cn.extractRotation(s.matrixWorld),gi.setFromRotationMatrix(Cn),this.quaternion.premultiply(gi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(_t("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(To),vi.child=e,this.dispatchEvent(vi),vi.child=null):_t("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(pu),fr.child=e,this.dispatchEvent(fr),fr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Cn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Cn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Cn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(To),vi.child=e,this.dispatchEvent(vi),vi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yi,e,hu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yi,fu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){const h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){const o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),g=a(e.animations),v=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),g.length>0&&(n.animations=g),v.length>0&&(n.nodes=v)}return n.object=s,n;function a(o){const c=[];for(const l in o){const u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),e.pivot!==null&&(this.pivot=e.pivot.clone()),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Ot.DEFAULT_UP=new Y(0,1,0);Ot.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class ms extends Ot{constructor(){super(),this.isGroup=!0,this.type="Group"}}const mu={type:"move"};class pr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ms,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ms,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ms,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Y),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const b of e.hand.values()){const p=t.getJointPose(b,n),f=this._getHandJoint(l,b);p!==null&&(f.matrix.fromArray(p.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=p.radius),f.visible=p!==null}const u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),g=.02,v=.005;l.inputState.pinching&&d>g+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=g-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(mu)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new ms;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Fl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qn={h:0,s:0,l:0},gs={h:0,s:0,l:0};function mr(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class mt{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=tn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Mt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Mt.workingColorSpace){if(e=nu(e,1),t=gt(t,0,1),n=gt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=mr(a,r,e+1/3),this.g=mr(a,r,e),this.b=mr(a,r,e-1/3)}return Mt.colorSpaceToWorking(this,s),this}setStyle(e,t=tn){function n(r){r!==void 0&&parseFloat(r)<1&&ut("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ut("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ut("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=tn){const n=Fl[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ut("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=zn(e.r),this.g=zn(e.g),this.b=zn(e.b),this}copyLinearToSRGB(e){return this.r=Li(e.r),this.g=Li(e.g),this.b=Li(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=tn){return Mt.workingToColorSpace(Wt.copy(this),e),Math.round(gt(Wt.r*255,0,255))*65536+Math.round(gt(Wt.g*255,0,255))*256+Math.round(gt(Wt.b*255,0,255))}getHexString(e=tn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(Wt.copy(this),t);const n=Wt.r,s=Wt.g,r=Wt.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let c,l;const u=(o+a)/2;if(o===a)c=0,l=0;else{const h=a-o;switch(l=u<=.5?h/(a+o):h/(2-a-o),a){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(Wt.copy(this),t),e.r=Wt.r,e.g=Wt.g,e.b=Wt.b,e}getStyle(e=tn){Mt.workingToColorSpace(Wt.copy(this),e);const t=Wt.r,n=Wt.g,s=Wt.b;return e!==tn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(qn),this.setHSL(qn.h+e,qn.s+t,qn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(qn),e.getHSL(gs);const n=lr(qn.h,gs.h,t),s=lr(qn.s,gs.s,t),r=lr(qn.l,gs.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Wt=new mt;mt.NAMES=Fl;class Ya{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new mt(e),this.near=t,this.far=n}clone(){return new Ya(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Nl extends Ot{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Rn,this.environmentIntensity=1,this.environmentRotation=new Rn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}const cn=new Y,Pn=new Y,gr=new Y,Ln=new Y,xi=new Y,_i=new Y,Ao=new Y,vr=new Y,xr=new Y,_r=new Y,Mr=new Rt,Sr=new Rt,br=new Rt;class hn{constructor(e=new Y,t=new Y,n=new Y){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),cn.subVectors(e,t),s.cross(cn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){cn.subVectors(s,t),Pn.subVectors(n,t),gr.subVectors(e,t);const a=cn.dot(cn),o=cn.dot(Pn),c=cn.dot(gr),l=Pn.dot(Pn),u=Pn.dot(gr),h=a*l-o*o;if(h===0)return r.set(0,0,0),null;const d=1/h,g=(l*c-o*u)*d,v=(a*u-o*c)*d;return r.set(1-g-v,v,g)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ln)===null?!1:Ln.x>=0&&Ln.y>=0&&Ln.x+Ln.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Ln)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ln.x),c.addScaledVector(a,Ln.y),c.addScaledVector(o,Ln.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Mr.setScalar(0),Sr.setScalar(0),br.setScalar(0),Mr.fromBufferAttribute(e,t),Sr.fromBufferAttribute(e,n),br.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Mr,r.x),a.addScaledVector(Sr,r.y),a.addScaledVector(br,r.z),a}static isFrontFacing(e,t,n,s){return cn.subVectors(n,t),Pn.subVectors(e,t),cn.cross(Pn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return cn.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),cn.cross(Pn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return hn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return hn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return hn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return hn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return hn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;xi.subVectors(s,n),_i.subVectors(r,n),vr.subVectors(e,n);const c=xi.dot(vr),l=_i.dot(vr);if(c<=0&&l<=0)return t.copy(n);xr.subVectors(e,s);const u=xi.dot(xr),h=_i.dot(xr);if(u>=0&&h<=u)return t.copy(s);const d=c*h-u*l;if(d<=0&&c>=0&&u<=0)return a=c/(c-u),t.copy(n).addScaledVector(xi,a);_r.subVectors(e,r);const g=xi.dot(_r),v=_i.dot(_r);if(v>=0&&g<=v)return t.copy(r);const b=g*l-c*v;if(b<=0&&l>=0&&v<=0)return o=l/(l-v),t.copy(n).addScaledVector(_i,o);const p=u*v-g*h;if(p<=0&&h-u>=0&&g-v>=0)return Ao.subVectors(r,s),o=(h-u)/(h-u+(g-v)),t.copy(s).addScaledVector(Ao,o);const f=1/(p+b+d);return a=b*f,o=d*f,t.copy(n).addScaledVector(xi,a).addScaledVector(_i,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class cs{constructor(e=new Y(1/0,1/0,1/0),t=new Y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(un.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(un.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=un.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,un):un.fromBufferAttribute(r,a),un.applyMatrix4(e.matrixWorld),this.expandByPoint(un);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),vs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),vs.copy(n.boundingBox)),vs.applyMatrix4(e.matrixWorld),this.union(vs)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,un),un.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Zi),xs.subVectors(this.max,Zi),Mi.subVectors(e.a,Zi),Si.subVectors(e.b,Zi),bi.subVectors(e.c,Zi),Yn.subVectors(Si,Mi),Zn.subVectors(bi,Si),ei.subVectors(Mi,bi);let t=[0,-Yn.z,Yn.y,0,-Zn.z,Zn.y,0,-ei.z,ei.y,Yn.z,0,-Yn.x,Zn.z,0,-Zn.x,ei.z,0,-ei.x,-Yn.y,Yn.x,0,-Zn.y,Zn.x,0,-ei.y,ei.x,0];return!yr(t,Mi,Si,bi,xs)||(t=[1,0,0,0,1,0,0,0,1],!yr(t,Mi,Si,bi,xs))?!1:(_s.crossVectors(Yn,Zn),t=[_s.x,_s.y,_s.z],yr(t,Mi,Si,bi,xs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,un).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(un).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Dn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Dn=[new Y,new Y,new Y,new Y,new Y,new Y,new Y,new Y],un=new Y,vs=new cs,Mi=new Y,Si=new Y,bi=new Y,Yn=new Y,Zn=new Y,ei=new Y,Zi=new Y,xs=new Y,_s=new Y,ti=new Y;function yr(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ti.fromArray(i,r);const o=s.x*Math.abs(ti.x)+s.y*Math.abs(ti.y)+s.z*Math.abs(ti.z),c=e.dot(ti),l=t.dot(ti),u=n.dot(ti);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}const Ut=new Y,Ms=new xt;let gu=0;class kt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:gu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ho,this.updateRanges=[],this.gpuType=bn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ms.fromBufferAttribute(this,t),Ms.applyMatrix3(e),this.setXY(t,Ms.x,Ms.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix3(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix4(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyNormalMatrix(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.transformDirection(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=qi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Kt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=qi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Kt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=qi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Kt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=qi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Kt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=qi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Kt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Kt(t,this.array),n=Kt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Kt(t,this.array),n=Kt(n,this.array),s=Kt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Kt(t,this.array),n=Kt(n,this.array),s=Kt(s,this.array),r=Kt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ho&&(e.usage=this.usage),e}}class Bl extends kt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Ol extends kt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class rn extends kt{constructor(e,t,n){super(new Float32Array(e),t,n)}}const vu=new cs,$i=new Y,Er=new Y;class Qs{constructor(e=new Y,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):vu.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;$i.subVectors(e,this.center);const t=$i.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector($i,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Er.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint($i.copy(e.center).add(Er)),this.expandByPoint($i.copy(e.center).sub(Er))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let xu=0;const an=new Pt,Tr=new Ot,yi=new Y,en=new cs,Ki=new cs,Bt=new Y;class $t extends ki{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=ls(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Jc(e)?Ol:Bl)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new ft().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return an.makeRotationFromQuaternion(e),this.applyMatrix4(an),this}rotateX(e){return an.makeRotationX(e),this.applyMatrix4(an),this}rotateY(e){return an.makeRotationY(e),this.applyMatrix4(an),this}rotateZ(e){return an.makeRotationZ(e),this.applyMatrix4(an),this}translate(e,t,n){return an.makeTranslation(e,t,n),this.applyMatrix4(an),this}scale(e,t,n){return an.makeScale(e,t,n),this.applyMatrix4(an),this}lookAt(e){return Tr.lookAt(e),Tr.updateMatrix(),this.applyMatrix4(Tr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(yi).negate(),this.translate(yi.x,yi.y,yi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new rn(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ut("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new cs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){_t("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new Y(-1/0,-1/0,-1/0),new Y(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(Bt.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Bt),Bt.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Bt)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&_t('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Qs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){_t("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new Y,1/0);return}if(e){const n=this.boundingSphere.center;if(en.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Ki.setFromBufferAttribute(o),this.morphTargetsRelative?(Bt.addVectors(en.min,Ki.min),en.expandByPoint(Bt),Bt.addVectors(en.max,Ki.max),en.expandByPoint(Bt)):(en.expandByPoint(Ki.min),en.expandByPoint(Ki.max))}en.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Bt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Bt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)Bt.fromBufferAttribute(o,l),c&&(yi.fromBufferAttribute(e,l),Bt.add(yi)),s=Math.max(s,n.distanceToSquared(Bt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&_t('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){_t("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new kt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let x=0;x<n.count;x++)o[x]=new Y,c[x]=new Y;const l=new Y,u=new Y,h=new Y,d=new xt,g=new xt,v=new xt,b=new Y,p=new Y;function f(x,T,W){l.fromBufferAttribute(n,x),u.fromBufferAttribute(n,T),h.fromBufferAttribute(n,W),d.fromBufferAttribute(r,x),g.fromBufferAttribute(r,T),v.fromBufferAttribute(r,W),u.sub(l),h.sub(l),g.sub(d),v.sub(d);const C=1/(g.x*v.y-v.x*g.y);isFinite(C)&&(b.copy(u).multiplyScalar(v.y).addScaledVector(h,-g.y).multiplyScalar(C),p.copy(h).multiplyScalar(g.x).addScaledVector(u,-v.x).multiplyScalar(C),o[x].add(b),o[T].add(b),o[W].add(b),c[x].add(p),c[T].add(p),c[W].add(p))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let x=0,T=y.length;x<T;++x){const W=y[x],C=W.start,N=W.count;for(let E=C,G=C+N;E<G;E+=3)f(e.getX(E+0),e.getX(E+1),e.getX(E+2))}const w=new Y,m=new Y,R=new Y,M=new Y;function P(x){R.fromBufferAttribute(s,x),M.copy(R);const T=o[x];w.copy(T),w.sub(R.multiplyScalar(R.dot(T))).normalize(),m.crossVectors(M,T);const C=m.dot(c[x])<0?-1:1;a.setXYZW(x,w.x,w.y,w.z,C)}for(let x=0,T=y.length;x<T;++x){const W=y[x],C=W.start,N=W.count;for(let E=C,G=C+N;E<G;E+=3)P(e.getX(E+0)),P(e.getX(E+1)),P(e.getX(E+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new kt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,g=n.count;d<g;d++)n.setXYZ(d,0,0,0);const s=new Y,r=new Y,a=new Y,o=new Y,c=new Y,l=new Y,u=new Y,h=new Y;if(e)for(let d=0,g=e.count;d<g;d+=3){const v=e.getX(d+0),b=e.getX(d+1),p=e.getX(d+2);s.fromBufferAttribute(t,v),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,p),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,b),l.fromBufferAttribute(n,p),o.add(u),c.add(u),l.add(u),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(b,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let d=0,g=t.count;d<g;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Bt.fromBufferAttribute(e,t),Bt.normalize(),e.setXYZ(t,Bt.x,Bt.y,Bt.z)}toNonIndexed(){function e(o,c){const l=o.array,u=o.itemSize,h=o.normalized,d=new l.constructor(c.length*u);let g=0,v=0;for(let b=0,p=c.length;b<p;b++){o.isInterleavedBufferAttribute?g=c[b]*o.data.stride+o.offset:g=c[b]*u;for(let f=0;f<u;f++)d[v++]=l[g++]}return new kt(d,u,h)}if(this.index===null)return ut("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new $t,n=this.index.array,s=this.attributes;for(const o in s){const c=s[o],l=e(c,n);t.setAttribute(o,l)}const r=this.morphAttributes;for(const o in r){const c=[],l=r[o];for(let u=0,h=l.length;u<h;u++){const d=l[u],g=e(d,n);c.push(g)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],u=[];for(let h=0,d=l.length;h<d;h++){const g=l[h];u.push(g.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const l in s){const u=s[l];this.setAttribute(l,u.clone(t))}const r=e.morphAttributes;for(const l in r){const u=[],h=r[l];for(let d=0,g=h.length;d<g;d++)u.push(h[d].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,u=a.length;l<u;l++){const h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}let _u=0;class Vi extends ki{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_u++}),this.uuid=ls(),this.name="",this.type="Material",this.blending=Pi,this.side=An,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=kr,this.blendDst=Gr,this.blendEquation=ai,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new mt(0,0,0),this.blendAlpha=0,this.depthFunc=Di,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=uo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fi,this.stencilZFail=fi,this.stencilZPass=fi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){ut(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ut(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Pi&&(n.blending=this.blending),this.side!==An&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==kr&&(n.blendSrc=this.blendSrc),this.blendDst!==Gr&&(n.blendDst=this.blendDst),this.blendEquation!==ai&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Di&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==uo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==fi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==fi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==fi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const c=r[o];delete c.metadata,a.push(c)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Un=new Y,Ar=new Y,Ss=new Y,$n=new Y,wr=new Y,bs=new Y,Rr=new Y;class Za{constructor(e=new Y,t=new Y(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Un)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Un.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Un.copy(this.origin).addScaledVector(this.direction,t),Un.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ar.copy(e).add(t).multiplyScalar(.5),Ss.copy(t).sub(e).normalize(),$n.copy(this.origin).sub(Ar);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Ss),o=$n.dot(this.direction),c=-$n.dot(Ss),l=$n.lengthSq(),u=Math.abs(1-a*a);let h,d,g,v;if(u>0)if(h=a*c-o,d=a*o-c,v=r*u,h>=0)if(d>=-v)if(d<=v){const b=1/u;h*=b,d*=b,g=h*(h+a*d+2*o)+d*(a*h+d+2*c)+l}else d=r,h=Math.max(0,-(a*d+o)),g=-h*h+d*(d+2*c)+l;else d=-r,h=Math.max(0,-(a*d+o)),g=-h*h+d*(d+2*c)+l;else d<=-v?(h=Math.max(0,-(-a*r+o)),d=h>0?-r:Math.min(Math.max(-r,-c),r),g=-h*h+d*(d+2*c)+l):d<=v?(h=0,d=Math.min(Math.max(-r,-c),r),g=d*(d+2*c)+l):(h=Math.max(0,-(a*r+o)),d=h>0?r:Math.min(Math.max(-r,-c),r),g=-h*h+d*(d+2*c)+l);else d=a>0?-r:r,h=Math.max(0,-(a*d+o)),g=-h*h+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Ar).addScaledVector(Ss,d),g}intersectSphere(e,t){Un.subVectors(e.center,this.origin);const n=Un.dot(this.direction),s=Un.dot(Un)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c;const l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-d.z)*h,c=(e.max.z-d.z)*h):(o=(e.max.z-d.z)*h,c=(e.min.z-d.z)*h),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Un)!==null}intersectTriangle(e,t,n,s,r){wr.subVectors(t,e),bs.subVectors(n,e),Rr.crossVectors(wr,bs);let a=this.direction.dot(Rr),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;$n.subVectors(this.origin,e);const c=o*this.direction.dot(bs.crossVectors($n,bs));if(c<0)return null;const l=o*this.direction.dot(wr.cross($n));if(l<0||c+l>a)return null;const u=-o*$n.dot(Rr);return u<0?null:this.at(u/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class zl extends Vi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.combine=vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const wo=new Pt,ni=new Za,ys=new Qs,Ro=new Y,Es=new Y,Ts=new Y,As=new Y,Cr=new Y,ws=new Y,Co=new Y,Rs=new Y;class Zt extends Ot{constructor(e=new $t,t=new zl){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){ws.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const u=o[c],h=r[c];u!==0&&(Cr.fromBufferAttribute(h,e),a?ws.addScaledVector(Cr,u):ws.addScaledVector(Cr.sub(t),u))}t.add(ws)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ys.copy(n.boundingSphere),ys.applyMatrix4(r),ni.copy(e.ray).recast(e.near),!(ys.containsPoint(ni.origin)===!1&&(ni.intersectSphere(ys,Ro)===null||ni.origin.distanceToSquared(Ro)>(e.far-e.near)**2))&&(wo.copy(r).invert(),ni.copy(e.ray).applyMatrix4(wo),!(n.boundingBox!==null&&ni.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ni)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,g=r.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,b=d.length;v<b;v++){const p=d[v],f=a[p.materialIndex],y=Math.max(p.start,g.start),w=Math.min(o.count,Math.min(p.start+p.count,g.start+g.count));for(let m=y,R=w;m<R;m+=3){const M=o.getX(m),P=o.getX(m+1),x=o.getX(m+2);s=Cs(this,f,e,n,l,u,h,M,P,x),s&&(s.faceIndex=Math.floor(m/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const v=Math.max(0,g.start),b=Math.min(o.count,g.start+g.count);for(let p=v,f=b;p<f;p+=3){const y=o.getX(p),w=o.getX(p+1),m=o.getX(p+2);s=Cs(this,a,e,n,l,u,h,y,w,m),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let v=0,b=d.length;v<b;v++){const p=d[v],f=a[p.materialIndex],y=Math.max(p.start,g.start),w=Math.min(c.count,Math.min(p.start+p.count,g.start+g.count));for(let m=y,R=w;m<R;m+=3){const M=m,P=m+1,x=m+2;s=Cs(this,f,e,n,l,u,h,M,P,x),s&&(s.faceIndex=Math.floor(m/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const v=Math.max(0,g.start),b=Math.min(c.count,g.start+g.count);for(let p=v,f=b;p<f;p+=3){const y=p,w=p+1,m=p+2;s=Cs(this,a,e,n,l,u,h,y,w,m),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function Mu(i,e,t,n,s,r,a,o){let c;if(e.side===jt?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===An,o),c===null)return null;Rs.copy(o),Rs.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(Rs);return l<t.near||l>t.far?null:{distance:l,point:Rs.clone(),object:i}}function Cs(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,Es),i.getVertexPosition(c,Ts),i.getVertexPosition(l,As);const u=Mu(i,e,t,n,Es,Ts,As,Co);if(u){const h=new Y;hn.getBarycoord(Co,Es,Ts,As,h),s&&(u.uv=hn.getInterpolatedAttribute(s,o,c,l,h,new xt)),r&&(u.uv1=hn.getInterpolatedAttribute(r,o,c,l,h,new xt)),a&&(u.normal=hn.getInterpolatedAttribute(a,o,c,l,h,new Y),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const d={a:o,b:c,c:l,normal:new Y,materialIndex:0};hn.getNormal(Es,Ts,As,d.normal),u.face=d,u.barycoord=h}return u}class Su extends qt{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Gt,u=Gt,h,d){super(null,a,o,c,l,u,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Pr=new Y,bu=new Y,yu=new ft;class Fn{constructor(e=new Y(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Pr.subVectors(n,t).cross(bu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Pr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||yu.getNormalMatrix(e),s=this.coplanarPoint(Pr).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ii=new Qs,Eu=new xt(.5,.5),Ps=new Y;class $a{constructor(e=new Fn,t=new Fn,n=new Fn,s=new Fn,r=new Fn,a=new Fn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yn,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],h=r[5],d=r[6],g=r[7],v=r[8],b=r[9],p=r[10],f=r[11],y=r[12],w=r[13],m=r[14],R=r[15];if(s[0].setComponents(l-a,g-u,f-v,R-y).normalize(),s[1].setComponents(l+a,g+u,f+v,R+y).normalize(),s[2].setComponents(l+o,g+h,f+b,R+w).normalize(),s[3].setComponents(l-o,g-h,f-b,R-w).normalize(),n)s[4].setComponents(c,d,p,m).normalize(),s[5].setComponents(l-c,g-d,f-p,R-m).normalize();else if(s[4].setComponents(l-c,g-d,f-p,R-m).normalize(),t===yn)s[5].setComponents(l+c,g+d,f+p,R+m).normalize();else if(t===rs)s[5].setComponents(c,d,p,m).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ii.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ii.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ii)}intersectsSprite(e){ii.center.set(0,0,0);const t=Eu.distanceTo(e.center);return ii.radius=.7071067811865476+t,ii.applyMatrix4(e.matrixWorld),this.intersectsSphere(ii)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(Ps.x=s.normal.x>0?e.max.x:e.min.x,Ps.y=s.normal.y>0?e.max.y:e.min.y,Ps.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ps)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ka extends Vi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new mt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Ys=new Y,Zs=new Y,Po=new Pt,ji=new Za,Ls=new Qs,Lr=new Y,Lo=new Y;class kl extends Ot{constructor(e=new $t,t=new Ka){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ys.fromBufferAttribute(t,s-1),Zs.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ys.distanceTo(Zs);e.setAttribute("lineDistance",new rn(n,1))}else ut("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ls.copy(n.boundingSphere),Ls.applyMatrix4(s),Ls.radius+=r,e.ray.intersectsSphere(Ls)===!1)return;Po.copy(s).invert(),ji.copy(e.ray).applyMatrix4(Po);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){const g=Math.max(0,a.start),v=Math.min(u.count,a.start+a.count);for(let b=g,p=v-1;b<p;b+=l){const f=u.getX(b),y=u.getX(b+1),w=Ds(this,e,ji,c,f,y,b);w&&t.push(w)}if(this.isLineLoop){const b=u.getX(v-1),p=u.getX(g),f=Ds(this,e,ji,c,b,p,v-1);f&&t.push(f)}}else{const g=Math.max(0,a.start),v=Math.min(d.count,a.start+a.count);for(let b=g,p=v-1;b<p;b+=l){const f=Ds(this,e,ji,c,b,b+1,b);f&&t.push(f)}if(this.isLineLoop){const b=Ds(this,e,ji,c,v-1,g,v-1);b&&t.push(b)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Ds(i,e,t,n,s,r,a){const o=i.geometry.attributes.position;if(Ys.fromBufferAttribute(o,s),Zs.fromBufferAttribute(o,r),t.distanceSqToSegment(Ys,Zs,Lr,Lo)>n)return;Lr.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(Lr);if(!(l<e.near||l>e.far))return{distance:l,point:Lo.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}class Gl extends qt{constructor(e=[],t=ui,n,s,r,a,o,c,l,u){super(e,t,n,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Tu extends qt{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class as extends qt{constructor(e,t,n=wn,s,r,a,o=Gt,c=Gt,l,u=Gn,h=1){if(u!==Gn&&u!==ci)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:h};super(d,s,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Xa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Au extends as{constructor(e,t=wn,n=ui,s,r,a=Gt,o=Gt,c,l=Gn){const u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,n,s,r,a,o,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Vl extends qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class us extends $t{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const c=[],l=[],u=[],h=[];let d=0,g=0;v("z","y","x",-1,-1,n,t,e,a,r,0),v("z","y","x",1,-1,n,t,-e,a,r,1),v("x","z","y",1,1,e,n,t,s,a,2),v("x","z","y",1,-1,e,n,-t,s,a,3),v("x","y","z",1,-1,e,t,n,s,r,4),v("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new rn(l,3)),this.setAttribute("normal",new rn(u,3)),this.setAttribute("uv",new rn(h,2));function v(b,p,f,y,w,m,R,M,P,x,T){const W=m/P,C=R/x,N=m/2,E=R/2,G=M/2,I=P+1,z=x+1;let B=0,ee=0;const j=new Y;for(let me=0;me<z;me++){const be=me*C-E;for(let de=0;de<I;de++){const ge=de*W-N;j[b]=ge*y,j[p]=be*w,j[f]=G,l.push(j.x,j.y,j.z),j[b]=0,j[p]=0,j[f]=M>0?1:-1,u.push(j.x,j.y,j.z),h.push(de/P),h.push(1-me/x),B+=1}}for(let me=0;me<x;me++)for(let be=0;be<P;be++){const de=d+be+I*me,ge=d+be+I*(me+1),$e=d+(be+1)+I*(me+1),De=d+(be+1)+I*me;c.push(de,ge,De),c.push(ge,$e,De),ee+=6}o.addGroup(g,ee,T),g+=ee,d+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new us(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Hi extends $t{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,u=c+1,h=e/o,d=t/c,g=[],v=[],b=[],p=[];for(let f=0;f<u;f++){const y=f*d-a;for(let w=0;w<l;w++){const m=w*h-r;v.push(m,-y,0),b.push(0,0,1),p.push(w/o),p.push(1-f/c)}}for(let f=0;f<c;f++)for(let y=0;y<o;y++){const w=y+l*f,m=y+l*(f+1),R=y+1+l*(f+1),M=y+1+l*f;g.push(w,m,M),g.push(m,R,M)}this.setIndex(g),this.setAttribute("position",new rn(v,3)),this.setAttribute("normal",new rn(b,3)),this.setAttribute("uv",new rn(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Hi(e.width,e.height,e.widthSegments,e.heightSegments)}}class os extends $t{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let l=0;const u=[],h=new Y,d=new Y,g=[],v=[],b=[],p=[];for(let f=0;f<=n;f++){const y=[],w=f/n;let m=0;f===0&&a===0?m=.5/t:f===n&&c===Math.PI&&(m=-.5/t);for(let R=0;R<=t;R++){const M=R/t;h.x=-e*Math.cos(s+M*r)*Math.sin(a+w*o),h.y=e*Math.cos(a+w*o),h.z=e*Math.sin(s+M*r)*Math.sin(a+w*o),v.push(h.x,h.y,h.z),d.copy(h).normalize(),b.push(d.x,d.y,d.z),p.push(M+m,1-w),y.push(l++)}u.push(y)}for(let f=0;f<n;f++)for(let y=0;y<t;y++){const w=u[f][y+1],m=u[f][y],R=u[f+1][y],M=u[f+1][y+1];(f!==0||a>0)&&g.push(w,m,M),(f!==n-1||c<Math.PI)&&g.push(m,R,M)}this.setIndex(g),this.setAttribute("position",new rn(v,3)),this.setAttribute("normal",new rn(b,3)),this.setAttribute("uv",new rn(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new os(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Ni(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(ut("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Yt(i){const e={};for(let t=0;t<i.length;t++){const n=Ni(i[t]);for(const s in n)e[s]=n[s]}return e}function wu(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Hl(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Mt.workingColorSpace}const Ru={clone:Ni,merge:Yt};var Cu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Pu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class mn extends Vi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Cu,this.fragmentShader=Pu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ni(e.uniforms),this.uniformsGroups=wu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Lu extends mn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Ci extends Vi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new mt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dl,this.normalScale=new xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Du extends Ci{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new xt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return gt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new mt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new mt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new mt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Uu extends Vi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Wc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Iu extends Vi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Wl extends Ot{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new mt(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Xl extends Wl{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.groundColor=new mt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Dr=new Pt,Do=new Y,Uo=new Y;class Fu{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xt(512,512),this.mapType=sn,this.map=null,this.mapPass=null,this.matrix=new Pt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new $a,this._frameExtents=new xt(1,1),this._viewportCount=1,this._viewports=[new Rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Do.setFromMatrixPosition(e.matrixWorld),t.position.copy(Do),Uo.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Uo),t.updateMatrixWorld(),Dr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Dr,t.coordinateSystem,t.reversedDepth),t.coordinateSystem===rs||t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Dr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Us=new Y,Is=new Gi,xn=new Y;class ql extends Ot{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Pt,this.projectionMatrix=new Pt,this.projectionMatrixInverse=new Pt,this.coordinateSystem=yn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Us,Is,xn),xn.x===1&&xn.y===1&&xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Us,Is,xn.set(1,1,1)).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorld.decompose(Us,Is,xn),xn.x===1&&xn.y===1&&xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Us,Is,xn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Kn=new Y,Io=new xt,Fo=new xt;class nn extends ql{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Ca*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(or*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ca*2*Math.atan(Math.tan(or*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Kn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Kn.x,Kn.y).multiplyScalar(-e/Kn.z),Kn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Kn.x,Kn.y).multiplyScalar(-e/Kn.z)}getViewSize(e,t){return this.getViewBounds(e,Io,Fo),t.subVectors(Fo,Io)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(or*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class ja extends ql{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Nu extends Fu{constructor(){super(new ja(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class $s extends Wl{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.shadow=new Nu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Ei=-90,Ti=1;class Bu extends Ot{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new nn(Ei,Ti,e,t);s.layers=this.layers,this.add(s);const r=new nn(Ei,Ti,e,t);r.layers=this.layers,this.add(r);const a=new nn(Ei,Ti,e,t);a.layers=this.layers,this.add(a);const o=new nn(Ei,Ti,e,t);o.layers=this.layers,this.add(o);const c=new nn(Ei,Ti,e,t);c.layers=this.layers,this.add(c);const l=new nn(Ei,Ti,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(const l of t)this.remove(l);if(e===yn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===rs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,c,l,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),g=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;const b=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.generateMipmaps=b,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,d,g),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}}class Ou extends nn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const No=new Pt;class Yl{constructor(e,t,n=0,s=1/0){this.ray=new Za(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new qa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):_t("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return No.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(No),this}intersectObject(e,t=!0,n=[]){return Pa(e,this,n,t),n.sort(Bo),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Pa(e[s],this,n,t);return n.sort(Bo),n}}function Bo(i,e){return i.distance-e.distance}function Pa(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let a=0,o=r.length;a<o;a++)Pa(r[a],e,t,!0)}}function Oo(i,e,t,n){const s=zu(n);switch(t){case Cl:return i*e;case Ll:return i*e/s.components*s.byteLength;case ka:return i*e/s.components*s.byteLength;case Ii:return i*e*2/s.components*s.byteLength;case Ga:return i*e*2/s.components*s.byteLength;case Pl:return i*e*3/s.components*s.byteLength;case pn:return i*e*4/s.components*s.byteLength;case Va:return i*e*4/s.components*s.byteLength;case zs:case ks:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Gs:case Vs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Jr:case ea:return Math.max(i,16)*Math.max(e,8)/4;case jr:case Qr:return Math.max(i,8)*Math.max(e,8)/2;case ta:case na:case sa:case ra:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ia:case aa:case oa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case la:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ca:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ua:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case da:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ha:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case fa:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case pa:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ma:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ga:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case va:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case xa:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case _a:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Ma:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Sa:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ba:case ya:case Ea:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Ta:case Aa:return Math.ceil(i/4)*Math.ceil(e/4)*8;case wa:case Ra:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function zu(i){switch(i){case sn:case Tl:return{byteLength:1,components:1};case is:case Al:case kn:return{byteLength:2,components:1};case Oa:case za:return{byteLength:2,components:4};case wn:case Ba:case bn:return{byteLength:4,components:1};case wl:case Rl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Na}}));typeof window<"u"&&(window.__THREE__?ut("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Na);function Zl(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ku(i){const e=new WeakMap;function t(o,c){const l=o.array,u=o.usage,h=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,u),o.onUploadCallback();let g;if(l instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)g=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?g=i.HALF_FLOAT:g=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)g=i.SHORT;else if(l instanceof Uint32Array)g=i.UNSIGNED_INT;else if(l instanceof Int32Array)g=i.INT;else if(l instanceof Int8Array)g=i.BYTE;else if(l instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:g,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,c,l){const u=c.array,h=c.updateRanges;if(i.bindBuffer(l,o),h.length===0)i.bufferSubData(l,0,u);else{h.sort((g,v)=>g.start-v.start);let d=0;for(let g=1;g<h.length;g++){const v=h[d],b=h[g];b.start<=v.start+v.count+1?v.count=Math.max(v.count,b.start+b.count-v.start):(++d,h[d]=b)}h.length=d+1;for(let g=0,v=h.length;g<v;g++){const b=h[g];i.bufferSubData(l,b.start*u.BYTES_PER_ELEMENT,u,b.start,b.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Gu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Vu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Hu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Wu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,qu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Yu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Zu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$u=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Ku=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ju=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ju=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Qu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ed=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,td=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,nd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,id=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,sd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,rd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ad=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,od=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ld=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,cd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,ud=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,dd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,hd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,fd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,pd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,md=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,gd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vd="gl_FragColor = linearToOutputTexel( gl_FragColor );",xd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_d=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Md=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Sd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,bd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,yd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ed=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Td=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ad=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Rd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Cd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Pd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ld=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Dd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Ud=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Id=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Fd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Nd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Bd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Od=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,zd=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,kd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Gd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Vd=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Hd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Wd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Yd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$d=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Kd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,jd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Jd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Qd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,eh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,th=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,nh=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,ih=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sh=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,rh=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ah=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,oh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ch=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,uh=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,dh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,hh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,fh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ph=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,mh=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,gh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,vh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_h=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Mh=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Sh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bh=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,yh=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Eh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Th=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ah=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wh=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Rh=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ch=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ph=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Lh=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Dh=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Uh=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ih=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Fh=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Nh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Bh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Oh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,zh=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const kh=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Gh=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Hh=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xh=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qh=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Yh=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Zh=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,$h=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Kh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,jh=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jh=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qh=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ef=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,tf=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,af=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,of=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,lf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,cf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,uf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,df=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,hf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ff=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,pf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,gf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,vf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_f=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Mf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,pt={alphahash_fragment:Gu,alphahash_pars_fragment:Vu,alphamap_fragment:Hu,alphamap_pars_fragment:Wu,alphatest_fragment:Xu,alphatest_pars_fragment:qu,aomap_fragment:Yu,aomap_pars_fragment:Zu,batching_pars_vertex:$u,batching_vertex:Ku,begin_vertex:ju,beginnormal_vertex:Ju,bsdfs:Qu,iridescence_fragment:ed,bumpmap_pars_fragment:td,clipping_planes_fragment:nd,clipping_planes_pars_fragment:id,clipping_planes_pars_vertex:sd,clipping_planes_vertex:rd,color_fragment:ad,color_pars_fragment:od,color_pars_vertex:ld,color_vertex:cd,common:ud,cube_uv_reflection_fragment:dd,defaultnormal_vertex:hd,displacementmap_pars_vertex:fd,displacementmap_vertex:pd,emissivemap_fragment:md,emissivemap_pars_fragment:gd,colorspace_fragment:vd,colorspace_pars_fragment:xd,envmap_fragment:_d,envmap_common_pars_fragment:Md,envmap_pars_fragment:Sd,envmap_pars_vertex:bd,envmap_physical_pars_fragment:Ud,envmap_vertex:yd,fog_vertex:Ed,fog_pars_vertex:Td,fog_fragment:Ad,fog_pars_fragment:wd,gradientmap_pars_fragment:Rd,lightmap_pars_fragment:Cd,lights_lambert_fragment:Pd,lights_lambert_pars_fragment:Ld,lights_pars_begin:Dd,lights_toon_fragment:Id,lights_toon_pars_fragment:Fd,lights_phong_fragment:Nd,lights_phong_pars_fragment:Bd,lights_physical_fragment:Od,lights_physical_pars_fragment:zd,lights_fragment_begin:kd,lights_fragment_maps:Gd,lights_fragment_end:Vd,logdepthbuf_fragment:Hd,logdepthbuf_pars_fragment:Wd,logdepthbuf_pars_vertex:Xd,logdepthbuf_vertex:qd,map_fragment:Yd,map_pars_fragment:Zd,map_particle_fragment:$d,map_particle_pars_fragment:Kd,metalnessmap_fragment:jd,metalnessmap_pars_fragment:Jd,morphinstance_vertex:Qd,morphcolor_vertex:eh,morphnormal_vertex:th,morphtarget_pars_vertex:nh,morphtarget_vertex:ih,normal_fragment_begin:sh,normal_fragment_maps:rh,normal_pars_fragment:ah,normal_pars_vertex:oh,normal_vertex:lh,normalmap_pars_fragment:ch,clearcoat_normal_fragment_begin:uh,clearcoat_normal_fragment_maps:dh,clearcoat_pars_fragment:hh,iridescence_pars_fragment:fh,opaque_fragment:ph,packing:mh,premultiplied_alpha_fragment:gh,project_vertex:vh,dithering_fragment:xh,dithering_pars_fragment:_h,roughnessmap_fragment:Mh,roughnessmap_pars_fragment:Sh,shadowmap_pars_fragment:bh,shadowmap_pars_vertex:yh,shadowmap_vertex:Eh,shadowmask_pars_fragment:Th,skinbase_vertex:Ah,skinning_pars_vertex:wh,skinning_vertex:Rh,skinnormal_vertex:Ch,specularmap_fragment:Ph,specularmap_pars_fragment:Lh,tonemapping_fragment:Dh,tonemapping_pars_fragment:Uh,transmission_fragment:Ih,transmission_pars_fragment:Fh,uv_pars_fragment:Nh,uv_pars_vertex:Bh,uv_vertex:Oh,worldpos_vertex:zh,background_vert:kh,background_frag:Gh,backgroundCube_vert:Vh,backgroundCube_frag:Hh,cube_vert:Wh,cube_frag:Xh,depth_vert:qh,depth_frag:Yh,distance_vert:Zh,distance_frag:$h,equirect_vert:Kh,equirect_frag:jh,linedashed_vert:Jh,linedashed_frag:Qh,meshbasic_vert:ef,meshbasic_frag:tf,meshlambert_vert:nf,meshlambert_frag:sf,meshmatcap_vert:rf,meshmatcap_frag:af,meshnormal_vert:of,meshnormal_frag:lf,meshphong_vert:cf,meshphong_frag:uf,meshphysical_vert:df,meshphysical_frag:hf,meshtoon_vert:ff,meshtoon_frag:pf,points_vert:mf,points_frag:gf,shadow_vert:vf,shadow_frag:xf,sprite_vert:_f,sprite_frag:Mf},Be={common:{diffuse:{value:new mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ft},alphaMap:{value:null},alphaMapTransform:{value:new ft},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ft}},envmap:{envMap:{value:null},envMapRotation:{value:new ft},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ft}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ft}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ft},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ft},normalScale:{value:new xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ft},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ft}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ft}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ft}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new mt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ft},alphaTest:{value:0},uvTransform:{value:new ft}},sprite:{diffuse:{value:new mt(16777215)},opacity:{value:1},center:{value:new xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ft},alphaMap:{value:null},alphaMapTransform:{value:new ft},alphaTest:{value:0}}},Mn={basic:{uniforms:Yt([Be.common,Be.specularmap,Be.envmap,Be.aomap,Be.lightmap,Be.fog]),vertexShader:pt.meshbasic_vert,fragmentShader:pt.meshbasic_frag},lambert:{uniforms:Yt([Be.common,Be.specularmap,Be.envmap,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.fog,Be.lights,{emissive:{value:new mt(0)},envMapIntensity:{value:1}}]),vertexShader:pt.meshlambert_vert,fragmentShader:pt.meshlambert_frag},phong:{uniforms:Yt([Be.common,Be.specularmap,Be.envmap,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.fog,Be.lights,{emissive:{value:new mt(0)},specular:{value:new mt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:pt.meshphong_vert,fragmentShader:pt.meshphong_frag},standard:{uniforms:Yt([Be.common,Be.envmap,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.roughnessmap,Be.metalnessmap,Be.fog,Be.lights,{emissive:{value:new mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag},toon:{uniforms:Yt([Be.common,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.gradientmap,Be.fog,Be.lights,{emissive:{value:new mt(0)}}]),vertexShader:pt.meshtoon_vert,fragmentShader:pt.meshtoon_frag},matcap:{uniforms:Yt([Be.common,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.fog,{matcap:{value:null}}]),vertexShader:pt.meshmatcap_vert,fragmentShader:pt.meshmatcap_frag},points:{uniforms:Yt([Be.points,Be.fog]),vertexShader:pt.points_vert,fragmentShader:pt.points_frag},dashed:{uniforms:Yt([Be.common,Be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pt.linedashed_vert,fragmentShader:pt.linedashed_frag},depth:{uniforms:Yt([Be.common,Be.displacementmap]),vertexShader:pt.depth_vert,fragmentShader:pt.depth_frag},normal:{uniforms:Yt([Be.common,Be.bumpmap,Be.normalmap,Be.displacementmap,{opacity:{value:1}}]),vertexShader:pt.meshnormal_vert,fragmentShader:pt.meshnormal_frag},sprite:{uniforms:Yt([Be.sprite,Be.fog]),vertexShader:pt.sprite_vert,fragmentShader:pt.sprite_frag},background:{uniforms:{uvTransform:{value:new ft},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pt.background_vert,fragmentShader:pt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ft}},vertexShader:pt.backgroundCube_vert,fragmentShader:pt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pt.cube_vert,fragmentShader:pt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pt.equirect_vert,fragmentShader:pt.equirect_frag},distance:{uniforms:Yt([Be.common,Be.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pt.distance_vert,fragmentShader:pt.distance_frag},shadow:{uniforms:Yt([Be.lights,Be.fog,{color:{value:new mt(0)},opacity:{value:1}}]),vertexShader:pt.shadow_vert,fragmentShader:pt.shadow_frag}};Mn.physical={uniforms:Yt([Mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ft},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ft},clearcoatNormalScale:{value:new xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ft},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ft},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ft},sheen:{value:0},sheenColor:{value:new mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ft},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ft},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ft},transmissionSamplerSize:{value:new xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ft},attenuationDistance:{value:0},attenuationColor:{value:new mt(0)},specularColor:{value:new mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ft},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ft},anisotropyVector:{value:new xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ft}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag};const Fs={r:0,b:0,g:0},si=new Rn,Sf=new Pt;function bf(i,e,t,n,s,r){const a=new mt(0);let o=s===!0?0:1,c,l,u=null,h=0,d=null;function g(y){let w=y.isScene===!0?y.background:null;if(w&&w.isTexture){const m=y.backgroundBlurriness>0;w=e.get(w,m)}return w}function v(y){let w=!1;const m=g(y);m===null?p(a,o):m&&m.isColor&&(p(m,1),w=!0);const R=i.xr.getEnvironmentBlendMode();R==="additive"?t.buffers.color.setClear(0,0,0,1,r):R==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||w)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function b(y,w){const m=g(w);m&&(m.isCubeTexture||m.mapping===Js)?(l===void 0&&(l=new Zt(new us(1,1,1),new mn({name:"BackgroundCubeMaterial",uniforms:Ni(Mn.backgroundCube.uniforms),vertexShader:Mn.backgroundCube.vertexShader,fragmentShader:Mn.backgroundCube.fragmentShader,side:jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(R,M,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),si.copy(w.backgroundRotation),si.x*=-1,si.y*=-1,si.z*=-1,m.isCubeTexture&&m.isRenderTargetTexture===!1&&(si.y*=-1,si.z*=-1),l.material.uniforms.envMap.value=m,l.material.uniforms.flipEnvMap.value=m.isCubeTexture&&m.isRenderTargetTexture===!1?-1:1,l.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Sf.makeRotationFromEuler(si)),l.material.toneMapped=Mt.getTransfer(m.colorSpace)!==yt,(u!==m||h!==m.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=m,h=m.version,d=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null)):m&&m.isTexture&&(c===void 0&&(c=new Zt(new Hi(2,2),new mn({name:"BackgroundMaterial",uniforms:Ni(Mn.background.uniforms),vertexShader:Mn.background.vertexShader,fragmentShader:Mn.background.fragmentShader,side:An,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=m,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=Mt.getTransfer(m.colorSpace)!==yt,m.matrixAutoUpdate===!0&&m.updateMatrix(),c.material.uniforms.uvTransform.value.copy(m.matrix),(u!==m||h!==m.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=m,h=m.version,d=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,w){y.getRGB(Fs,Hl(i)),t.buffers.color.setClear(Fs.r,Fs.g,Fs.b,w,r)}function f(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,w=1){a.set(y),o=w,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,p(a,o)},render:v,addToRenderList:b,dispose:f}}function yf(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(C,N,E,G,I){let z=!1;const B=h(C,G,E,N);r!==B&&(r=B,l(r.object)),z=g(C,G,E,I),z&&v(C,G,E,I),I!==null&&e.update(I,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,m(C,N,E,G),I!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(I).buffer))}function c(){return i.createVertexArray()}function l(C){return i.bindVertexArray(C)}function u(C){return i.deleteVertexArray(C)}function h(C,N,E,G){const I=G.wireframe===!0;let z=n[N.id];z===void 0&&(z={},n[N.id]=z);const B=C.isInstancedMesh===!0?C.id:0;let ee=z[B];ee===void 0&&(ee={},z[B]=ee);let j=ee[E.id];j===void 0&&(j={},ee[E.id]=j);let me=j[I];return me===void 0&&(me=d(c()),j[I]=me),me}function d(C){const N=[],E=[],G=[];for(let I=0;I<t;I++)N[I]=0,E[I]=0,G[I]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:E,attributeDivisors:G,object:C,attributes:{},index:null}}function g(C,N,E,G){const I=r.attributes,z=N.attributes;let B=0;const ee=E.getAttributes();for(const j in ee)if(ee[j].location>=0){const be=I[j];let de=z[j];if(de===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(de=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(de=C.instanceColor)),be===void 0||be.attribute!==de||de&&be.data!==de.data)return!0;B++}return r.attributesNum!==B||r.index!==G}function v(C,N,E,G){const I={},z=N.attributes;let B=0;const ee=E.getAttributes();for(const j in ee)if(ee[j].location>=0){let be=z[j];be===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(be=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(be=C.instanceColor));const de={};de.attribute=be,be&&be.data&&(de.data=be.data),I[j]=de,B++}r.attributes=I,r.attributesNum=B,r.index=G}function b(){const C=r.newAttributes;for(let N=0,E=C.length;N<E;N++)C[N]=0}function p(C){f(C,0)}function f(C,N){const E=r.newAttributes,G=r.enabledAttributes,I=r.attributeDivisors;E[C]=1,G[C]===0&&(i.enableVertexAttribArray(C),G[C]=1),I[C]!==N&&(i.vertexAttribDivisor(C,N),I[C]=N)}function y(){const C=r.newAttributes,N=r.enabledAttributes;for(let E=0,G=N.length;E<G;E++)N[E]!==C[E]&&(i.disableVertexAttribArray(E),N[E]=0)}function w(C,N,E,G,I,z,B){B===!0?i.vertexAttribIPointer(C,N,E,I,z):i.vertexAttribPointer(C,N,E,G,I,z)}function m(C,N,E,G){b();const I=G.attributes,z=E.getAttributes(),B=N.defaultAttributeValues;for(const ee in z){const j=z[ee];if(j.location>=0){let me=I[ee];if(me===void 0&&(ee==="instanceMatrix"&&C.instanceMatrix&&(me=C.instanceMatrix),ee==="instanceColor"&&C.instanceColor&&(me=C.instanceColor)),me!==void 0){const be=me.normalized,de=me.itemSize,ge=e.get(me);if(ge===void 0)continue;const $e=ge.buffer,De=ge.type,q=ge.bytesPerElement,K=De===i.INT||De===i.UNSIGNED_INT||me.gpuType===Ba;if(me.isInterleavedBufferAttribute){const te=me.data,_e=te.stride,se=me.offset;if(te.isInstancedInterleavedBuffer){for(let Se=0;Se<j.locationSize;Se++)f(j.location+Se,te.meshPerAttribute);C.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let Se=0;Se<j.locationSize;Se++)p(j.location+Se);i.bindBuffer(i.ARRAY_BUFFER,$e);for(let Se=0;Se<j.locationSize;Se++)w(j.location+Se,de/j.locationSize,De,be,_e*q,(se+de/j.locationSize*Se)*q,K)}else{if(me.isInstancedBufferAttribute){for(let te=0;te<j.locationSize;te++)f(j.location+te,me.meshPerAttribute);C.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let te=0;te<j.locationSize;te++)p(j.location+te);i.bindBuffer(i.ARRAY_BUFFER,$e);for(let te=0;te<j.locationSize;te++)w(j.location+te,de/j.locationSize,De,be,de*q,de/j.locationSize*te*q,K)}}else if(B!==void 0){const be=B[ee];if(be!==void 0)switch(be.length){case 2:i.vertexAttrib2fv(j.location,be);break;case 3:i.vertexAttrib3fv(j.location,be);break;case 4:i.vertexAttrib4fv(j.location,be);break;default:i.vertexAttrib1fv(j.location,be)}}}}y()}function R(){T();for(const C in n){const N=n[C];for(const E in N){const G=N[E];for(const I in G){const z=G[I];for(const B in z)u(z[B].object),delete z[B];delete G[I]}}delete n[C]}}function M(C){if(n[C.id]===void 0)return;const N=n[C.id];for(const E in N){const G=N[E];for(const I in G){const z=G[I];for(const B in z)u(z[B].object),delete z[B];delete G[I]}}delete n[C.id]}function P(C){for(const N in n){const E=n[N];for(const G in E){const I=E[G];if(I[C.id]===void 0)continue;const z=I[C.id];for(const B in z)u(z[B].object),delete z[B];delete I[C.id]}}}function x(C){for(const N in n){const E=n[N],G=C.isInstancedMesh===!0?C.id:0,I=E[G];if(I!==void 0){for(const z in I){const B=I[z];for(const ee in B)u(B[ee].object),delete B[ee];delete I[z]}delete E[G],Object.keys(E).length===0&&delete n[N]}}}function T(){W(),a=!0,r!==s&&(r=s,l(r.object))}function W(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:T,resetDefaultState:W,dispose:R,releaseStatesOfGeometry:M,releaseStatesOfObject:x,releaseStatesOfProgram:P,initAttributes:b,enableAttribute:p,disableUnusedAttributes:y}}function Ef(i,e,t){let n;function s(l){n=l}function r(l,u){i.drawArrays(n,l,u),t.update(u,n,1)}function a(l,u,h){h!==0&&(i.drawArraysInstanced(n,l,u,h),t.update(u,n,h))}function o(l,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let g=0;for(let v=0;v<h;v++)g+=u[v];t.update(g,n,1)}function c(l,u,h,d){if(h===0)return;const g=e.get("WEBGL_multi_draw");if(g===null)for(let v=0;v<l.length;v++)a(l[v],u[v],d[v]);else{g.multiDrawArraysInstancedWEBGL(n,l,0,u,0,d,0,h);let v=0;for(let b=0;b<h;b++)v+=u[b]*d[b];t.update(v,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Tf(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(P){return!(P!==pn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(P){const x=P===kn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==sn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==bn&&!x)}function c(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const u=c(l);u!==l&&(ut("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const h=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),w=i.getParameter(i.MAX_VARYING_VECTORS),m=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),M=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:g,maxVertexTextures:v,maxTextureSize:b,maxCubemapSize:p,maxAttributes:f,maxVertexUniforms:y,maxVaryings:w,maxFragmentUniforms:m,maxSamples:R,samples:M}}function Af(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new Fn,o=new ft,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const g=h.length!==0||d||n!==0||s;return s=d,n=h.length,g},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,g){const v=h.clippingPlanes,b=h.clipIntersection,p=h.clipShadows,f=i.get(h);if(!s||v===null||v.length===0||r&&!p)r?u(null):l();else{const y=r?0:n,w=y*4;let m=f.clippingState||null;c.value=m,m=u(v,d,w,g);for(let R=0;R!==w;++R)m[R]=t[R];f.clippingState=m,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,g,v){const b=h!==null?h.length:0;let p=null;if(b!==0){if(p=c.value,v!==!0||p===null){const f=g+b*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(p===null||p.length<f)&&(p=new Float32Array(f));for(let w=0,m=g;w!==b;++w,m+=4)a.copy(h[w]).applyMatrix4(y,o),a.normal.toArray(p,m),p[m+3]=a.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,p}}const Jn=4,zo=[.125,.215,.35,.446,.526,.582],oi=20,wf=256,Ji=new ja,ko=new mt;let Ur=null,Ir=0,Fr=0,Nr=!1;const Rf=new Y;class Go{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=Rf}=r;Ur=this._renderer.getRenderTarget(),Ir=this._renderer.getActiveCubeFace(),Fr=this._renderer.getActiveMipmapLevel(),Nr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ho(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ur,Ir,Fr),this._renderer.xr.enabled=Nr,e.scissorTest=!1,Ai(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ui||e.mapping===Ui?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ur=this._renderer.getRenderTarget(),Ir=this._renderer.getActiveCubeFace(),Fr=this._renderer.getActiveMipmapLevel(),Nr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Xt,minFilter:Xt,generateMipmaps:!1,type:kn,format:pn,colorSpace:Fi,depthBuffer:!1},s=Vo(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Vo(e,t,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Cf(r)),this._blurMaterial=Lf(r,e,t),this._ggxMaterial=Pf(r,e,t)}return s}_compileMaterial(e){const t=new Zt(new $t,e);this._renderer.compile(t,Ji)}_sceneToCubeUV(e,t,n,s,r){const c=new nn(90,1,t,n),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,g=h.toneMapping;h.getClearColor(ko),h.toneMapping=En,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Zt(new us,new zl({name:"PMREM.Background",side:jt,depthWrite:!1,depthTest:!1})));const b=this._backgroundBox,p=b.material;let f=!1;const y=e.background;y?y.isColor&&(p.color.copy(y),e.background=null,f=!0):(p.color.copy(ko),f=!0);for(let w=0;w<6;w++){const m=w%3;m===0?(c.up.set(0,l[w],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+u[w],r.y,r.z)):m===1?(c.up.set(0,0,l[w]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+u[w],r.z)):(c.up.set(0,l[w],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+u[w]));const R=this._cubeSize;Ai(s,m*R,w>2?R:0,R,R),h.setRenderTarget(s),f&&h.render(b,c),h.render(e,c)}h.toneMapping=g,h.autoClear=d,e.background=y}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===ui||e.mapping===Ui;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wo()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ho());const r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;const o=r.uniforms;o.envMap.value=e;const c=this._cubeSize;Ai(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,Ji)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){const s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;const c=a.uniforms,l=n/(this._lodMeshes.length-1),u=t/(this._lodMeshes.length-1),h=Math.sqrt(l*l-u*u),d=0+l*1.25,g=h*d,{_lodMax:v}=this,b=this._sizeLods[n],p=3*b*(n>v-Jn?n-v+Jn:0),f=4*(this._cubeSize-b);c.envMap.value=e.texture,c.roughness.value=g,c.mipInt.value=v-t,Ai(r,p,f,3*b,2*b),s.setRenderTarget(r),s.render(o,Ji),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=v-n,Ai(e,p,f,3*b,2*b),s.setRenderTarget(e),s.render(o,Ji)}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&_t("blur direction must be either latitudinal or longitudinal!");const u=3,h=this._lodMeshes[s];h.material=l;const d=l.uniforms,g=this._sizeLods[n]-1,v=isFinite(r)?Math.PI/(2*g):2*Math.PI/(2*oi-1),b=r/v,p=isFinite(r)?1+Math.floor(u*b):oi;p>oi&&ut(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${oi}`);const f=[];let y=0;for(let P=0;P<oi;++P){const x=P/b,T=Math.exp(-x*x/2);f.push(T),P===0?y+=T:P<p&&(y+=2*T)}for(let P=0;P<f.length;P++)f[P]=f[P]/y;d.envMap.value=e.texture,d.samples.value=p,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:w}=this;d.dTheta.value=v,d.mipInt.value=w-n;const m=this._sizeLods[s],R=3*m*(s>w-Jn?s-w+Jn:0),M=4*(this._cubeSize-m);Ai(t,R,M,3*m,2*m),c.setRenderTarget(t),c.render(h,Ji)}}function Cf(i){const e=[],t=[],n=[];let s=i;const r=i-Jn+1+zo.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);e.push(o);let c=1/o;a>i-Jn?c=zo[a-i+Jn-1]:a===0&&(c=0),t.push(c);const l=1/(o-2),u=-l,h=1+l,d=[u,u,h,u,h,h,u,u,h,h,u,h],g=6,v=6,b=3,p=2,f=1,y=new Float32Array(b*v*g),w=new Float32Array(p*v*g),m=new Float32Array(f*v*g);for(let M=0;M<g;M++){const P=M%3*2/3-1,x=M>2?0:-1,T=[P,x,0,P+2/3,x,0,P+2/3,x+1,0,P,x,0,P+2/3,x+1,0,P,x+1,0];y.set(T,b*v*M),w.set(d,p*v*M);const W=[M,M,M,M,M,M];m.set(W,f*v*M)}const R=new $t;R.setAttribute("position",new kt(y,b)),R.setAttribute("uv",new kt(w,p)),R.setAttribute("faceIndex",new kt(m,f)),n.push(new Zt(R,null)),s>Jn&&s--}return{lodMeshes:n,sizeLods:e,sigmas:t}}function Vo(i,e,t){const n=new Tn(i,e,t);return n.texture.mapping=Js,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ai(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Pf(i,e,t){return new mn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:wf,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:er(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Lf(i,e,t){const n=new Float32Array(oi),s=new Y(0,1,0);return new mn({name:"SphericalGaussianBlur",defines:{n:oi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:er(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Ho(){return new mn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:er(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Wo(){return new mn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:er(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function er(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}class $l extends Tn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Gl(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new us(5,5,5),r=new mn({name:"CubemapFromEquirect",uniforms:Ni(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:jt,blending:On});r.uniforms.tEquirect.value=t;const a=new Zt(s,r),o=t.minFilter;return t.minFilter===li&&(t.minFilter=Xt),new Bu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}function Df(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,g=!1){return d==null?null:g?a(d):r(d)}function r(d){if(d&&d.isTexture){const g=d.mapping;if(g===sr||g===rr)if(e.has(d)){const v=e.get(d).texture;return o(v,d.mapping)}else{const v=d.image;if(v&&v.height>0){const b=new $l(v.height);return b.fromEquirectangularTexture(i,d),e.set(d,b),d.addEventListener("dispose",l),o(b.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture){const g=d.mapping,v=g===sr||g===rr,b=g===ui||g===Ui;if(v||b){let p=t.get(d);const f=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==f)return n===null&&(n=new Go(i)),p=v?n.fromEquirectangular(d,p):n.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),p.texture;if(p!==void 0)return p.texture;{const y=d.image;return v&&y&&y.height>0||b&&y&&c(y)?(n===null&&(n=new Go(i)),p=v?n.fromEquirectangular(d):n.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),d.addEventListener("dispose",u),p.texture):null}}}return d}function o(d,g){return g===sr?d.mapping=ui:g===rr&&(d.mapping=Ui),d}function c(d){let g=0;const v=6;for(let b=0;b<v;b++)d[b]!==void 0&&g++;return g===v}function l(d){const g=d.target;g.removeEventListener("dispose",l);const v=e.get(g);v!==void 0&&(e.delete(g),v.dispose())}function u(d){const g=d.target;g.removeEventListener("dispose",u);const v=t.get(g);v!==void 0&&(t.delete(g),v.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function Uf(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&qs("WebGLRenderer: "+n+" extension not supported."),s}}}function If(i,e,t,n){const s={},r=new WeakMap;function a(h){const d=h.target;d.index!==null&&e.remove(d.index);for(const v in d.attributes)e.remove(d.attributes[v]);d.removeEventListener("dispose",a),delete s[d.id];const g=r.get(d);g&&(e.remove(g),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(h,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function c(h){const d=h.attributes;for(const g in d)e.update(d[g],i.ARRAY_BUFFER)}function l(h){const d=[],g=h.index,v=h.attributes.position;let b=0;if(v===void 0)return;if(g!==null){const y=g.array;b=g.version;for(let w=0,m=y.length;w<m;w+=3){const R=y[w+0],M=y[w+1],P=y[w+2];d.push(R,M,M,P,P,R)}}else{const y=v.array;b=v.version;for(let w=0,m=y.length/3-1;w<m;w+=3){const R=w+0,M=w+1,P=w+2;d.push(R,M,M,P,P,R)}}const p=new(v.count>=65535?Ol:Bl)(d,1);p.version=b;const f=r.get(h);f&&e.remove(f),r.set(h,p)}function u(h){const d=r.get(h);if(d){const g=h.index;g!==null&&d.version<g.version&&l(h)}else l(h);return r.get(h)}return{get:o,update:c,getWireframeAttribute:u}}function Ff(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,g){i.drawElements(n,g,r,d*a),t.update(g,n,1)}function l(d,g,v){v!==0&&(i.drawElementsInstanced(n,g,r,d*a,v),t.update(g,n,v))}function u(d,g,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,g,0,r,d,0,v);let p=0;for(let f=0;f<v;f++)p+=g[f];t.update(p,n,1)}function h(d,g,v,b){if(v===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<d.length;f++)l(d[f]/a,g[f],b[f]);else{p.multiDrawElementsInstancedWEBGL(n,g,0,r,d,0,b,0,v);let f=0;for(let y=0;y<v;y++)f+=g[y]*b[y];t.update(f,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function Nf(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:_t("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Bf(i,e,t){const n=new WeakMap,s=new Rt;function r(a,o,c){const l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0;let d=n.get(o);if(d===void 0||d.count!==h){let W=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",W)};var g=W;d!==void 0&&d.texture.dispose();const v=o.morphAttributes.position!==void 0,b=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],w=o.morphAttributes.color||[];let m=0;v===!0&&(m=1),b===!0&&(m=2),p===!0&&(m=3);let R=o.attributes.position.count*m,M=1;R>e.maxTextureSize&&(M=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const P=new Float32Array(R*M*4*h),x=new Il(P,R,M,h);x.type=bn,x.needsUpdate=!0;const T=m*4;for(let C=0;C<h;C++){const N=f[C],E=y[C],G=w[C],I=R*M*4*C;for(let z=0;z<N.count;z++){const B=z*T;v===!0&&(s.fromBufferAttribute(N,z),P[I+B+0]=s.x,P[I+B+1]=s.y,P[I+B+2]=s.z,P[I+B+3]=0),b===!0&&(s.fromBufferAttribute(E,z),P[I+B+4]=s.x,P[I+B+5]=s.y,P[I+B+6]=s.z,P[I+B+7]=0),p===!0&&(s.fromBufferAttribute(G,z),P[I+B+8]=s.x,P[I+B+9]=s.y,P[I+B+10]=s.z,P[I+B+11]=G.itemSize===4?s.w:1)}}d={count:h,texture:x,size:new xt(R,M)},n.set(o,d),o.addEventListener("dispose",W)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let v=0;for(let p=0;p<l.length;p++)v+=l[p];const b=o.morphTargetsRelative?1:1-v;c.getUniforms().setValue(i,"morphTargetBaseInfluence",b),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Of(i,e,t,n,s){let r=new WeakMap;function a(l){const u=s.render.frame,h=l.geometry,d=e.get(l,h);if(r.get(d)!==u&&(e.update(d),r.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){const g=l.skeleton;r.get(g)!==u&&(g.update(),r.set(g,u))}return d}function o(){r=new WeakMap}function c(l){const u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const zf={[xl]:"LINEAR_TONE_MAPPING",[_l]:"REINHARD_TONE_MAPPING",[Ml]:"CINEON_TONE_MAPPING",[js]:"ACES_FILMIC_TONE_MAPPING",[bl]:"AGX_TONE_MAPPING",[yl]:"NEUTRAL_TONE_MAPPING",[Sl]:"CUSTOM_TONE_MAPPING"};function kf(i,e,t,n,s){const r=new Tn(e,t,{type:i,depthBuffer:n,stencilBuffer:s}),a=new Tn(e,t,{type:kn,depthBuffer:!1,stencilBuffer:!1}),o=new $t;o.setAttribute("position",new rn([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new rn([0,2,0,0,2,0],2));const c=new Lu({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),l=new Zt(o,c),u=new ja(-1,1,1,-1,0,1);let h=null,d=null,g=!1,v,b=null,p=[],f=!1;this.setSize=function(y,w){r.setSize(y,w),a.setSize(y,w);for(let m=0;m<p.length;m++){const R=p[m];R.setSize&&R.setSize(y,w)}},this.setEffects=function(y){p=y,f=p.length>0&&p[0].isRenderPass===!0;const w=r.width,m=r.height;for(let R=0;R<p.length;R++){const M=p[R];M.setSize&&M.setSize(w,m)}},this.begin=function(y,w){if(g||y.toneMapping===En&&p.length===0)return!1;if(b=w,w!==null){const m=w.width,R=w.height;(r.width!==m||r.height!==R)&&this.setSize(m,R)}return f===!1&&y.setRenderTarget(r),v=y.toneMapping,y.toneMapping=En,!0},this.hasRenderPass=function(){return f},this.end=function(y,w){y.toneMapping=v,g=!0;let m=r,R=a;for(let M=0;M<p.length;M++){const P=p[M];if(P.enabled!==!1&&(P.render(y,R,m,w),P.needsSwap!==!1)){const x=m;m=R,R=x}}if(h!==y.outputColorSpace||d!==y.toneMapping){h=y.outputColorSpace,d=y.toneMapping,c.defines={},Mt.getTransfer(h)===yt&&(c.defines.SRGB_TRANSFER="");const M=zf[d];M&&(c.defines[M]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=m.texture,y.setRenderTarget(b),y.render(l,u),b=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),c.dispose()}}const Kl=new qt,La=new as(1,1),jl=new Il,Jl=new lu,Ql=new Gl,Xo=[],qo=[],Yo=new Float32Array(16),Zo=new Float32Array(9),$o=new Float32Array(4);function Wi(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Xo[s];if(r===void 0&&(r=new Float32Array(s),Xo[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function It(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ft(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function tr(i,e){let t=qo[e];t===void 0&&(t=new Int32Array(e),qo[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Gf(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Vf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;i.uniform2fv(this.addr,e),Ft(t,e)}}function Hf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(It(t,e))return;i.uniform3fv(this.addr,e),Ft(t,e)}}function Wf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;i.uniform4fv(this.addr,e),Ft(t,e)}}function Xf(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(It(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ft(t,e)}else{if(It(t,n))return;$o.set(n),i.uniformMatrix2fv(this.addr,!1,$o),Ft(t,n)}}function qf(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(It(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ft(t,e)}else{if(It(t,n))return;Zo.set(n),i.uniformMatrix3fv(this.addr,!1,Zo),Ft(t,n)}}function Yf(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(It(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ft(t,e)}else{if(It(t,n))return;Yo.set(n),i.uniformMatrix4fv(this.addr,!1,Yo),Ft(t,n)}}function Zf(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function $f(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;i.uniform2iv(this.addr,e),Ft(t,e)}}function Kf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;i.uniform3iv(this.addr,e),Ft(t,e)}}function jf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;i.uniform4iv(this.addr,e),Ft(t,e)}}function Jf(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Qf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;i.uniform2uiv(this.addr,e),Ft(t,e)}}function ep(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;i.uniform3uiv(this.addr,e),Ft(t,e)}}function tp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;i.uniform4uiv(this.addr,e),Ft(t,e)}}function np(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(La.compareFunction=t.isReversedDepthBuffer()?Wa:Ha,r=La):r=Kl,t.setTexture2D(e||r,s)}function ip(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Jl,s)}function sp(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Ql,s)}function rp(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||jl,s)}function ap(i){switch(i){case 5126:return Gf;case 35664:return Vf;case 35665:return Hf;case 35666:return Wf;case 35674:return Xf;case 35675:return qf;case 35676:return Yf;case 5124:case 35670:return Zf;case 35667:case 35671:return $f;case 35668:case 35672:return Kf;case 35669:case 35673:return jf;case 5125:return Jf;case 36294:return Qf;case 36295:return ep;case 36296:return tp;case 35678:case 36198:case 36298:case 36306:case 35682:return np;case 35679:case 36299:case 36307:return ip;case 35680:case 36300:case 36308:case 36293:return sp;case 36289:case 36303:case 36311:case 36292:return rp}}function op(i,e){i.uniform1fv(this.addr,e)}function lp(i,e){const t=Wi(e,this.size,2);i.uniform2fv(this.addr,t)}function cp(i,e){const t=Wi(e,this.size,3);i.uniform3fv(this.addr,t)}function up(i,e){const t=Wi(e,this.size,4);i.uniform4fv(this.addr,t)}function dp(i,e){const t=Wi(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function hp(i,e){const t=Wi(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function fp(i,e){const t=Wi(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function pp(i,e){i.uniform1iv(this.addr,e)}function mp(i,e){i.uniform2iv(this.addr,e)}function gp(i,e){i.uniform3iv(this.addr,e)}function vp(i,e){i.uniform4iv(this.addr,e)}function xp(i,e){i.uniform1uiv(this.addr,e)}function _p(i,e){i.uniform2uiv(this.addr,e)}function Mp(i,e){i.uniform3uiv(this.addr,e)}function Sp(i,e){i.uniform4uiv(this.addr,e)}function bp(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=La:a=Kl;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function yp(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Jl,r[a])}function Ep(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Ql,r[a])}function Tp(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||jl,r[a])}function Ap(i){switch(i){case 5126:return op;case 35664:return lp;case 35665:return cp;case 35666:return up;case 35674:return dp;case 35675:return hp;case 35676:return fp;case 5124:case 35670:return pp;case 35667:case 35671:return mp;case 35668:case 35672:return gp;case 35669:case 35673:return vp;case 5125:return xp;case 36294:return _p;case 36295:return Mp;case 36296:return Sp;case 35678:case 36198:case 36298:case 36306:case 35682:return bp;case 35679:case 36299:case 36307:return yp;case 35680:case 36300:case 36308:case 36293:return Ep;case 36289:case 36303:case 36311:case 36292:return Tp}}class wp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ap(t.type)}}class Rp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ap(t.type)}}class Cp{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const Br=/(\w+)(\])?(\[|\.)?/g;function Ko(i,e){i.seq.push(e),i.map[e.id]=e}function Pp(i,e,t){const n=i.name,s=n.length;for(Br.lastIndex=0;;){const r=Br.exec(n),a=Br.lastIndex;let o=r[1];const c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Ko(t,l===void 0?new wp(o,i,e):new Rp(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new Cp(o),Ko(t,h)),t=h}}}class Hs{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Pp(o,c,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function jo(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Lp=37297;let Dp=0;function Up(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Jo=new ft;function Ip(i){Mt._getMatrix(Jo,Mt.workingColorSpace,i);const e=`mat3( ${Jo.elements.map(t=>t.toFixed(4))} )`;switch(Mt.getTransfer(i)){case Ws:return[e,"LinearTransferOETF"];case yt:return[e,"sRGBTransferOETF"];default:return ut("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Qo(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Up(i.getShaderSource(e),o)}else return r}function Fp(i,e){const t=Ip(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}const Np={[xl]:"Linear",[_l]:"Reinhard",[Ml]:"Cineon",[js]:"ACESFilmic",[bl]:"AgX",[yl]:"Neutral",[Sl]:"Custom"};function Bp(i,e){const t=Np[e];return t===void 0?(ut("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ns=new Y;function Op(){Mt.getLuminanceCoefficients(Ns);const i=Ns.x.toFixed(4),e=Ns.y.toFixed(4),t=Ns.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zp(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ns).join(`
`)}function kp(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Gp(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ns(i){return i!==""}function el(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function tl(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Vp=/^[ \t]*#include +<([\w\d./]+)>/gm;function Da(i){return i.replace(Vp,Wp)}const Hp=new Map;function Wp(i,e){let t=pt[e];if(t===void 0){const n=Hp.get(e);if(n!==void 0)t=pt[n],ut('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Da(t)}const Xp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function nl(i){return i.replace(Xp,qp)}function qp(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function il(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const Yp={[Os]:"SHADOWMAP_TYPE_PCF",[ts]:"SHADOWMAP_TYPE_VSM"};function Zp(i){return Yp[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const $p={[ui]:"ENVMAP_TYPE_CUBE",[Ui]:"ENVMAP_TYPE_CUBE",[Js]:"ENVMAP_TYPE_CUBE_UV"};function Kp(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":$p[i.envMapMode]||"ENVMAP_TYPE_CUBE"}const jp={[Ui]:"ENVMAP_MODE_REFRACTION"};function Jp(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":jp[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Qp={[vl]:"ENVMAP_BLENDING_MULTIPLY",[Gc]:"ENVMAP_BLENDING_MIX",[Vc]:"ENVMAP_BLENDING_ADD"};function em(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Qp[i.combine]||"ENVMAP_BLENDING_NONE"}function tm(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function nm(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const c=Zp(t),l=Kp(t),u=Jp(t),h=em(t),d=tm(t),g=zp(t),v=kp(r),b=s.createProgram();let p,f,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ns).join(`
`),p.length>0&&(p+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ns).join(`
`),f.length>0&&(f+=`
`)):(p=[il(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ns).join(`
`),f=[il(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==En?"#define TONE_MAPPING":"",t.toneMapping!==En?pt.tonemapping_pars_fragment:"",t.toneMapping!==En?Bp("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",pt.colorspace_pars_fragment,Fp("linearToOutputTexel",t.outputColorSpace),Op(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ns).join(`
`)),a=Da(a),a=el(a,t),a=tl(a,t),o=Da(o),o=el(o,t),o=tl(o,t),a=nl(a),o=nl(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,p=[g,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,f=["#define varying in",t.glslVersion===fo?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===fo?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const w=y+p+a,m=y+f+o,R=jo(s,s.VERTEX_SHADER,w),M=jo(s,s.FRAGMENT_SHADER,m);s.attachShader(b,R),s.attachShader(b,M),t.index0AttributeName!==void 0?s.bindAttribLocation(b,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function P(C){if(i.debug.checkShaderErrors){const N=s.getProgramInfoLog(b)||"",E=s.getShaderInfoLog(R)||"",G=s.getShaderInfoLog(M)||"",I=N.trim(),z=E.trim(),B=G.trim();let ee=!0,j=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(ee=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,b,R,M);else{const me=Qo(s,R,"vertex"),be=Qo(s,M,"fragment");_t("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+I+`
`+me+`
`+be)}else I!==""?ut("WebGLProgram: Program Info Log:",I):(z===""||B==="")&&(j=!1);j&&(C.diagnostics={runnable:ee,programLog:I,vertexShader:{log:z,prefix:p},fragmentShader:{log:B,prefix:f}})}s.deleteShader(R),s.deleteShader(M),x=new Hs(s,b),T=Gp(s,b)}let x;this.getUniforms=function(){return x===void 0&&P(this),x};let T;this.getAttributes=function(){return T===void 0&&P(this),T};let W=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return W===!1&&(W=s.getProgramParameter(b,Lp)),W},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Dp++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=R,this.fragmentShader=M,this}let im=0;class sm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new rm(e),t.set(e,n)),n}}class rm{constructor(e){this.id=im++,this.code=e,this.usedTimes=0}}function am(i,e,t,n,s,r){const a=new qa,o=new sm,c=new Set,l=[],u=new Map,h=n.logarithmicDepthBuffer;let d=n.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(x){return c.add(x),x===0?"uv":`uv${x}`}function b(x,T,W,C,N){const E=C.fog,G=N.geometry,I=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?C.environment:null,z=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,B=e.get(x.envMap||I,z),ee=B&&B.mapping===Js?B.image.height:null,j=g[x.type];x.precision!==null&&(d=n.getMaxPrecision(x.precision),d!==x.precision&&ut("WebGLProgram.getParameters:",x.precision,"not supported, using",d,"instead."));const me=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,be=me!==void 0?me.length:0;let de=0;G.morphAttributes.position!==void 0&&(de=1),G.morphAttributes.normal!==void 0&&(de=2),G.morphAttributes.color!==void 0&&(de=3);let ge,$e,De,q;if(j){const Ge=Mn[j];ge=Ge.vertexShader,$e=Ge.fragmentShader}else ge=x.vertexShader,$e=x.fragmentShader,o.update(x),De=o.getVertexShaderID(x),q=o.getFragmentShaderID(x);const K=i.getRenderTarget(),te=i.state.buffers.depth.getReversed(),_e=N.isInstancedMesh===!0,se=N.isBatchedMesh===!0,Se=!!x.map,st=!!x.matcap,Xe=!!B,Je=!!x.aoMap,Ve=!!x.lightMap,Ae=!!x.bumpMap,rt=!!x.normalMap,L=!!x.displacementMap,Ke=!!x.emissiveMap,He=!!x.metalnessMap,tt=!!x.roughnessMap,Me=x.anisotropy>0,A=x.clearcoat>0,_=x.dispersion>0,F=x.iridescence>0,Z=x.sheen>0,re=x.transmission>0,$=Me&&!!x.anisotropyMap,Pe=A&&!!x.clearcoatMap,pe=A&&!!x.clearcoatNormalMap,we=A&&!!x.clearcoatRoughnessMap,Ee=F&&!!x.iridescenceMap,ue=F&&!!x.iridescenceThicknessMap,fe=Z&&!!x.sheenColorMap,Le=Z&&!!x.sheenRoughnessMap,Re=!!x.specularMap,xe=!!x.specularColorMap,ce=!!x.specularIntensityMap,D=re&&!!x.transmissionMap,ne=re&&!!x.thicknessMap,le=!!x.gradientMap,ve=!!x.alphaMap,ae=x.alphaTest>0,X=!!x.alphaHash,Te=!!x.extensions;let ke=En;x.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(ke=i.toneMapping);const Ze={shaderID:j,shaderType:x.type,shaderName:x.name,vertexShader:ge,fragmentShader:$e,defines:x.defines,customVertexShaderID:De,customFragmentShaderID:q,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:d,batching:se,batchingColor:se&&N._colorsTexture!==null,instancing:_e,instancingColor:_e&&N.instanceColor!==null,instancingMorph:_e&&N.morphTexture!==null,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Fi,alphaToCoverage:!!x.alphaToCoverage,map:Se,matcap:st,envMap:Xe,envMapMode:Xe&&B.mapping,envMapCubeUVHeight:ee,aoMap:Je,lightMap:Ve,bumpMap:Ae,normalMap:rt,displacementMap:L,emissiveMap:Ke,normalMapObjectSpace:rt&&x.normalMapType===Xc,normalMapTangentSpace:rt&&x.normalMapType===Dl,metalnessMap:He,roughnessMap:tt,anisotropy:Me,anisotropyMap:$,clearcoat:A,clearcoatMap:Pe,clearcoatNormalMap:pe,clearcoatRoughnessMap:we,dispersion:_,iridescence:F,iridescenceMap:Ee,iridescenceThicknessMap:ue,sheen:Z,sheenColorMap:fe,sheenRoughnessMap:Le,specularMap:Re,specularColorMap:xe,specularIntensityMap:ce,transmission:re,transmissionMap:D,thicknessMap:ne,gradientMap:le,opaque:x.transparent===!1&&x.blending===Pi&&x.alphaToCoverage===!1,alphaMap:ve,alphaTest:ae,alphaHash:X,combine:x.combine,mapUv:Se&&v(x.map.channel),aoMapUv:Je&&v(x.aoMap.channel),lightMapUv:Ve&&v(x.lightMap.channel),bumpMapUv:Ae&&v(x.bumpMap.channel),normalMapUv:rt&&v(x.normalMap.channel),displacementMapUv:L&&v(x.displacementMap.channel),emissiveMapUv:Ke&&v(x.emissiveMap.channel),metalnessMapUv:He&&v(x.metalnessMap.channel),roughnessMapUv:tt&&v(x.roughnessMap.channel),anisotropyMapUv:$&&v(x.anisotropyMap.channel),clearcoatMapUv:Pe&&v(x.clearcoatMap.channel),clearcoatNormalMapUv:pe&&v(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&v(x.clearcoatRoughnessMap.channel),iridescenceMapUv:Ee&&v(x.iridescenceMap.channel),iridescenceThicknessMapUv:ue&&v(x.iridescenceThicknessMap.channel),sheenColorMapUv:fe&&v(x.sheenColorMap.channel),sheenRoughnessMapUv:Le&&v(x.sheenRoughnessMap.channel),specularMapUv:Re&&v(x.specularMap.channel),specularColorMapUv:xe&&v(x.specularColorMap.channel),specularIntensityMapUv:ce&&v(x.specularIntensityMap.channel),transmissionMapUv:D&&v(x.transmissionMap.channel),thicknessMapUv:ne&&v(x.thicknessMap.channel),alphaMapUv:ve&&v(x.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(rt||Me),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!G.attributes.uv&&(Se||ve),fog:!!E,useFog:x.fog===!0,fogExp2:!!E&&E.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||G.attributes.normal===void 0&&rt===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:te,skinning:N.isSkinnedMesh===!0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:be,morphTextureStride:de,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&W.length>0,shadowMapType:i.shadowMap.type,toneMapping:ke,decodeVideoTexture:Se&&x.map.isVideoTexture===!0&&Mt.getTransfer(x.map.colorSpace)===yt,decodeVideoTextureEmissive:Ke&&x.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(x.emissiveMap.colorSpace)===yt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Sn,flipSided:x.side===jt,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Te&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Te&&x.extensions.multiDraw===!0||se)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Ze.vertexUv1s=c.has(1),Ze.vertexUv2s=c.has(2),Ze.vertexUv3s=c.has(3),c.clear(),Ze}function p(x){const T=[];if(x.shaderID?T.push(x.shaderID):(T.push(x.customVertexShaderID),T.push(x.customFragmentShaderID)),x.defines!==void 0)for(const W in x.defines)T.push(W),T.push(x.defines[W]);return x.isRawShaderMaterial===!1&&(f(T,x),y(T,x),T.push(i.outputColorSpace)),T.push(x.customProgramCacheKey),T.join()}function f(x,T){x.push(T.precision),x.push(T.outputColorSpace),x.push(T.envMapMode),x.push(T.envMapCubeUVHeight),x.push(T.mapUv),x.push(T.alphaMapUv),x.push(T.lightMapUv),x.push(T.aoMapUv),x.push(T.bumpMapUv),x.push(T.normalMapUv),x.push(T.displacementMapUv),x.push(T.emissiveMapUv),x.push(T.metalnessMapUv),x.push(T.roughnessMapUv),x.push(T.anisotropyMapUv),x.push(T.clearcoatMapUv),x.push(T.clearcoatNormalMapUv),x.push(T.clearcoatRoughnessMapUv),x.push(T.iridescenceMapUv),x.push(T.iridescenceThicknessMapUv),x.push(T.sheenColorMapUv),x.push(T.sheenRoughnessMapUv),x.push(T.specularMapUv),x.push(T.specularColorMapUv),x.push(T.specularIntensityMapUv),x.push(T.transmissionMapUv),x.push(T.thicknessMapUv),x.push(T.combine),x.push(T.fogExp2),x.push(T.sizeAttenuation),x.push(T.morphTargetsCount),x.push(T.morphAttributeCount),x.push(T.numDirLights),x.push(T.numPointLights),x.push(T.numSpotLights),x.push(T.numSpotLightMaps),x.push(T.numHemiLights),x.push(T.numRectAreaLights),x.push(T.numDirLightShadows),x.push(T.numPointLightShadows),x.push(T.numSpotLightShadows),x.push(T.numSpotLightShadowsWithMaps),x.push(T.numLightProbes),x.push(T.shadowMapType),x.push(T.toneMapping),x.push(T.numClippingPlanes),x.push(T.numClipIntersection),x.push(T.depthPacking)}function y(x,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),x.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),x.push(a.mask)}function w(x){const T=g[x.type];let W;if(T){const C=Mn[T];W=Ru.clone(C.uniforms)}else W=x.uniforms;return W}function m(x,T){let W=u.get(T);return W!==void 0?++W.usedTimes:(W=new nm(i,T,x,s),l.push(W),u.set(T,W)),W}function R(x){if(--x.usedTimes===0){const T=l.indexOf(x);l[T]=l[l.length-1],l.pop(),u.delete(x.cacheKey),x.destroy()}}function M(x){o.remove(x)}function P(){o.dispose()}return{getParameters:b,getProgramCacheKey:p,getUniforms:w,acquireProgram:m,releaseProgram:R,releaseShaderCache:M,programs:l,dispose:P}}function om(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function lm(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function sl(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function rl(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(d){let g=0;return d.isInstancedMesh&&(g+=2),d.isSkinnedMesh&&(g+=1),g}function o(d,g,v,b,p,f){let y=i[e];return y===void 0?(y={id:d.id,object:d,geometry:g,material:v,materialVariant:a(d),groupOrder:b,renderOrder:d.renderOrder,z:p,group:f},i[e]=y):(y.id=d.id,y.object=d,y.geometry=g,y.material=v,y.materialVariant=a(d),y.groupOrder=b,y.renderOrder=d.renderOrder,y.z=p,y.group=f),e++,y}function c(d,g,v,b,p,f){const y=o(d,g,v,b,p,f);v.transmission>0?n.push(y):v.transparent===!0?s.push(y):t.push(y)}function l(d,g,v,b,p,f){const y=o(d,g,v,b,p,f);v.transmission>0?n.unshift(y):v.transparent===!0?s.unshift(y):t.unshift(y)}function u(d,g){t.length>1&&t.sort(d||lm),n.length>1&&n.sort(g||sl),s.length>1&&s.sort(g||sl)}function h(){for(let d=e,g=i.length;d<g;d++){const v=i[d];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:h,sort:u}}function cm(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new rl,i.set(n,[a])):s>=r.length?(a=new rl,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function um(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new Y,color:new mt};break;case"SpotLight":t={position:new Y,direction:new Y,color:new mt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Y,color:new mt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Y,skyColor:new mt,groundColor:new mt};break;case"RectAreaLight":t={color:new mt,position:new Y,halfWidth:new Y,halfHeight:new Y};break}return i[e.id]=t,t}}}function dm(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let hm=0;function fm(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function pm(i){const e=new um,t=dm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new Y);const s=new Y,r=new Pt,a=new Pt;function o(l){let u=0,h=0,d=0;for(let T=0;T<9;T++)n.probe[T].set(0,0,0);let g=0,v=0,b=0,p=0,f=0,y=0,w=0,m=0,R=0,M=0,P=0;l.sort(fm);for(let T=0,W=l.length;T<W;T++){const C=l[T],N=C.color,E=C.intensity,G=C.distance;let I=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Ii?I=C.shadow.map.texture:I=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)u+=N.r*E,h+=N.g*E,d+=N.b*E;else if(C.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(C.sh.coefficients[z],E);P++}else if(C.isDirectionalLight){const z=e.get(C);if(z.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const B=C.shadow,ee=t.get(C);ee.shadowIntensity=B.intensity,ee.shadowBias=B.bias,ee.shadowNormalBias=B.normalBias,ee.shadowRadius=B.radius,ee.shadowMapSize=B.mapSize,n.directionalShadow[g]=ee,n.directionalShadowMap[g]=I,n.directionalShadowMatrix[g]=C.shadow.matrix,y++}n.directional[g]=z,g++}else if(C.isSpotLight){const z=e.get(C);z.position.setFromMatrixPosition(C.matrixWorld),z.color.copy(N).multiplyScalar(E),z.distance=G,z.coneCos=Math.cos(C.angle),z.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),z.decay=C.decay,n.spot[b]=z;const B=C.shadow;if(C.map&&(n.spotLightMap[R]=C.map,R++,B.updateMatrices(C),C.castShadow&&M++),n.spotLightMatrix[b]=B.matrix,C.castShadow){const ee=t.get(C);ee.shadowIntensity=B.intensity,ee.shadowBias=B.bias,ee.shadowNormalBias=B.normalBias,ee.shadowRadius=B.radius,ee.shadowMapSize=B.mapSize,n.spotShadow[b]=ee,n.spotShadowMap[b]=I,m++}b++}else if(C.isRectAreaLight){const z=e.get(C);z.color.copy(N).multiplyScalar(E),z.halfWidth.set(C.width*.5,0,0),z.halfHeight.set(0,C.height*.5,0),n.rectArea[p]=z,p++}else if(C.isPointLight){const z=e.get(C);if(z.color.copy(C.color).multiplyScalar(C.intensity),z.distance=C.distance,z.decay=C.decay,C.castShadow){const B=C.shadow,ee=t.get(C);ee.shadowIntensity=B.intensity,ee.shadowBias=B.bias,ee.shadowNormalBias=B.normalBias,ee.shadowRadius=B.radius,ee.shadowMapSize=B.mapSize,ee.shadowCameraNear=B.camera.near,ee.shadowCameraFar=B.camera.far,n.pointShadow[v]=ee,n.pointShadowMap[v]=I,n.pointShadowMatrix[v]=C.shadow.matrix,w++}n.point[v]=z,v++}else if(C.isHemisphereLight){const z=e.get(C);z.skyColor.copy(C.color).multiplyScalar(E),z.groundColor.copy(C.groundColor).multiplyScalar(E),n.hemi[f]=z,f++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Be.LTC_FLOAT_1,n.rectAreaLTC2=Be.LTC_FLOAT_2):(n.rectAreaLTC1=Be.LTC_HALF_1,n.rectAreaLTC2=Be.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;const x=n.hash;(x.directionalLength!==g||x.pointLength!==v||x.spotLength!==b||x.rectAreaLength!==p||x.hemiLength!==f||x.numDirectionalShadows!==y||x.numPointShadows!==w||x.numSpotShadows!==m||x.numSpotMaps!==R||x.numLightProbes!==P)&&(n.directional.length=g,n.spot.length=b,n.rectArea.length=p,n.point.length=v,n.hemi.length=f,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=w,n.pointShadowMap.length=w,n.spotShadow.length=m,n.spotShadowMap.length=m,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=w,n.spotLightMatrix.length=m+R-M,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=P,x.directionalLength=g,x.pointLength=v,x.spotLength=b,x.rectAreaLength=p,x.hemiLength=f,x.numDirectionalShadows=y,x.numPointShadows=w,x.numSpotShadows=m,x.numSpotMaps=R,x.numLightProbes=P,n.version=hm++)}function c(l,u){let h=0,d=0,g=0,v=0,b=0;const p=u.matrixWorldInverse;for(let f=0,y=l.length;f<y;f++){const w=l[f];if(w.isDirectionalLight){const m=n.directional[h];m.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),m.direction.sub(s),m.direction.transformDirection(p),h++}else if(w.isSpotLight){const m=n.spot[g];m.position.setFromMatrixPosition(w.matrixWorld),m.position.applyMatrix4(p),m.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),m.direction.sub(s),m.direction.transformDirection(p),g++}else if(w.isRectAreaLight){const m=n.rectArea[v];m.position.setFromMatrixPosition(w.matrixWorld),m.position.applyMatrix4(p),a.identity(),r.copy(w.matrixWorld),r.premultiply(p),a.extractRotation(r),m.halfWidth.set(w.width*.5,0,0),m.halfHeight.set(0,w.height*.5,0),m.halfWidth.applyMatrix4(a),m.halfHeight.applyMatrix4(a),v++}else if(w.isPointLight){const m=n.point[d];m.position.setFromMatrixPosition(w.matrixWorld),m.position.applyMatrix4(p),d++}else if(w.isHemisphereLight){const m=n.hemi[b];m.direction.setFromMatrixPosition(w.matrixWorld),m.direction.transformDirection(p),b++}}}return{setup:o,setupView:c,state:n}}function al(i){const e=new pm(i),t=[],n=[];function s(u){l.camera=u,t.length=0,n.length=0}function r(u){t.push(u)}function a(u){n.push(u)}function o(){e.setup(t)}function c(u){e.setupView(t,u)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function mm(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new al(i),e.set(s,[o])):r>=a.length?(o=new al(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const gm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,xm=[new Y(1,0,0),new Y(-1,0,0),new Y(0,1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1)],_m=[new Y(0,-1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,-1,0),new Y(0,-1,0)],ol=new Pt,Qi=new Y,Or=new Y;function Mm(i,e,t){let n=new $a;const s=new xt,r=new xt,a=new Rt,o=new Uu,c=new Iu,l={},u=t.maxTextureSize,h={[An]:jt,[jt]:An,[Sn]:Sn},d=new mn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xt},radius:{value:4}},vertexShader:gm,fragmentShader:vm}),g=d.clone();g.defines.HORIZONTAL_PASS=1;const v=new $t;v.setAttribute("position",new kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const b=new Zt(v,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Os;let f=this.type;this.render=function(M,P,x){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||M.length===0)return;this.type===gl&&(ut("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=Os);const T=i.getRenderTarget(),W=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),N=i.state;N.setBlending(On),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const E=f!==this.type;E&&P.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(I=>I.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,I=M.length;G<I;G++){const z=M[G],B=z.shadow;if(B===void 0){ut("WebGLShadowMap:",z,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const ee=B.getFrameExtents();s.multiply(ee),r.copy(B.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/ee.x),s.x=r.x*ee.x,B.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/ee.y),s.y=r.y*ee.y,B.mapSize.y=r.y));const j=i.state.buffers.depth.getReversed();if(B.camera._reversedDepth=j,B.map===null||E===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===ts){if(z.isPointLight){ut("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Tn(s.x,s.y,{format:Ii,type:kn,minFilter:Xt,magFilter:Xt,generateMipmaps:!1}),B.map.texture.name=z.name+".shadowMap",B.map.depthTexture=new as(s.x,s.y,bn),B.map.depthTexture.name=z.name+".shadowMapDepth",B.map.depthTexture.format=Gn,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Gt,B.map.depthTexture.magFilter=Gt}else z.isPointLight?(B.map=new $l(s.x),B.map.depthTexture=new Au(s.x,wn)):(B.map=new Tn(s.x,s.y),B.map.depthTexture=new as(s.x,s.y,wn)),B.map.depthTexture.name=z.name+".shadowMap",B.map.depthTexture.format=Gn,this.type===Os?(B.map.depthTexture.compareFunction=j?Wa:Ha,B.map.depthTexture.minFilter=Xt,B.map.depthTexture.magFilter=Xt):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Gt,B.map.depthTexture.magFilter=Gt);B.camera.updateProjectionMatrix()}const me=B.map.isWebGLCubeRenderTarget?6:1;for(let be=0;be<me;be++){if(B.map.isWebGLCubeRenderTarget)i.setRenderTarget(B.map,be),i.clear();else{be===0&&(i.setRenderTarget(B.map),i.clear());const de=B.getViewport(be);a.set(r.x*de.x,r.y*de.y,r.x*de.z,r.y*de.w),N.viewport(a)}if(z.isPointLight){const de=B.camera,ge=B.matrix,$e=z.distance||de.far;$e!==de.far&&(de.far=$e,de.updateProjectionMatrix()),Qi.setFromMatrixPosition(z.matrixWorld),de.position.copy(Qi),Or.copy(de.position),Or.add(xm[be]),de.up.copy(_m[be]),de.lookAt(Or),de.updateMatrixWorld(),ge.makeTranslation(-Qi.x,-Qi.y,-Qi.z),ol.multiplyMatrices(de.projectionMatrix,de.matrixWorldInverse),B._frustum.setFromProjectionMatrix(ol,de.coordinateSystem,de.reversedDepth)}else B.updateMatrices(z);n=B.getFrustum(),m(P,x,B.camera,z,this.type)}B.isPointLightShadow!==!0&&this.type===ts&&y(B,x),B.needsUpdate=!1}f=this.type,p.needsUpdate=!1,i.setRenderTarget(T,W,C)};function y(M,P){const x=e.update(b);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,g.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,g.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new Tn(s.x,s.y,{format:Ii,type:kn})),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value=M.mapSize,d.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(P,null,x,d,b,null),g.uniforms.shadow_pass.value=M.mapPass.texture,g.uniforms.resolution.value=M.mapSize,g.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(P,null,x,g,b,null)}function w(M,P,x,T){let W=null;const C=x.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)W=C;else if(W=x.isPointLight===!0?c:o,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0||P.alphaToCoverage===!0){const N=W.uuid,E=P.uuid;let G=l[N];G===void 0&&(G={},l[N]=G);let I=G[E];I===void 0&&(I=W.clone(),G[E]=I,P.addEventListener("dispose",R)),W=I}if(W.visible=P.visible,W.wireframe=P.wireframe,T===ts?W.side=P.shadowSide!==null?P.shadowSide:P.side:W.side=P.shadowSide!==null?P.shadowSide:h[P.side],W.alphaMap=P.alphaMap,W.alphaTest=P.alphaToCoverage===!0?.5:P.alphaTest,W.map=P.map,W.clipShadows=P.clipShadows,W.clippingPlanes=P.clippingPlanes,W.clipIntersection=P.clipIntersection,W.displacementMap=P.displacementMap,W.displacementScale=P.displacementScale,W.displacementBias=P.displacementBias,W.wireframeLinewidth=P.wireframeLinewidth,W.linewidth=P.linewidth,x.isPointLight===!0&&W.isMeshDistanceMaterial===!0){const N=i.properties.get(W);N.light=x}return W}function m(M,P,x,T,W){if(M.visible===!1)return;if(M.layers.test(P.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&W===ts)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,M.matrixWorld);const E=e.update(M),G=M.material;if(Array.isArray(G)){const I=E.groups;for(let z=0,B=I.length;z<B;z++){const ee=I[z],j=G[ee.materialIndex];if(j&&j.visible){const me=w(M,j,T,W);M.onBeforeShadow(i,M,P,x,E,me,ee),i.renderBufferDirect(x,null,E,me,M,ee),M.onAfterShadow(i,M,P,x,E,me,ee)}}}else if(G.visible){const I=w(M,G,T,W);M.onBeforeShadow(i,M,P,x,E,I,null),i.renderBufferDirect(x,null,E,I,M,null),M.onAfterShadow(i,M,P,x,E,I,null)}}const N=M.children;for(let E=0,G=N.length;E<G;E++)m(N[E],P,x,T,W)}function R(M){M.target.removeEventListener("dispose",R);for(const x in l){const T=l[x],W=M.target.uuid;W in T&&(T[W].dispose(),delete T[W])}}}function Sm(i,e){function t(){let D=!1;const ne=new Rt;let le=null;const ve=new Rt(0,0,0,0);return{setMask:function(ae){le!==ae&&!D&&(i.colorMask(ae,ae,ae,ae),le=ae)},setLocked:function(ae){D=ae},setClear:function(ae,X,Te,ke,Ze){Ze===!0&&(ae*=ke,X*=ke,Te*=ke),ne.set(ae,X,Te,ke),ve.equals(ne)===!1&&(i.clearColor(ae,X,Te,ke),ve.copy(ne))},reset:function(){D=!1,le=null,ve.set(-1,0,0,0)}}}function n(){let D=!1,ne=!1,le=null,ve=null,ae=null;return{setReversed:function(X){if(ne!==X){const Te=e.get("EXT_clip_control");X?Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.ZERO_TO_ONE_EXT):Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.NEGATIVE_ONE_TO_ONE_EXT),ne=X;const ke=ae;ae=null,this.setClear(ke)}},getReversed:function(){return ne},setTest:function(X){X?K(i.DEPTH_TEST):te(i.DEPTH_TEST)},setMask:function(X){le!==X&&!D&&(i.depthMask(X),le=X)},setFunc:function(X){if(ne&&(X=tu[X]),ve!==X){switch(X){case Vr:i.depthFunc(i.NEVER);break;case Hr:i.depthFunc(i.ALWAYS);break;case Wr:i.depthFunc(i.LESS);break;case Di:i.depthFunc(i.LEQUAL);break;case Xr:i.depthFunc(i.EQUAL);break;case qr:i.depthFunc(i.GEQUAL);break;case Yr:i.depthFunc(i.GREATER);break;case Zr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ve=X}},setLocked:function(X){D=X},setClear:function(X){ae!==X&&(ae=X,ne&&(X=1-X),i.clearDepth(X))},reset:function(){D=!1,le=null,ve=null,ae=null,ne=!1}}}function s(){let D=!1,ne=null,le=null,ve=null,ae=null,X=null,Te=null,ke=null,Ze=null;return{setTest:function(Ge){D||(Ge?K(i.STENCIL_TEST):te(i.STENCIL_TEST))},setMask:function(Ge){ne!==Ge&&!D&&(i.stencilMask(Ge),ne=Ge)},setFunc:function(Ge,oe,Q){(le!==Ge||ve!==oe||ae!==Q)&&(i.stencilFunc(Ge,oe,Q),le=Ge,ve=oe,ae=Q)},setOp:function(Ge,oe,Q){(X!==Ge||Te!==oe||ke!==Q)&&(i.stencilOp(Ge,oe,Q),X=Ge,Te=oe,ke=Q)},setLocked:function(Ge){D=Ge},setClear:function(Ge){Ze!==Ge&&(i.clearStencil(Ge),Ze=Ge)},reset:function(){D=!1,ne=null,le=null,ve=null,ae=null,X=null,Te=null,ke=null,Ze=null}}}const r=new t,a=new n,o=new s,c=new WeakMap,l=new WeakMap;let u={},h={},d=new WeakMap,g=[],v=null,b=!1,p=null,f=null,y=null,w=null,m=null,R=null,M=null,P=new mt(0,0,0),x=0,T=!1,W=null,C=null,N=null,E=null,G=null;const I=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,B=0;const ee=i.getParameter(i.VERSION);ee.indexOf("WebGL")!==-1?(B=parseFloat(/^WebGL (\d)/.exec(ee)[1]),z=B>=1):ee.indexOf("OpenGL ES")!==-1&&(B=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),z=B>=2);let j=null,me={};const be=i.getParameter(i.SCISSOR_BOX),de=i.getParameter(i.VIEWPORT),ge=new Rt().fromArray(be),$e=new Rt().fromArray(de);function De(D,ne,le,ve){const ae=new Uint8Array(4),X=i.createTexture();i.bindTexture(D,X),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Te=0;Te<le;Te++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(ne,0,i.RGBA,1,1,ve,0,i.RGBA,i.UNSIGNED_BYTE,ae):i.texImage2D(ne+Te,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ae);return X}const q={};q[i.TEXTURE_2D]=De(i.TEXTURE_2D,i.TEXTURE_2D,1),q[i.TEXTURE_CUBE_MAP]=De(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[i.TEXTURE_2D_ARRAY]=De(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),q[i.TEXTURE_3D]=De(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),K(i.DEPTH_TEST),a.setFunc(Di),Ae(!1),rt(ao),K(i.CULL_FACE),Je(On);function K(D){u[D]!==!0&&(i.enable(D),u[D]=!0)}function te(D){u[D]!==!1&&(i.disable(D),u[D]=!1)}function _e(D,ne){return h[D]!==ne?(i.bindFramebuffer(D,ne),h[D]=ne,D===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ne),D===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ne),!0):!1}function se(D,ne){let le=g,ve=!1;if(D){le=d.get(ne),le===void 0&&(le=[],d.set(ne,le));const ae=D.textures;if(le.length!==ae.length||le[0]!==i.COLOR_ATTACHMENT0){for(let X=0,Te=ae.length;X<Te;X++)le[X]=i.COLOR_ATTACHMENT0+X;le.length=ae.length,ve=!0}}else le[0]!==i.BACK&&(le[0]=i.BACK,ve=!0);ve&&i.drawBuffers(le)}function Se(D){return v!==D?(i.useProgram(D),v=D,!0):!1}const st={[ai]:i.FUNC_ADD,[Ec]:i.FUNC_SUBTRACT,[Tc]:i.FUNC_REVERSE_SUBTRACT};st[Ac]=i.MIN,st[wc]=i.MAX;const Xe={[Rc]:i.ZERO,[Cc]:i.ONE,[Pc]:i.SRC_COLOR,[kr]:i.SRC_ALPHA,[Nc]:i.SRC_ALPHA_SATURATE,[Ic]:i.DST_COLOR,[Dc]:i.DST_ALPHA,[Lc]:i.ONE_MINUS_SRC_COLOR,[Gr]:i.ONE_MINUS_SRC_ALPHA,[Fc]:i.ONE_MINUS_DST_COLOR,[Uc]:i.ONE_MINUS_DST_ALPHA,[Bc]:i.CONSTANT_COLOR,[Oc]:i.ONE_MINUS_CONSTANT_COLOR,[zc]:i.CONSTANT_ALPHA,[kc]:i.ONE_MINUS_CONSTANT_ALPHA};function Je(D,ne,le,ve,ae,X,Te,ke,Ze,Ge){if(D===On){b===!0&&(te(i.BLEND),b=!1);return}if(b===!1&&(K(i.BLEND),b=!0),D!==yc){if(D!==p||Ge!==T){if((f!==ai||m!==ai)&&(i.blendEquation(i.FUNC_ADD),f=ai,m=ai),Ge)switch(D){case Pi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case oo:i.blendFunc(i.ONE,i.ONE);break;case lo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case co:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:_t("WebGLState: Invalid blending: ",D);break}else switch(D){case Pi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case oo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case lo:_t("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case co:_t("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:_t("WebGLState: Invalid blending: ",D);break}y=null,w=null,R=null,M=null,P.set(0,0,0),x=0,p=D,T=Ge}return}ae=ae||ne,X=X||le,Te=Te||ve,(ne!==f||ae!==m)&&(i.blendEquationSeparate(st[ne],st[ae]),f=ne,m=ae),(le!==y||ve!==w||X!==R||Te!==M)&&(i.blendFuncSeparate(Xe[le],Xe[ve],Xe[X],Xe[Te]),y=le,w=ve,R=X,M=Te),(ke.equals(P)===!1||Ze!==x)&&(i.blendColor(ke.r,ke.g,ke.b,Ze),P.copy(ke),x=Ze),p=D,T=!1}function Ve(D,ne){D.side===Sn?te(i.CULL_FACE):K(i.CULL_FACE);let le=D.side===jt;ne&&(le=!le),Ae(le),D.blending===Pi&&D.transparent===!1?Je(On):Je(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);const ve=D.stencilWrite;o.setTest(ve),ve&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Ke(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):te(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ae(D){W!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),W=D)}function rt(D){D!==Sc?(K(i.CULL_FACE),D!==C&&(D===ao?i.cullFace(i.BACK):D===bc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):te(i.CULL_FACE),C=D}function L(D){D!==N&&(z&&i.lineWidth(D),N=D)}function Ke(D,ne,le){D?(K(i.POLYGON_OFFSET_FILL),(E!==ne||G!==le)&&(E=ne,G=le,a.getReversed()&&(ne=-ne),i.polygonOffset(ne,le))):te(i.POLYGON_OFFSET_FILL)}function He(D){D?K(i.SCISSOR_TEST):te(i.SCISSOR_TEST)}function tt(D){D===void 0&&(D=i.TEXTURE0+I-1),j!==D&&(i.activeTexture(D),j=D)}function Me(D,ne,le){le===void 0&&(j===null?le=i.TEXTURE0+I-1:le=j);let ve=me[le];ve===void 0&&(ve={type:void 0,texture:void 0},me[le]=ve),(ve.type!==D||ve.texture!==ne)&&(j!==le&&(i.activeTexture(le),j=le),i.bindTexture(D,ne||q[D]),ve.type=D,ve.texture=ne)}function A(){const D=me[j];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function _(){try{i.compressedTexImage2D(...arguments)}catch(D){_t("WebGLState:",D)}}function F(){try{i.compressedTexImage3D(...arguments)}catch(D){_t("WebGLState:",D)}}function Z(){try{i.texSubImage2D(...arguments)}catch(D){_t("WebGLState:",D)}}function re(){try{i.texSubImage3D(...arguments)}catch(D){_t("WebGLState:",D)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(D){_t("WebGLState:",D)}}function Pe(){try{i.compressedTexSubImage3D(...arguments)}catch(D){_t("WebGLState:",D)}}function pe(){try{i.texStorage2D(...arguments)}catch(D){_t("WebGLState:",D)}}function we(){try{i.texStorage3D(...arguments)}catch(D){_t("WebGLState:",D)}}function Ee(){try{i.texImage2D(...arguments)}catch(D){_t("WebGLState:",D)}}function ue(){try{i.texImage3D(...arguments)}catch(D){_t("WebGLState:",D)}}function fe(D){ge.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),ge.copy(D))}function Le(D){$e.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),$e.copy(D))}function Re(D,ne){let le=l.get(ne);le===void 0&&(le=new WeakMap,l.set(ne,le));let ve=le.get(D);ve===void 0&&(ve=i.getUniformBlockIndex(ne,D.name),le.set(D,ve))}function xe(D,ne){const ve=l.get(ne).get(D);c.get(ne)!==ve&&(i.uniformBlockBinding(ne,ve,D.__bindingPointIndex),c.set(ne,ve))}function ce(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},j=null,me={},h={},d=new WeakMap,g=[],v=null,b=!1,p=null,f=null,y=null,w=null,m=null,R=null,M=null,P=new mt(0,0,0),x=0,T=!1,W=null,C=null,N=null,E=null,G=null,ge.set(0,0,i.canvas.width,i.canvas.height),$e.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:K,disable:te,bindFramebuffer:_e,drawBuffers:se,useProgram:Se,setBlending:Je,setMaterial:Ve,setFlipSided:Ae,setCullFace:rt,setLineWidth:L,setPolygonOffset:Ke,setScissorTest:He,activeTexture:tt,bindTexture:Me,unbindTexture:A,compressedTexImage2D:_,compressedTexImage3D:F,texImage2D:Ee,texImage3D:ue,updateUBOMapping:Re,uniformBlockBinding:xe,texStorage2D:pe,texStorage3D:we,texSubImage2D:Z,texSubImage3D:re,compressedTexSubImage2D:$,compressedTexSubImage3D:Pe,scissor:fe,viewport:Le,reset:ce}}function bm(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new xt,u=new WeakMap;let h;const d=new WeakMap;let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(A,_){return g?new OffscreenCanvas(A,_):Xs("canvas")}function b(A,_,F){let Z=1;const re=Me(A);if((re.width>F||re.height>F)&&(Z=F/Math.max(re.width,re.height)),Z<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const $=Math.floor(Z*re.width),Pe=Math.floor(Z*re.height);h===void 0&&(h=v($,Pe));const pe=_?v($,Pe):h;return pe.width=$,pe.height=Pe,pe.getContext("2d").drawImage(A,0,0,$,Pe),ut("WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+$+"x"+Pe+")."),pe}else return"data"in A&&ut("WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),A;return A}function p(A){return A.generateMipmaps}function f(A){i.generateMipmap(A)}function y(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(A,_,F,Z,re=!1){if(A!==null){if(i[A]!==void 0)return i[A];ut("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let $=_;if(_===i.RED&&(F===i.FLOAT&&($=i.R32F),F===i.HALF_FLOAT&&($=i.R16F),F===i.UNSIGNED_BYTE&&($=i.R8)),_===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&($=i.R8UI),F===i.UNSIGNED_SHORT&&($=i.R16UI),F===i.UNSIGNED_INT&&($=i.R32UI),F===i.BYTE&&($=i.R8I),F===i.SHORT&&($=i.R16I),F===i.INT&&($=i.R32I)),_===i.RG&&(F===i.FLOAT&&($=i.RG32F),F===i.HALF_FLOAT&&($=i.RG16F),F===i.UNSIGNED_BYTE&&($=i.RG8)),_===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&($=i.RG8UI),F===i.UNSIGNED_SHORT&&($=i.RG16UI),F===i.UNSIGNED_INT&&($=i.RG32UI),F===i.BYTE&&($=i.RG8I),F===i.SHORT&&($=i.RG16I),F===i.INT&&($=i.RG32I)),_===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&($=i.RGB8UI),F===i.UNSIGNED_SHORT&&($=i.RGB16UI),F===i.UNSIGNED_INT&&($=i.RGB32UI),F===i.BYTE&&($=i.RGB8I),F===i.SHORT&&($=i.RGB16I),F===i.INT&&($=i.RGB32I)),_===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&($=i.RGBA8UI),F===i.UNSIGNED_SHORT&&($=i.RGBA16UI),F===i.UNSIGNED_INT&&($=i.RGBA32UI),F===i.BYTE&&($=i.RGBA8I),F===i.SHORT&&($=i.RGBA16I),F===i.INT&&($=i.RGBA32I)),_===i.RGB&&(F===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),F===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),_===i.RGBA){const Pe=re?Ws:Mt.getTransfer(Z);F===i.FLOAT&&($=i.RGBA32F),F===i.HALF_FLOAT&&($=i.RGBA16F),F===i.UNSIGNED_BYTE&&($=Pe===yt?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function m(A,_){let F;return A?_===null||_===wn||_===ss?F=i.DEPTH24_STENCIL8:_===bn?F=i.DEPTH32F_STENCIL8:_===is&&(F=i.DEPTH24_STENCIL8,ut("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===wn||_===ss?F=i.DEPTH_COMPONENT24:_===bn?F=i.DEPTH_COMPONENT32F:_===is&&(F=i.DEPTH_COMPONENT16),F}function R(A,_){return p(A)===!0||A.isFramebufferTexture&&A.minFilter!==Gt&&A.minFilter!==Xt?Math.log2(Math.max(_.width,_.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?_.mipmaps.length:1}function M(A){const _=A.target;_.removeEventListener("dispose",M),x(_),_.isVideoTexture&&u.delete(_)}function P(A){const _=A.target;_.removeEventListener("dispose",P),W(_)}function x(A){const _=n.get(A);if(_.__webglInit===void 0)return;const F=A.source,Z=d.get(F);if(Z){const re=Z[_.__cacheKey];re.usedTimes--,re.usedTimes===0&&T(A),Object.keys(Z).length===0&&d.delete(F)}n.remove(A)}function T(A){const _=n.get(A);i.deleteTexture(_.__webglTexture);const F=A.source,Z=d.get(F);delete Z[_.__cacheKey],a.memory.textures--}function W(A){const _=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(_.__webglFramebuffer[Z]))for(let re=0;re<_.__webglFramebuffer[Z].length;re++)i.deleteFramebuffer(_.__webglFramebuffer[Z][re]);else i.deleteFramebuffer(_.__webglFramebuffer[Z]);_.__webglDepthbuffer&&i.deleteRenderbuffer(_.__webglDepthbuffer[Z])}else{if(Array.isArray(_.__webglFramebuffer))for(let Z=0;Z<_.__webglFramebuffer.length;Z++)i.deleteFramebuffer(_.__webglFramebuffer[Z]);else i.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&i.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&i.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let Z=0;Z<_.__webglColorRenderbuffer.length;Z++)_.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(_.__webglColorRenderbuffer[Z]);_.__webglDepthRenderbuffer&&i.deleteRenderbuffer(_.__webglDepthRenderbuffer)}const F=A.textures;for(let Z=0,re=F.length;Z<re;Z++){const $=n.get(F[Z]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(F[Z])}n.remove(A)}let C=0;function N(){C=0}function E(){const A=C;return A>=s.maxTextures&&ut("WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),C+=1,A}function G(A){const _=[];return _.push(A.wrapS),_.push(A.wrapT),_.push(A.wrapR||0),_.push(A.magFilter),_.push(A.minFilter),_.push(A.anisotropy),_.push(A.internalFormat),_.push(A.format),_.push(A.type),_.push(A.generateMipmaps),_.push(A.premultiplyAlpha),_.push(A.flipY),_.push(A.unpackAlignment),_.push(A.colorSpace),_.join()}function I(A,_){const F=n.get(A);if(A.isVideoTexture&&He(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&F.__version!==A.version){const Z=A.image;if(Z===null)ut("WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)ut("WebGLRenderer: Texture marked for update but image is incomplete");else{q(F,A,_);return}}else A.isExternalTexture&&(F.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+_)}function z(A,_){const F=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&F.__version!==A.version){q(F,A,_);return}else A.isExternalTexture&&(F.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+_)}function B(A,_){const F=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&F.__version!==A.version){q(F,A,_);return}t.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+_)}function ee(A,_){const F=n.get(A);if(A.isCubeDepthTexture!==!0&&A.version>0&&F.__version!==A.version){K(F,A,_);return}t.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+_)}const j={[$r]:i.REPEAT,[Bn]:i.CLAMP_TO_EDGE,[Kr]:i.MIRRORED_REPEAT},me={[Gt]:i.NEAREST,[Hc]:i.NEAREST_MIPMAP_NEAREST,[hs]:i.NEAREST_MIPMAP_LINEAR,[Xt]:i.LINEAR,[ar]:i.LINEAR_MIPMAP_NEAREST,[li]:i.LINEAR_MIPMAP_LINEAR},be={[qc]:i.NEVER,[jc]:i.ALWAYS,[Yc]:i.LESS,[Ha]:i.LEQUAL,[Zc]:i.EQUAL,[Wa]:i.GEQUAL,[$c]:i.GREATER,[Kc]:i.NOTEQUAL};function de(A,_){if(_.type===bn&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===Xt||_.magFilter===ar||_.magFilter===hs||_.magFilter===li||_.minFilter===Xt||_.minFilter===ar||_.minFilter===hs||_.minFilter===li)&&ut("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,j[_.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,j[_.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,j[_.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,me[_.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,me[_.minFilter]),_.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,be[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Gt||_.minFilter!==hs&&_.minFilter!==li||_.type===bn&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||n.get(_).__currentAnisotropy){const F=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,s.getMaxAnisotropy())),n.get(_).__currentAnisotropy=_.anisotropy}}}function ge(A,_){let F=!1;A.__webglInit===void 0&&(A.__webglInit=!0,_.addEventListener("dispose",M));const Z=_.source;let re=d.get(Z);re===void 0&&(re={},d.set(Z,re));const $=G(_);if($!==A.__cacheKey){re[$]===void 0&&(re[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,F=!0),re[$].usedTimes++;const Pe=re[A.__cacheKey];Pe!==void 0&&(re[A.__cacheKey].usedTimes--,Pe.usedTimes===0&&T(_)),A.__cacheKey=$,A.__webglTexture=re[$].texture}return F}function $e(A,_,F){return Math.floor(Math.floor(A/F)/_)}function De(A,_,F,Z){const $=A.updateRanges;if($.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,_.width,_.height,F,Z,_.data);else{$.sort((ue,fe)=>ue.start-fe.start);let Pe=0;for(let ue=1;ue<$.length;ue++){const fe=$[Pe],Le=$[ue],Re=fe.start+fe.count,xe=$e(Le.start,_.width,4),ce=$e(fe.start,_.width,4);Le.start<=Re+1&&xe===ce&&$e(Le.start+Le.count-1,_.width,4)===xe?fe.count=Math.max(fe.count,Le.start+Le.count-fe.start):(++Pe,$[Pe]=Le)}$.length=Pe+1;const pe=i.getParameter(i.UNPACK_ROW_LENGTH),we=i.getParameter(i.UNPACK_SKIP_PIXELS),Ee=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,_.width);for(let ue=0,fe=$.length;ue<fe;ue++){const Le=$[ue],Re=Math.floor(Le.start/4),xe=Math.ceil(Le.count/4),ce=Re%_.width,D=Math.floor(Re/_.width),ne=xe,le=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,ce),i.pixelStorei(i.UNPACK_SKIP_ROWS,D),t.texSubImage2D(i.TEXTURE_2D,0,ce,D,ne,le,F,Z,_.data)}A.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,pe),i.pixelStorei(i.UNPACK_SKIP_PIXELS,we),i.pixelStorei(i.UNPACK_SKIP_ROWS,Ee)}}function q(A,_,F){let Z=i.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),_.isData3DTexture&&(Z=i.TEXTURE_3D);const re=ge(A,_),$=_.source;t.bindTexture(Z,A.__webglTexture,i.TEXTURE0+F);const Pe=n.get($);if($.version!==Pe.__version||re===!0){t.activeTexture(i.TEXTURE0+F);const pe=Mt.getPrimaries(Mt.workingColorSpace),we=_.colorSpace===jn?null:Mt.getPrimaries(_.colorSpace),Ee=_.colorSpace===jn||pe===we?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,_.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,_.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee);let ue=b(_.image,!1,s.maxTextureSize);ue=tt(_,ue);const fe=r.convert(_.format,_.colorSpace),Le=r.convert(_.type);let Re=w(_.internalFormat,fe,Le,_.colorSpace,_.isVideoTexture);de(Z,_);let xe;const ce=_.mipmaps,D=_.isVideoTexture!==!0,ne=Pe.__version===void 0||re===!0,le=$.dataReady,ve=R(_,ue);if(_.isDepthTexture)Re=m(_.format===ci,_.type),ne&&(D?t.texStorage2D(i.TEXTURE_2D,1,Re,ue.width,ue.height):t.texImage2D(i.TEXTURE_2D,0,Re,ue.width,ue.height,0,fe,Le,null));else if(_.isDataTexture)if(ce.length>0){D&&ne&&t.texStorage2D(i.TEXTURE_2D,ve,Re,ce[0].width,ce[0].height);for(let ae=0,X=ce.length;ae<X;ae++)xe=ce[ae],D?le&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,xe.width,xe.height,fe,Le,xe.data):t.texImage2D(i.TEXTURE_2D,ae,Re,xe.width,xe.height,0,fe,Le,xe.data);_.generateMipmaps=!1}else D?(ne&&t.texStorage2D(i.TEXTURE_2D,ve,Re,ue.width,ue.height),le&&De(_,ue,fe,Le)):t.texImage2D(i.TEXTURE_2D,0,Re,ue.width,ue.height,0,fe,Le,ue.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){D&&ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ve,Re,ce[0].width,ce[0].height,ue.depth);for(let ae=0,X=ce.length;ae<X;ae++)if(xe=ce[ae],_.format!==pn)if(fe!==null)if(D){if(le)if(_.layerUpdates.size>0){const Te=Oo(xe.width,xe.height,_.format,_.type);for(const ke of _.layerUpdates){const Ze=xe.data.subarray(ke*Te/xe.data.BYTES_PER_ELEMENT,(ke+1)*Te/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,ke,xe.width,xe.height,1,fe,Ze)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,xe.width,xe.height,ue.depth,fe,xe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ae,Re,xe.width,xe.height,ue.depth,0,xe.data,0,0);else ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else D?le&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,xe.width,xe.height,ue.depth,fe,Le,xe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ae,Re,xe.width,xe.height,ue.depth,0,fe,Le,xe.data)}else{D&&ne&&t.texStorage2D(i.TEXTURE_2D,ve,Re,ce[0].width,ce[0].height);for(let ae=0,X=ce.length;ae<X;ae++)xe=ce[ae],_.format!==pn?fe!==null?D?le&&t.compressedTexSubImage2D(i.TEXTURE_2D,ae,0,0,xe.width,xe.height,fe,xe.data):t.compressedTexImage2D(i.TEXTURE_2D,ae,Re,xe.width,xe.height,0,xe.data):ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):D?le&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,xe.width,xe.height,fe,Le,xe.data):t.texImage2D(i.TEXTURE_2D,ae,Re,xe.width,xe.height,0,fe,Le,xe.data)}else if(_.isDataArrayTexture)if(D){if(ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ve,Re,ue.width,ue.height,ue.depth),le)if(_.layerUpdates.size>0){const ae=Oo(ue.width,ue.height,_.format,_.type);for(const X of _.layerUpdates){const Te=ue.data.subarray(X*ae/ue.data.BYTES_PER_ELEMENT,(X+1)*ae/ue.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,X,ue.width,ue.height,1,fe,Le,Te)}_.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ue.width,ue.height,ue.depth,fe,Le,ue.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Re,ue.width,ue.height,ue.depth,0,fe,Le,ue.data);else if(_.isData3DTexture)D?(ne&&t.texStorage3D(i.TEXTURE_3D,ve,Re,ue.width,ue.height,ue.depth),le&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ue.width,ue.height,ue.depth,fe,Le,ue.data)):t.texImage3D(i.TEXTURE_3D,0,Re,ue.width,ue.height,ue.depth,0,fe,Le,ue.data);else if(_.isFramebufferTexture){if(ne)if(D)t.texStorage2D(i.TEXTURE_2D,ve,Re,ue.width,ue.height);else{let ae=ue.width,X=ue.height;for(let Te=0;Te<ve;Te++)t.texImage2D(i.TEXTURE_2D,Te,Re,ae,X,0,fe,Le,null),ae>>=1,X>>=1}}else if(ce.length>0){if(D&&ne){const ae=Me(ce[0]);t.texStorage2D(i.TEXTURE_2D,ve,Re,ae.width,ae.height)}for(let ae=0,X=ce.length;ae<X;ae++)xe=ce[ae],D?le&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,fe,Le,xe):t.texImage2D(i.TEXTURE_2D,ae,Re,fe,Le,xe);_.generateMipmaps=!1}else if(D){if(ne){const ae=Me(ue);t.texStorage2D(i.TEXTURE_2D,ve,Re,ae.width,ae.height)}le&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,fe,Le,ue)}else t.texImage2D(i.TEXTURE_2D,0,Re,fe,Le,ue);p(_)&&f(Z),Pe.__version=$.version,_.onUpdate&&_.onUpdate(_)}A.__version=_.version}function K(A,_,F){if(_.image.length!==6)return;const Z=ge(A,_),re=_.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+F);const $=n.get(re);if(re.version!==$.__version||Z===!0){t.activeTexture(i.TEXTURE0+F);const Pe=Mt.getPrimaries(Mt.workingColorSpace),pe=_.colorSpace===jn?null:Mt.getPrimaries(_.colorSpace),we=_.colorSpace===jn||Pe===pe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,_.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,_.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);const Ee=_.isCompressedTexture||_.image[0].isCompressedTexture,ue=_.image[0]&&_.image[0].isDataTexture,fe=[];for(let X=0;X<6;X++)!Ee&&!ue?fe[X]=b(_.image[X],!0,s.maxCubemapSize):fe[X]=ue?_.image[X].image:_.image[X],fe[X]=tt(_,fe[X]);const Le=fe[0],Re=r.convert(_.format,_.colorSpace),xe=r.convert(_.type),ce=w(_.internalFormat,Re,xe,_.colorSpace),D=_.isVideoTexture!==!0,ne=$.__version===void 0||Z===!0,le=re.dataReady;let ve=R(_,Le);de(i.TEXTURE_CUBE_MAP,_);let ae;if(Ee){D&&ne&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ve,ce,Le.width,Le.height);for(let X=0;X<6;X++){ae=fe[X].mipmaps;for(let Te=0;Te<ae.length;Te++){const ke=ae[Te];_.format!==pn?Re!==null?D?le&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te,0,0,ke.width,ke.height,Re,ke.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te,ce,ke.width,ke.height,0,ke.data):ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):D?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te,0,0,ke.width,ke.height,Re,xe,ke.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te,ce,ke.width,ke.height,0,Re,xe,ke.data)}}}else{if(ae=_.mipmaps,D&&ne){ae.length>0&&ve++;const X=Me(fe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ve,ce,X.width,X.height)}for(let X=0;X<6;X++)if(ue){D?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,fe[X].width,fe[X].height,Re,xe,fe[X].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,ce,fe[X].width,fe[X].height,0,Re,xe,fe[X].data);for(let Te=0;Te<ae.length;Te++){const Ze=ae[Te].image[X].image;D?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te+1,0,0,Ze.width,Ze.height,Re,xe,Ze.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te+1,ce,Ze.width,Ze.height,0,Re,xe,Ze.data)}}else{D?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,Re,xe,fe[X]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,ce,Re,xe,fe[X]);for(let Te=0;Te<ae.length;Te++){const ke=ae[Te];D?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te+1,0,0,Re,xe,ke.image[X]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Te+1,ce,Re,xe,ke.image[X])}}}p(_)&&f(i.TEXTURE_CUBE_MAP),$.__version=re.version,_.onUpdate&&_.onUpdate(_)}A.__version=_.version}function te(A,_,F,Z,re,$){const Pe=r.convert(F.format,F.colorSpace),pe=r.convert(F.type),we=w(F.internalFormat,Pe,pe,F.colorSpace),Ee=n.get(_),ue=n.get(F);if(ue.__renderTarget=_,!Ee.__hasExternalTextures){const fe=Math.max(1,_.width>>$),Le=Math.max(1,_.height>>$);re===i.TEXTURE_3D||re===i.TEXTURE_2D_ARRAY?t.texImage3D(re,$,we,fe,Le,_.depth,0,Pe,pe,null):t.texImage2D(re,$,we,fe,Le,0,Pe,pe,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),Ke(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,re,ue.__webglTexture,0,L(_)):(re===i.TEXTURE_2D||re>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,re,ue.__webglTexture,$),t.bindFramebuffer(i.FRAMEBUFFER,null)}function _e(A,_,F){if(i.bindRenderbuffer(i.RENDERBUFFER,A),_.depthBuffer){const Z=_.depthTexture,re=Z&&Z.isDepthTexture?Z.type:null,$=m(_.stencilBuffer,re),Pe=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Ke(_)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,L(_),$,_.width,_.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,L(_),$,_.width,_.height):i.renderbufferStorage(i.RENDERBUFFER,$,_.width,_.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Pe,i.RENDERBUFFER,A)}else{const Z=_.textures;for(let re=0;re<Z.length;re++){const $=Z[re],Pe=r.convert($.format,$.colorSpace),pe=r.convert($.type),we=w($.internalFormat,Pe,pe,$.colorSpace);Ke(_)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,L(_),we,_.width,_.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,L(_),we,_.width,_.height):i.renderbufferStorage(i.RENDERBUFFER,we,_.width,_.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function se(A,_,F){const Z=_.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const re=n.get(_.depthTexture);if(re.__renderTarget=_,(!re.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),Z){if(re.__webglInit===void 0&&(re.__webglInit=!0,_.depthTexture.addEventListener("dispose",M)),re.__webglTexture===void 0){re.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,re.__webglTexture),de(i.TEXTURE_CUBE_MAP,_.depthTexture);const Ee=r.convert(_.depthTexture.format),ue=r.convert(_.depthTexture.type);let fe;_.depthTexture.format===Gn?fe=i.DEPTH_COMPONENT24:_.depthTexture.format===ci&&(fe=i.DEPTH24_STENCIL8);for(let Le=0;Le<6;Le++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Le,0,fe,_.width,_.height,0,Ee,ue,null)}}else I(_.depthTexture,0);const $=re.__webglTexture,Pe=L(_),pe=Z?i.TEXTURE_CUBE_MAP_POSITIVE_X+F:i.TEXTURE_2D,we=_.depthTexture.format===ci?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(_.depthTexture.format===Gn)Ke(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,we,pe,$,0,Pe):i.framebufferTexture2D(i.FRAMEBUFFER,we,pe,$,0);else if(_.depthTexture.format===ci)Ke(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,we,pe,$,0,Pe):i.framebufferTexture2D(i.FRAMEBUFFER,we,pe,$,0);else throw new Error("Unknown depthTexture format")}function Se(A){const _=n.get(A),F=A.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==A.depthTexture){const Z=A.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),Z){const re=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,Z.removeEventListener("dispose",re)};Z.addEventListener("dispose",re),_.__depthDisposeCallback=re}_.__boundDepthTexture=Z}if(A.depthTexture&&!_.__autoAllocateDepthBuffer)if(F)for(let Z=0;Z<6;Z++)se(_.__webglFramebuffer[Z],A,Z);else{const Z=A.texture.mipmaps;Z&&Z.length>0?se(_.__webglFramebuffer[0],A,0):se(_.__webglFramebuffer,A,0)}else if(F){_.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer[Z]),_.__webglDepthbuffer[Z]===void 0)_.__webglDepthbuffer[Z]=i.createRenderbuffer(),_e(_.__webglDepthbuffer[Z],A,!1);else{const re=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,$)}}else{const Z=A.texture.mipmaps;if(Z&&Z.length>0?t.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=i.createRenderbuffer(),_e(_.__webglDepthbuffer,A,!1);else{const re=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,$)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function st(A,_,F){const Z=n.get(A);_!==void 0&&te(Z.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&Se(A)}function Xe(A){const _=A.texture,F=n.get(A),Z=n.get(_);A.addEventListener("dispose",P);const re=A.textures,$=A.isWebGLCubeRenderTarget===!0,Pe=re.length>1;if(Pe||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=_.version,a.memory.textures++),$){F.__webglFramebuffer=[];for(let pe=0;pe<6;pe++)if(_.mipmaps&&_.mipmaps.length>0){F.__webglFramebuffer[pe]=[];for(let we=0;we<_.mipmaps.length;we++)F.__webglFramebuffer[pe][we]=i.createFramebuffer()}else F.__webglFramebuffer[pe]=i.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){F.__webglFramebuffer=[];for(let pe=0;pe<_.mipmaps.length;pe++)F.__webglFramebuffer[pe]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(Pe)for(let pe=0,we=re.length;pe<we;pe++){const Ee=n.get(re[pe]);Ee.__webglTexture===void 0&&(Ee.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&Ke(A)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let pe=0;pe<re.length;pe++){const we=re[pe];F.__webglColorRenderbuffer[pe]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[pe]);const Ee=r.convert(we.format,we.colorSpace),ue=r.convert(we.type),fe=w(we.internalFormat,Ee,ue,we.colorSpace,A.isXRRenderTarget===!0),Le=L(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Le,fe,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,F.__webglColorRenderbuffer[pe])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),_e(F.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),de(i.TEXTURE_CUBE_MAP,_);for(let pe=0;pe<6;pe++)if(_.mipmaps&&_.mipmaps.length>0)for(let we=0;we<_.mipmaps.length;we++)te(F.__webglFramebuffer[pe][we],A,_,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,we);else te(F.__webglFramebuffer[pe],A,_,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0);p(_)&&f(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Pe){for(let pe=0,we=re.length;pe<we;pe++){const Ee=re[pe],ue=n.get(Ee);let fe=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(fe=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(fe,ue.__webglTexture),de(fe,Ee),te(F.__webglFramebuffer,A,Ee,i.COLOR_ATTACHMENT0+pe,fe,0),p(Ee)&&f(fe)}t.unbindTexture()}else{let pe=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(pe=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(pe,Z.__webglTexture),de(pe,_),_.mipmaps&&_.mipmaps.length>0)for(let we=0;we<_.mipmaps.length;we++)te(F.__webglFramebuffer[we],A,_,i.COLOR_ATTACHMENT0,pe,we);else te(F.__webglFramebuffer,A,_,i.COLOR_ATTACHMENT0,pe,0);p(_)&&f(pe),t.unbindTexture()}A.depthBuffer&&Se(A)}function Je(A){const _=A.textures;for(let F=0,Z=_.length;F<Z;F++){const re=_[F];if(p(re)){const $=y(A),Pe=n.get(re).__webglTexture;t.bindTexture($,Pe),f($),t.unbindTexture()}}}const Ve=[],Ae=[];function rt(A){if(A.samples>0){if(Ke(A)===!1){const _=A.textures,F=A.width,Z=A.height;let re=i.COLOR_BUFFER_BIT;const $=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Pe=n.get(A),pe=_.length>1;if(pe)for(let Ee=0;Ee<_.length;Ee++)t.bindFramebuffer(i.FRAMEBUFFER,Pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Pe.__webglMultisampledFramebuffer);const we=A.texture.mipmaps;we&&we.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pe.__webglFramebuffer);for(let Ee=0;Ee<_.length;Ee++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(re|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(re|=i.STENCIL_BUFFER_BIT)),pe){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Pe.__webglColorRenderbuffer[Ee]);const ue=n.get(_[Ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ue,0)}i.blitFramebuffer(0,0,F,Z,0,0,F,Z,re,i.NEAREST),c===!0&&(Ve.length=0,Ae.length=0,Ve.push(i.COLOR_ATTACHMENT0+Ee),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Ve.push($),Ae.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Ae)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ve))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),pe)for(let Ee=0;Ee<_.length;Ee++){t.bindFramebuffer(i.FRAMEBUFFER,Pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,Pe.__webglColorRenderbuffer[Ee]);const ue=n.get(_[Ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,ue,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pe.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&c){const _=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[_])}}}function L(A){return Math.min(s.maxSamples,A.samples)}function Ke(A){const _=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function He(A){const _=a.render.frame;u.get(A)!==_&&(u.set(A,_),A.update())}function tt(A,_){const F=A.colorSpace,Z=A.format,re=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||F!==Fi&&F!==jn&&(Mt.getTransfer(F)===yt?(Z!==pn||re!==sn)&&ut("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):_t("WebGLTextures: Unsupported texture color space:",F)),_}function Me(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(l.width=A.naturalWidth||A.width,l.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(l.width=A.displayWidth,l.height=A.displayHeight):(l.width=A.width,l.height=A.height),l}this.allocateTextureUnit=E,this.resetTextureUnits=N,this.setTexture2D=I,this.setTexture2DArray=z,this.setTexture3D=B,this.setTextureCube=ee,this.rebindTextures=st,this.setupRenderTarget=Xe,this.updateRenderTargetMipmap=Je,this.updateMultisampleRenderTarget=rt,this.setupDepthRenderbuffer=Se,this.setupFrameBufferTexture=te,this.useMultisampledRTT=Ke,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function ym(i,e){function t(n,s=jn){let r;const a=Mt.getTransfer(s);if(n===sn)return i.UNSIGNED_BYTE;if(n===Oa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===za)return i.UNSIGNED_SHORT_5_5_5_1;if(n===wl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Rl)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Tl)return i.BYTE;if(n===Al)return i.SHORT;if(n===is)return i.UNSIGNED_SHORT;if(n===Ba)return i.INT;if(n===wn)return i.UNSIGNED_INT;if(n===bn)return i.FLOAT;if(n===kn)return i.HALF_FLOAT;if(n===Cl)return i.ALPHA;if(n===Pl)return i.RGB;if(n===pn)return i.RGBA;if(n===Gn)return i.DEPTH_COMPONENT;if(n===ci)return i.DEPTH_STENCIL;if(n===Ll)return i.RED;if(n===ka)return i.RED_INTEGER;if(n===Ii)return i.RG;if(n===Ga)return i.RG_INTEGER;if(n===Va)return i.RGBA_INTEGER;if(n===zs||n===ks||n===Gs||n===Vs)if(a===yt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===zs)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ks)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Gs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Vs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===zs)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ks)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Gs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Vs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===jr||n===Jr||n===Qr||n===ea)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===jr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Jr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Qr)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ea)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ta||n===na||n===ia||n===sa||n===ra||n===aa||n===oa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ta||n===na)return a===yt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ia)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===sa)return r.COMPRESSED_R11_EAC;if(n===ra)return r.COMPRESSED_SIGNED_R11_EAC;if(n===aa)return r.COMPRESSED_RG11_EAC;if(n===oa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===la||n===ca||n===ua||n===da||n===ha||n===fa||n===pa||n===ma||n===ga||n===va||n===xa||n===_a||n===Ma||n===Sa)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===la)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ca)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ua)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===da)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ha)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fa)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pa)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ma)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ga)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===va)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===xa)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_a)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ma)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Sa)return a===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ba||n===ya||n===Ea)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ba)return a===yt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ya)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ea)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ta||n===Aa||n===wa||n===Ra)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ta)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Aa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ra)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ss?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Em=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Tm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Am{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Vl(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new mn({vertexShader:Em,fragmentShader:Tm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Zt(new Hi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class wm extends ki{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,h=null,d=null,g=null,v=null;const b=typeof XRWebGLBinding<"u",p=new Am,f={},y=t.getContextAttributes();let w=null,m=null;const R=[],M=[],P=new xt;let x=null;const T=new nn;T.viewport=new Rt;const W=new nn;W.viewport=new Rt;const C=[T,W],N=new Ou;let E=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let K=R[q];return K===void 0&&(K=new pr,R[q]=K),K.getTargetRaySpace()},this.getControllerGrip=function(q){let K=R[q];return K===void 0&&(K=new pr,R[q]=K),K.getGripSpace()},this.getHand=function(q){let K=R[q];return K===void 0&&(K=new pr,R[q]=K),K.getHandSpace()};function I(q){const K=M.indexOf(q.inputSource);if(K===-1)return;const te=R[K];te!==void 0&&(te.update(q.inputSource,q.frame,l||a),te.dispatchEvent({type:q.type,data:q.inputSource}))}function z(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",B);for(let q=0;q<R.length;q++){const K=M[q];K!==null&&(M[q]=null,R[q].disconnect(K))}E=null,G=null,p.reset();for(const q in f)delete f[q];e.setRenderTarget(w),g=null,d=null,h=null,s=null,m=null,De.stop(),n.isPresenting=!1,e.setPixelRatio(x),e.setSize(P.width,P.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&ut("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&ut("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return d!==null?d:g},this.getBinding=function(){return h===null&&b&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(w=e.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",z),s.addEventListener("inputsourceschange",B),y.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(P),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let te=null,_e=null,se=null;y.depth&&(se=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,te=y.stencil?ci:Gn,_e=y.stencil?ss:wn);const Se={colorFormat:t.RGBA8,depthFormat:se,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(Se),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),m=new Tn(d.textureWidth,d.textureHeight,{format:pn,type:sn,depthTexture:new as(d.textureWidth,d.textureHeight,_e,void 0,void 0,void 0,void 0,void 0,void 0,te),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const te={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,t,te),s.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),m=new Tn(g.framebufferWidth,g.framebufferHeight,{format:pn,type:sn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1})}m.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),De.setContext(s),De.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function B(q){for(let K=0;K<q.removed.length;K++){const te=q.removed[K],_e=M.indexOf(te);_e>=0&&(M[_e]=null,R[_e].disconnect(te))}for(let K=0;K<q.added.length;K++){const te=q.added[K];let _e=M.indexOf(te);if(_e===-1){for(let Se=0;Se<R.length;Se++)if(Se>=M.length){M.push(te),_e=Se;break}else if(M[Se]===null){M[Se]=te,_e=Se;break}if(_e===-1)break}const se=R[_e];se&&se.connect(te)}}const ee=new Y,j=new Y;function me(q,K,te){ee.setFromMatrixPosition(K.matrixWorld),j.setFromMatrixPosition(te.matrixWorld);const _e=ee.distanceTo(j),se=K.projectionMatrix.elements,Se=te.projectionMatrix.elements,st=se[14]/(se[10]-1),Xe=se[14]/(se[10]+1),Je=(se[9]+1)/se[5],Ve=(se[9]-1)/se[5],Ae=(se[8]-1)/se[0],rt=(Se[8]+1)/Se[0],L=st*Ae,Ke=st*rt,He=_e/(-Ae+rt),tt=He*-Ae;if(K.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(tt),q.translateZ(He),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),se[10]===-1)q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const Me=st+He,A=Xe+He,_=L-tt,F=Ke+(_e-tt),Z=Je*Xe/A*Me,re=Ve*Xe/A*Me;q.projectionMatrix.makePerspective(_,F,Z,re,Me,A),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function be(q,K){K===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(K.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let K=q.near,te=q.far;p.texture!==null&&(p.depthNear>0&&(K=p.depthNear),p.depthFar>0&&(te=p.depthFar)),N.near=W.near=T.near=K,N.far=W.far=T.far=te,(E!==N.near||G!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),E=N.near,G=N.far),N.layers.mask=q.layers.mask|6,T.layers.mask=N.layers.mask&-5,W.layers.mask=N.layers.mask&-3;const _e=q.parent,se=N.cameras;be(N,_e);for(let Se=0;Se<se.length;Se++)be(se[Se],_e);se.length===2?me(N,T,W):N.projectionMatrix.copy(T.projectionMatrix),de(q,N,_e)};function de(q,K,te){te===null?q.matrix.copy(K.matrixWorld):(q.matrix.copy(te.matrixWorld),q.matrix.invert(),q.matrix.multiply(K.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Ca*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&g===null))return c},this.setFoveation=function(q){c=q,d!==null&&(d.fixedFoveation=q),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=q)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(N)},this.getCameraTexture=function(q){return f[q]};let ge=null;function $e(q,K){if(u=K.getViewerPose(l||a),v=K,u!==null){const te=u.views;g!==null&&(e.setRenderTargetFramebuffer(m,g.framebuffer),e.setRenderTarget(m));let _e=!1;te.length!==N.cameras.length&&(N.cameras.length=0,_e=!0);for(let Xe=0;Xe<te.length;Xe++){const Je=te[Xe];let Ve=null;if(g!==null)Ve=g.getViewport(Je);else{const rt=h.getViewSubImage(d,Je);Ve=rt.viewport,Xe===0&&(e.setRenderTargetTextures(m,rt.colorTexture,rt.depthStencilTexture),e.setRenderTarget(m))}let Ae=C[Xe];Ae===void 0&&(Ae=new nn,Ae.layers.enable(Xe),Ae.viewport=new Rt,C[Xe]=Ae),Ae.matrix.fromArray(Je.transform.matrix),Ae.matrix.decompose(Ae.position,Ae.quaternion,Ae.scale),Ae.projectionMatrix.fromArray(Je.projectionMatrix),Ae.projectionMatrixInverse.copy(Ae.projectionMatrix).invert(),Ae.viewport.set(Ve.x,Ve.y,Ve.width,Ve.height),Xe===0&&(N.matrix.copy(Ae.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),_e===!0&&N.cameras.push(Ae)}const se=s.enabledFeatures;if(se&&se.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){h=n.getBinding();const Xe=h.getDepthInformation(te[0]);Xe&&Xe.isValid&&Xe.texture&&p.init(Xe,s.renderState)}if(se&&se.includes("camera-access")&&b){e.state.unbindTexture(),h=n.getBinding();for(let Xe=0;Xe<te.length;Xe++){const Je=te[Xe].camera;if(Je){let Ve=f[Je];Ve||(Ve=new Vl,f[Je]=Ve);const Ae=h.getCameraImage(Je);Ve.sourceTexture=Ae}}}}for(let te=0;te<R.length;te++){const _e=M[te],se=R[te];_e!==null&&se!==void 0&&se.update(_e,K,l||a)}ge&&ge(q,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),v=null}const De=new Zl;De.setAnimationLoop($e),this.setAnimationLoop=function(q){ge=q},this.dispose=function(){}}}const ri=new Rn,Rm=new Pt;function Cm(i,e){function t(p,f){p.matrixAutoUpdate===!0&&p.updateMatrix(),f.value.copy(p.matrix)}function n(p,f){f.color.getRGB(p.fogColor.value,Hl(i)),f.isFog?(p.fogNear.value=f.near,p.fogFar.value=f.far):f.isFogExp2&&(p.fogDensity.value=f.density)}function s(p,f,y,w,m){f.isMeshBasicMaterial?r(p,f):f.isMeshLambertMaterial?(r(p,f),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(p,f),h(p,f)):f.isMeshPhongMaterial?(r(p,f),u(p,f),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(p,f),d(p,f),f.isMeshPhysicalMaterial&&g(p,f,m)):f.isMeshMatcapMaterial?(r(p,f),v(p,f)):f.isMeshDepthMaterial?r(p,f):f.isMeshDistanceMaterial?(r(p,f),b(p,f)):f.isMeshNormalMaterial?r(p,f):f.isLineBasicMaterial?(a(p,f),f.isLineDashedMaterial&&o(p,f)):f.isPointsMaterial?c(p,f,y,w):f.isSpriteMaterial?l(p,f):f.isShadowMaterial?(p.color.value.copy(f.color),p.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(p,f){p.opacity.value=f.opacity,f.color&&p.diffuse.value.copy(f.color),f.emissive&&p.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.bumpMap&&(p.bumpMap.value=f.bumpMap,t(f.bumpMap,p.bumpMapTransform),p.bumpScale.value=f.bumpScale,f.side===jt&&(p.bumpScale.value*=-1)),f.normalMap&&(p.normalMap.value=f.normalMap,t(f.normalMap,p.normalMapTransform),p.normalScale.value.copy(f.normalScale),f.side===jt&&p.normalScale.value.negate()),f.displacementMap&&(p.displacementMap.value=f.displacementMap,t(f.displacementMap,p.displacementMapTransform),p.displacementScale.value=f.displacementScale,p.displacementBias.value=f.displacementBias),f.emissiveMap&&(p.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,p.emissiveMapTransform)),f.specularMap&&(p.specularMap.value=f.specularMap,t(f.specularMap,p.specularMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest);const y=e.get(f),w=y.envMap,m=y.envMapRotation;w&&(p.envMap.value=w,ri.copy(m),ri.x*=-1,ri.y*=-1,ri.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(ri.y*=-1,ri.z*=-1),p.envMapRotation.value.setFromMatrix4(Rm.makeRotationFromEuler(ri)),p.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=f.reflectivity,p.ior.value=f.ior,p.refractionRatio.value=f.refractionRatio),f.lightMap&&(p.lightMap.value=f.lightMap,p.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,p.lightMapTransform)),f.aoMap&&(p.aoMap.value=f.aoMap,p.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,p.aoMapTransform))}function a(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform))}function o(p,f){p.dashSize.value=f.dashSize,p.totalSize.value=f.dashSize+f.gapSize,p.scale.value=f.scale}function c(p,f,y,w){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.size.value=f.size*y,p.scale.value=w*.5,f.map&&(p.map.value=f.map,t(f.map,p.uvTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function l(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.rotation.value=f.rotation,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function u(p,f){p.specular.value.copy(f.specular),p.shininess.value=Math.max(f.shininess,1e-4)}function h(p,f){f.gradientMap&&(p.gradientMap.value=f.gradientMap)}function d(p,f){p.metalness.value=f.metalness,f.metalnessMap&&(p.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,p.metalnessMapTransform)),p.roughness.value=f.roughness,f.roughnessMap&&(p.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,p.roughnessMapTransform)),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)}function g(p,f,y){p.ior.value=f.ior,f.sheen>0&&(p.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),p.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(p.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,p.sheenColorMapTransform)),f.sheenRoughnessMap&&(p.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,p.sheenRoughnessMapTransform))),f.clearcoat>0&&(p.clearcoat.value=f.clearcoat,p.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(p.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,p.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(p.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===jt&&p.clearcoatNormalScale.value.negate())),f.dispersion>0&&(p.dispersion.value=f.dispersion),f.iridescence>0&&(p.iridescence.value=f.iridescence,p.iridescenceIOR.value=f.iridescenceIOR,p.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(p.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,p.iridescenceMapTransform)),f.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),f.transmission>0&&(p.transmission.value=f.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),f.transmissionMap&&(p.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,p.transmissionMapTransform)),p.thickness.value=f.thickness,f.thicknessMap&&(p.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=f.attenuationDistance,p.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(p.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(p.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=f.specularIntensity,p.specularColor.value.copy(f.specularColor),f.specularColorMap&&(p.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,p.specularColorMapTransform)),f.specularIntensityMap&&(p.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,p.specularIntensityMapTransform))}function v(p,f){f.matcap&&(p.matcap.value=f.matcap)}function b(p,f){const y=e.get(f).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Pm(i,e,t,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(y,w){const m=w.program;n.uniformBlockBinding(y,m)}function l(y,w){let m=s[y.id];m===void 0&&(v(y),m=u(y),s[y.id]=m,y.addEventListener("dispose",p));const R=w.program;n.updateUBOMapping(y,R);const M=e.render.frame;r[y.id]!==M&&(d(y),r[y.id]=M)}function u(y){const w=h();y.__bindingPointIndex=w;const m=i.createBuffer(),R=y.__size,M=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,m),i.bufferData(i.UNIFORM_BUFFER,R,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,w,m),m}function h(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return _t("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const w=s[y.id],m=y.uniforms,R=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,w);for(let M=0,P=m.length;M<P;M++){const x=Array.isArray(m[M])?m[M]:[m[M]];for(let T=0,W=x.length;T<W;T++){const C=x[T];if(g(C,M,T,R)===!0){const N=C.__offset,E=Array.isArray(C.value)?C.value:[C.value];let G=0;for(let I=0;I<E.length;I++){const z=E[I],B=b(z);typeof z=="number"||typeof z=="boolean"?(C.__data[0]=z,i.bufferSubData(i.UNIFORM_BUFFER,N+G,C.__data)):z.isMatrix3?(C.__data[0]=z.elements[0],C.__data[1]=z.elements[1],C.__data[2]=z.elements[2],C.__data[3]=0,C.__data[4]=z.elements[3],C.__data[5]=z.elements[4],C.__data[6]=z.elements[5],C.__data[7]=0,C.__data[8]=z.elements[6],C.__data[9]=z.elements[7],C.__data[10]=z.elements[8],C.__data[11]=0):(z.toArray(C.__data,G),G+=B.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function g(y,w,m,R){const M=y.value,P=w+"_"+m;if(R[P]===void 0)return typeof M=="number"||typeof M=="boolean"?R[P]=M:R[P]=M.clone(),!0;{const x=R[P];if(typeof M=="number"||typeof M=="boolean"){if(x!==M)return R[P]=M,!0}else if(x.equals(M)===!1)return x.copy(M),!0}return!1}function v(y){const w=y.uniforms;let m=0;const R=16;for(let P=0,x=w.length;P<x;P++){const T=Array.isArray(w[P])?w[P]:[w[P]];for(let W=0,C=T.length;W<C;W++){const N=T[W],E=Array.isArray(N.value)?N.value:[N.value];for(let G=0,I=E.length;G<I;G++){const z=E[G],B=b(z),ee=m%R,j=ee%B.boundary,me=ee+j;m+=j,me!==0&&R-me<B.storage&&(m+=R-me),N.__data=new Float32Array(B.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=m,m+=B.storage}}}const M=m%R;return M>0&&(m+=R-M),y.__size=m,y.__cache={},this}function b(y){const w={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(w.boundary=4,w.storage=4):y.isVector2?(w.boundary=8,w.storage=8):y.isVector3||y.isColor?(w.boundary=16,w.storage=12):y.isVector4?(w.boundary=16,w.storage=16):y.isMatrix3?(w.boundary=48,w.storage=48):y.isMatrix4?(w.boundary=64,w.storage=64):y.isTexture?ut("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ut("WebGLRenderer: Unsupported uniform value type.",y),w}function p(y){const w=y.target;w.removeEventListener("dispose",p);const m=a.indexOf(w.__bindingPointIndex);a.splice(m,1),i.deleteBuffer(s[w.id]),delete s[w.id],delete r[w.id]}function f(){for(const y in s)i.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:c,update:l,dispose:f}}const Lm=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let _n=null;function Dm(){return _n===null&&(_n=new Su(Lm,16,16,Ii,kn),_n.name="DFG_LUT",_n.minFilter=Xt,_n.magFilter=Xt,_n.wrapS=Bn,_n.wrapT=Bn,_n.generateMipmaps=!1,_n.needsUpdate=!0),_n}class ec{constructor(e={}){const{canvas:t=Qc(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:g=sn}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=a;const b=g,p=new Set([Va,Ga,ka]),f=new Set([sn,wn,is,ss,Oa,za]),y=new Uint32Array(4),w=new Int32Array(4);let m=null,R=null;const M=[],P=[];let x=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=En,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let W=!1;this._outputColorSpace=tn;let C=0,N=0,E=null,G=-1,I=null;const z=new Rt,B=new Rt;let ee=null;const j=new mt(0);let me=0,be=t.width,de=t.height,ge=1,$e=null,De=null;const q=new Rt(0,0,be,de),K=new Rt(0,0,be,de);let te=!1;const _e=new $a;let se=!1,Se=!1;const st=new Pt,Xe=new Y,Je=new Rt,Ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ae=!1;function rt(){return E===null?ge:1}let L=n;function Ke(S,U){return t.getContext(S,U)}try{const S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Na}`),t.addEventListener("webglcontextlost",Te,!1),t.addEventListener("webglcontextrestored",ke,!1),t.addEventListener("webglcontextcreationerror",Ze,!1),L===null){const U="webgl2";if(L=Ke(U,S),L===null)throw Ke(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw _t("WebGLRenderer: "+S.message),S}let He,tt,Me,A,_,F,Z,re,$,Pe,pe,we,Ee,ue,fe,Le,Re,xe,ce,D,ne,le,ve;function ae(){He=new Uf(L),He.init(),ne=new ym(L,He),tt=new Tf(L,He,e,ne),Me=new Sm(L,He),tt.reversedDepthBuffer&&d&&Me.buffers.depth.setReversed(!0),A=new Nf(L),_=new om,F=new bm(L,He,Me,_,tt,ne,A),Z=new Df(T),re=new ku(L),le=new yf(L,re),$=new If(L,re,A,le),Pe=new Of(L,$,re,le,A),xe=new Bf(L,tt,F),fe=new Af(_),pe=new am(T,Z,He,tt,le,fe),we=new Cm(T,_),Ee=new cm,ue=new mm(He),Re=new bf(T,Z,Me,Pe,v,c),Le=new Mm(T,Pe,tt),ve=new Pm(L,A,tt,Me),ce=new Ef(L,He,A),D=new Ff(L,He,A),A.programs=pe.programs,T.capabilities=tt,T.extensions=He,T.properties=_,T.renderLists=Ee,T.shadowMap=Le,T.state=Me,T.info=A}ae(),b!==sn&&(x=new kf(b,t.width,t.height,s,r));const X=new wm(T,L);this.xr=X,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const S=He.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=He.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(S){S!==void 0&&(ge=S,this.setSize(be,de,!1))},this.getSize=function(S){return S.set(be,de)},this.setSize=function(S,U,V=!0){if(X.isPresenting){ut("WebGLRenderer: Can't change size while VR device is presenting.");return}be=S,de=U,t.width=Math.floor(S*ge),t.height=Math.floor(U*ge),V===!0&&(t.style.width=S+"px",t.style.height=U+"px"),x!==null&&x.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(be*ge,de*ge).floor()},this.setDrawingBufferSize=function(S,U,V){be=S,de=U,ge=V,t.width=Math.floor(S*V),t.height=Math.floor(U*V),this.setViewport(0,0,S,U)},this.setEffects=function(S){if(b===sn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let U=0;U<S.length;U++)if(S[U].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}x.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(z)},this.getViewport=function(S){return S.copy(q)},this.setViewport=function(S,U,V,O){S.isVector4?q.set(S.x,S.y,S.z,S.w):q.set(S,U,V,O),Me.viewport(z.copy(q).multiplyScalar(ge).round())},this.getScissor=function(S){return S.copy(K)},this.setScissor=function(S,U,V,O){S.isVector4?K.set(S.x,S.y,S.z,S.w):K.set(S,U,V,O),Me.scissor(B.copy(K).multiplyScalar(ge).round())},this.getScissorTest=function(){return te},this.setScissorTest=function(S){Me.setScissorTest(te=S)},this.setOpaqueSort=function(S){$e=S},this.setTransparentSort=function(S){De=S},this.getClearColor=function(S){return S.copy(Re.getClearColor())},this.setClearColor=function(){Re.setClearColor(...arguments)},this.getClearAlpha=function(){return Re.getClearAlpha()},this.setClearAlpha=function(){Re.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,V=!0){let O=0;if(S){let H=!1;if(E!==null){const Ce=E.texture.format;H=p.has(Ce)}if(H){const Ce=E.texture.type,ze=f.has(Ce),Ue=Re.getClearColor(),Ye=Re.getClearAlpha(),Qe=Ue.r,dt=Ue.g,ct=Ue.b;ze?(y[0]=Qe,y[1]=dt,y[2]=ct,y[3]=Ye,L.clearBufferuiv(L.COLOR,0,y)):(w[0]=Qe,w[1]=dt,w[2]=ct,w[3]=Ye,L.clearBufferiv(L.COLOR,0,w))}else O|=L.COLOR_BUFFER_BIT}U&&(O|=L.DEPTH_BUFFER_BIT),V&&(O|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O!==0&&L.clear(O)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Te,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",Ze,!1),Re.dispose(),Ee.dispose(),ue.dispose(),_.dispose(),Z.dispose(),Pe.dispose(),le.dispose(),ve.dispose(),pe.dispose(),X.dispose(),X.removeEventListener("sessionstart",Fe),X.removeEventListener("sessionend",nt),lt.stop()};function Te(S){S.preventDefault(),mo("WebGLRenderer: Context Lost."),W=!0}function ke(){mo("WebGLRenderer: Context Restored."),W=!1;const S=A.autoReset,U=Le.enabled,V=Le.autoUpdate,O=Le.needsUpdate,H=Le.type;ae(),A.autoReset=S,Le.enabled=U,Le.autoUpdate=V,Le.needsUpdate=O,Le.type=H}function Ze(S){_t("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Ge(S){const U=S.target;U.removeEventListener("dispose",Ge),oe(U)}function oe(S){Q(S),_.remove(S)}function Q(S){const U=_.get(S).programs;U!==void 0&&(U.forEach(function(V){pe.releaseProgram(V)}),S.isShaderMaterial&&pe.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,V,O,H,Ce){U===null&&(U=Ve);const ze=H.isMesh&&H.matrixWorld.determinant()<0,Ue=vt(S,U,V,O,H);Me.setMaterial(O,ze);let Ye=V.index,Qe=1;if(O.wireframe===!0){if(Ye=$.getWireframeAttribute(V),Ye===void 0)return;Qe=2}const dt=V.drawRange,ct=V.attributes.position;let je=dt.start*Qe,Et=(dt.start+dt.count)*Qe;Ce!==null&&(je=Math.max(je,Ce.start*Qe),Et=Math.min(Et,(Ce.start+Ce.count)*Qe)),Ye!==null?(je=Math.max(je,0),Et=Math.min(Et,Ye.count)):ct!=null&&(je=Math.max(je,0),Et=Math.min(Et,ct.count));const Dt=Et-je;if(Dt<0||Dt===1/0)return;le.setup(H,O,Ue,V,Ye);let Lt,Tt=ce;if(Ye!==null&&(Lt=re.get(Ye),Tt=D,Tt.setIndex(Lt)),H.isMesh)O.wireframe===!0?(Me.setLineWidth(O.wireframeLinewidth*rt()),Tt.setMode(L.LINES)):Tt.setMode(L.TRIANGLES);else if(H.isLine){let Vt=O.linewidth;Vt===void 0&&(Vt=1),Me.setLineWidth(Vt*rt()),H.isLineSegments?Tt.setMode(L.LINES):H.isLineLoop?Tt.setMode(L.LINE_LOOP):Tt.setMode(L.LINE_STRIP)}else H.isPoints?Tt.setMode(L.POINTS):H.isSprite&&Tt.setMode(L.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)qs("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Tt.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(He.get("WEBGL_multi_draw"))Tt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const Vt=H._multiDrawStarts,et=H._multiDrawCounts,Jt=H._multiDrawCount,St=Ye?re.get(Ye).bytesPerElement:1,on=_.get(O).currentProgram.getUniforms();for(let gn=0;gn<Jt;gn++)on.setValue(L,"_gl_DrawID",gn),Tt.render(Vt[gn]/St,et[gn])}else if(H.isInstancedMesh)Tt.renderInstances(je,Dt,H.count);else if(V.isInstancedBufferGeometry){const Vt=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,et=Math.min(V.instanceCount,Vt);Tt.renderInstances(je,Dt,et)}else Tt.render(je,Dt)};function he(S,U,V){S.transparent===!0&&S.side===Sn&&S.forceSinglePass===!1?(S.side=jt,S.needsUpdate=!0,J(S,U,V),S.side=An,S.needsUpdate=!0,J(S,U,V),S.side=Sn):J(S,U,V)}this.compile=function(S,U,V=null){V===null&&(V=S),R=ue.get(V),R.init(U),P.push(R),V.traverseVisible(function(H){H.isLight&&H.layers.test(U.layers)&&(R.pushLight(H),H.castShadow&&R.pushShadow(H))}),S!==V&&S.traverseVisible(function(H){H.isLight&&H.layers.test(U.layers)&&(R.pushLight(H),H.castShadow&&R.pushShadow(H))}),R.setupLights();const O=new Set;return S.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const Ce=H.material;if(Ce)if(Array.isArray(Ce))for(let ze=0;ze<Ce.length;ze++){const Ue=Ce[ze];he(Ue,V,H),O.add(Ue)}else he(Ce,V,H),O.add(Ce)}),R=P.pop(),O},this.compileAsync=function(S,U,V=null){const O=this.compile(S,U,V);return new Promise(H=>{function Ce(){if(O.forEach(function(ze){_.get(ze).currentProgram.isReady()&&O.delete(ze)}),O.size===0){H(S);return}setTimeout(Ce,10)}He.get("KHR_parallel_shader_compile")!==null?Ce():setTimeout(Ce,10)})};let qe=null;function We(S){qe&&qe(S)}function Fe(){lt.stop()}function nt(){lt.start()}const lt=new Zl;lt.setAnimationLoop(We),typeof self<"u"&&lt.setContext(self),this.setAnimationLoop=function(S){qe=S,X.setAnimationLoop(S),S===null?lt.stop():lt.start()},X.addEventListener("sessionstart",Fe),X.addEventListener("sessionend",nt),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){_t("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(W===!0)return;const V=X.enabled===!0&&X.isPresenting===!0,O=x!==null&&(E===null||V)&&x.begin(T,E);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(x===null||x.isCompositing()===!1)&&(X.cameraAutoUpdate===!0&&X.updateCamera(U),U=X.getCamera()),S.isScene===!0&&S.onBeforeRender(T,S,U,E),R=ue.get(S,P.length),R.init(U),P.push(R),st.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),_e.setFromProjectionMatrix(st,yn,U.reversedDepth),Se=this.localClippingEnabled,se=fe.init(this.clippingPlanes,Se),m=Ee.get(S,M.length),m.init(),M.push(m),X.enabled===!0&&X.isPresenting===!0){const ze=T.xr.getDepthSensingMesh();ze!==null&&ie(ze,U,-1/0,T.sortObjects)}ie(S,U,0,T.sortObjects),m.finish(),T.sortObjects===!0&&m.sort($e,De),Ae=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,Ae&&Re.addToRenderList(m,S),this.info.render.frame++,se===!0&&fe.beginShadows();const H=R.state.shadowsArray;if(Le.render(H,S,U),se===!0&&fe.endShadows(),this.info.autoReset===!0&&this.info.reset(),(O&&x.hasRenderPass())===!1){const ze=m.opaque,Ue=m.transmissive;if(R.setupLights(),U.isArrayCamera){const Ye=U.cameras;if(Ue.length>0)for(let Qe=0,dt=Ye.length;Qe<dt;Qe++){const ct=Ye[Qe];Ie(ze,Ue,S,ct)}Ae&&Re.render(S);for(let Qe=0,dt=Ye.length;Qe<dt;Qe++){const ct=Ye[Qe];ye(m,S,ct,ct.viewport)}}else Ue.length>0&&Ie(ze,Ue,S,U),Ae&&Re.render(S),ye(m,S,U)}E!==null&&N===0&&(F.updateMultisampleRenderTarget(E),F.updateRenderTargetMipmap(E)),O&&x.end(T),S.isScene===!0&&S.onAfterRender(T,S,U),le.resetDefaultState(),G=-1,I=null,P.pop(),P.length>0?(R=P[P.length-1],se===!0&&fe.setGlobalState(T.clippingPlanes,R.state.camera)):R=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function ie(S,U,V,O){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)V=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)R.pushLight(S),S.castShadow&&R.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||_e.intersectsSprite(S)){O&&Je.setFromMatrixPosition(S.matrixWorld).applyMatrix4(st);const ze=Pe.update(S),Ue=S.material;Ue.visible&&m.push(S,ze,Ue,V,Je.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||_e.intersectsObject(S))){const ze=Pe.update(S),Ue=S.material;if(O&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Je.copy(S.boundingSphere.center)):(ze.boundingSphere===null&&ze.computeBoundingSphere(),Je.copy(ze.boundingSphere.center)),Je.applyMatrix4(S.matrixWorld).applyMatrix4(st)),Array.isArray(Ue)){const Ye=ze.groups;for(let Qe=0,dt=Ye.length;Qe<dt;Qe++){const ct=Ye[Qe],je=Ue[ct.materialIndex];je&&je.visible&&m.push(S,ze,je,V,Je.z,ct)}}else Ue.visible&&m.push(S,ze,Ue,V,Je.z,null)}}const Ce=S.children;for(let ze=0,Ue=Ce.length;ze<Ue;ze++)ie(Ce[ze],U,V,O)}function ye(S,U,V,O){const{opaque:H,transmissive:Ce,transparent:ze}=S;R.setupLightsView(V),se===!0&&fe.setGlobalState(T.clippingPlanes,V),O&&Me.viewport(z.copy(O)),H.length>0&&at(H,U,V),Ce.length>0&&at(Ce,U,V),ze.length>0&&at(ze,U,V),Me.buffers.depth.setTest(!0),Me.buffers.depth.setMask(!0),Me.buffers.color.setMask(!0),Me.setPolygonOffset(!1)}function Ie(S,U,V,O){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(R.state.transmissionRenderTarget[O.id]===void 0){const je=He.has("EXT_color_buffer_half_float")||He.has("EXT_color_buffer_float");R.state.transmissionRenderTarget[O.id]=new Tn(1,1,{generateMipmaps:!0,type:je?kn:sn,minFilter:li,samples:Math.max(4,tt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Mt.workingColorSpace})}const Ce=R.state.transmissionRenderTarget[O.id],ze=O.viewport||z;Ce.setSize(ze.z*T.transmissionResolutionScale,ze.w*T.transmissionResolutionScale);const Ue=T.getRenderTarget(),Ye=T.getActiveCubeFace(),Qe=T.getActiveMipmapLevel();T.setRenderTarget(Ce),T.getClearColor(j),me=T.getClearAlpha(),me<1&&T.setClearColor(16777215,.5),T.clear(),Ae&&Re.render(V);const dt=T.toneMapping;T.toneMapping=En;const ct=O.viewport;if(O.viewport!==void 0&&(O.viewport=void 0),R.setupLightsView(O),se===!0&&fe.setGlobalState(T.clippingPlanes,O),at(S,V,O),F.updateMultisampleRenderTarget(Ce),F.updateRenderTargetMipmap(Ce),He.has("WEBGL_multisampled_render_to_texture")===!1){let je=!1;for(let Et=0,Dt=U.length;Et<Dt;Et++){const Lt=U[Et],{object:Tt,geometry:Vt,material:et,group:Jt}=Lt;if(et.side===Sn&&Tt.layers.test(O.layers)){const St=et.side;et.side=jt,et.needsUpdate=!0,Oe(Tt,V,O,Vt,et,Jt),et.side=St,et.needsUpdate=!0,je=!0}}je===!0&&(F.updateMultisampleRenderTarget(Ce),F.updateRenderTargetMipmap(Ce))}T.setRenderTarget(Ue,Ye,Qe),T.setClearColor(j,me),ct!==void 0&&(O.viewport=ct),T.toneMapping=dt}function at(S,U,V){const O=U.isScene===!0?U.overrideMaterial:null;for(let H=0,Ce=S.length;H<Ce;H++){const ze=S[H],{object:Ue,geometry:Ye,group:Qe}=ze;let dt=ze.material;dt.allowOverride===!0&&O!==null&&(dt=O),Ue.layers.test(V.layers)&&Oe(Ue,U,V,Ye,dt,Qe)}}function Oe(S,U,V,O,H,Ce){S.onBeforeRender(T,U,V,O,H,Ce),S.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),H.onBeforeRender(T,U,V,O,S,Ce),H.transparent===!0&&H.side===Sn&&H.forceSinglePass===!1?(H.side=jt,H.needsUpdate=!0,T.renderBufferDirect(V,U,O,H,S,Ce),H.side=An,H.needsUpdate=!0,T.renderBufferDirect(V,U,O,H,S,Ce),H.side=Sn):T.renderBufferDirect(V,U,O,H,S,Ce),S.onAfterRender(T,U,V,O,H,Ce)}function J(S,U,V){U.isScene!==!0&&(U=Ve);const O=_.get(S),H=R.state.lights,Ce=R.state.shadowsArray,ze=H.state.version,Ue=pe.getParameters(S,H.state,Ce,U,V),Ye=pe.getProgramCacheKey(Ue);let Qe=O.programs;O.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?U.environment:null,O.fog=U.fog;const dt=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;O.envMap=Z.get(S.envMap||O.environment,dt),O.envMapRotation=O.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Qe===void 0&&(S.addEventListener("dispose",Ge),Qe=new Map,O.programs=Qe);let ct=Qe.get(Ye);if(ct!==void 0){if(O.currentProgram===ct&&O.lightsStateVersion===ze)return ot(S,Ue),ct}else Ue.uniforms=pe.getUniforms(S),S.onBeforeCompile(Ue,T),ct=pe.acquireProgram(Ue,Ye),Qe.set(Ye,ct),O.uniforms=Ue.uniforms;const je=O.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(je.clippingPlanes=fe.uniform),ot(S,Ue),O.needsLights=wt(S),O.lightsStateVersion=ze,O.needsLights&&(je.ambientLightColor.value=H.state.ambient,je.lightProbe.value=H.state.probe,je.directionalLights.value=H.state.directional,je.directionalLightShadows.value=H.state.directionalShadow,je.spotLights.value=H.state.spot,je.spotLightShadows.value=H.state.spotShadow,je.rectAreaLights.value=H.state.rectArea,je.ltc_1.value=H.state.rectAreaLTC1,je.ltc_2.value=H.state.rectAreaLTC2,je.pointLights.value=H.state.point,je.pointLightShadows.value=H.state.pointShadow,je.hemisphereLights.value=H.state.hemi,je.directionalShadowMatrix.value=H.state.directionalShadowMatrix,je.spotLightMatrix.value=H.state.spotLightMatrix,je.spotLightMap.value=H.state.spotLightMap,je.pointShadowMatrix.value=H.state.pointShadowMatrix),O.currentProgram=ct,O.uniformsList=null,ct}function Ne(S){if(S.uniformsList===null){const U=S.currentProgram.getUniforms();S.uniformsList=Hs.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function ot(S,U){const V=_.get(S);V.outputColorSpace=U.outputColorSpace,V.batching=U.batching,V.batchingColor=U.batchingColor,V.instancing=U.instancing,V.instancingColor=U.instancingColor,V.instancingMorph=U.instancingMorph,V.skinning=U.skinning,V.morphTargets=U.morphTargets,V.morphNormals=U.morphNormals,V.morphColors=U.morphColors,V.morphTargetsCount=U.morphTargetsCount,V.numClippingPlanes=U.numClippingPlanes,V.numIntersection=U.numClipIntersection,V.vertexAlphas=U.vertexAlphas,V.vertexTangents=U.vertexTangents,V.toneMapping=U.toneMapping}function vt(S,U,V,O,H){U.isScene!==!0&&(U=Ve),F.resetTextureUnits();const Ce=U.fog,ze=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?U.environment:null,Ue=E===null?T.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:Fi,Ye=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,Qe=Z.get(O.envMap||ze,Ye),dt=O.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,ct=!!V.attributes.tangent&&(!!O.normalMap||O.anisotropy>0),je=!!V.morphAttributes.position,Et=!!V.morphAttributes.normal,Dt=!!V.morphAttributes.color;let Lt=En;O.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(Lt=T.toneMapping);const Tt=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Vt=Tt!==void 0?Tt.length:0,et=_.get(O),Jt=R.state.lights;if(se===!0&&(Se===!0||S!==I)){const Nt=S===I&&O.id===G;fe.setState(O,S,Nt)}let St=!1;O.version===et.__version?(et.needsLights&&et.lightsStateVersion!==Jt.state.version||et.outputColorSpace!==Ue||H.isBatchedMesh&&et.batching===!1||!H.isBatchedMesh&&et.batching===!0||H.isBatchedMesh&&et.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&et.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&et.instancing===!1||!H.isInstancedMesh&&et.instancing===!0||H.isSkinnedMesh&&et.skinning===!1||!H.isSkinnedMesh&&et.skinning===!0||H.isInstancedMesh&&et.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&et.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&et.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&et.instancingMorph===!1&&H.morphTexture!==null||et.envMap!==Qe||O.fog===!0&&et.fog!==Ce||et.numClippingPlanes!==void 0&&(et.numClippingPlanes!==fe.numPlanes||et.numIntersection!==fe.numIntersection)||et.vertexAlphas!==dt||et.vertexTangents!==ct||et.morphTargets!==je||et.morphNormals!==Et||et.morphColors!==Dt||et.toneMapping!==Lt||et.morphTargetsCount!==Vt)&&(St=!0):(St=!0,et.__version=O.version);let on=et.currentProgram;St===!0&&(on=J(O,U,H));let gn=!1,Qn=!1,di=!1;const At=on.getUniforms(),zt=et.uniforms;if(Me.useProgram(on.program)&&(gn=!0,Qn=!0,di=!0),O.id!==G&&(G=O.id,Qn=!0),gn||I!==S){Me.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),At.setValue(L,"projectionMatrix",S.projectionMatrix),At.setValue(L,"viewMatrix",S.matrixWorldInverse);const Hn=At.map.cameraPosition;Hn!==void 0&&Hn.setValue(L,Xe.setFromMatrixPosition(S.matrixWorld)),tt.logarithmicDepthBuffer&&At.setValue(L,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(O.isMeshPhongMaterial||O.isMeshToonMaterial||O.isMeshLambertMaterial||O.isMeshBasicMaterial||O.isMeshStandardMaterial||O.isShaderMaterial)&&At.setValue(L,"isOrthographic",S.isOrthographicCamera===!0),I!==S&&(I=S,Qn=!0,di=!0)}if(et.needsLights&&(Jt.state.directionalShadowMap.length>0&&At.setValue(L,"directionalShadowMap",Jt.state.directionalShadowMap,F),Jt.state.spotShadowMap.length>0&&At.setValue(L,"spotShadowMap",Jt.state.spotShadowMap,F),Jt.state.pointShadowMap.length>0&&At.setValue(L,"pointShadowMap",Jt.state.pointShadowMap,F)),H.isSkinnedMesh){At.setOptional(L,H,"bindMatrix"),At.setOptional(L,H,"bindMatrixInverse");const Nt=H.skeleton;Nt&&(Nt.boneTexture===null&&Nt.computeBoneTexture(),At.setValue(L,"boneTexture",Nt.boneTexture,F))}H.isBatchedMesh&&(At.setOptional(L,H,"batchingTexture"),At.setValue(L,"batchingTexture",H._matricesTexture,F),At.setOptional(L,H,"batchingIdTexture"),At.setValue(L,"batchingIdTexture",H._indirectTexture,F),At.setOptional(L,H,"batchingColorTexture"),H._colorsTexture!==null&&At.setValue(L,"batchingColorTexture",H._colorsTexture,F));const Vn=V.morphAttributes;if((Vn.position!==void 0||Vn.normal!==void 0||Vn.color!==void 0)&&xe.update(H,V,on),(Qn||et.receiveShadow!==H.receiveShadow)&&(et.receiveShadow=H.receiveShadow,At.setValue(L,"receiveShadow",H.receiveShadow)),(O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial)&&O.envMap===null&&U.environment!==null&&(zt.envMapIntensity.value=U.environmentIntensity),zt.dfgLUT!==void 0&&(zt.dfgLUT.value=Dm()),Qn&&(At.setValue(L,"toneMappingExposure",T.toneMappingExposure),et.needsLights&&bt(zt,di),Ce&&O.fog===!0&&we.refreshFogUniforms(zt,Ce),we.refreshMaterialUniforms(zt,O,ge,de,R.state.transmissionRenderTarget[S.id]),Hs.upload(L,Ne(et),zt,F)),O.isShaderMaterial&&O.uniformsNeedUpdate===!0&&(Hs.upload(L,Ne(et),zt,F),O.uniformsNeedUpdate=!1),O.isSpriteMaterial&&At.setValue(L,"center",H.center),At.setValue(L,"modelViewMatrix",H.modelViewMatrix),At.setValue(L,"normalMatrix",H.normalMatrix),At.setValue(L,"modelMatrix",H.matrixWorld),O.isShaderMaterial||O.isRawShaderMaterial){const Nt=O.uniformsGroups;for(let Hn=0,hi=Nt.length;Hn<hi;Hn++){const Qa=Nt[Hn];ve.update(Qa,on),ve.bind(Qa,on)}}return on}function bt(S,U){S.ambientLightColor.needsUpdate=U,S.lightProbe.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function wt(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(S,U,V){const O=_.get(S);O.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,O.__autoAllocateDepthBuffer===!1&&(O.__useRenderToTexture=!1),_.get(S.texture).__webglTexture=U,_.get(S.depthTexture).__webglTexture=O.__autoAllocateDepthBuffer?void 0:V,O.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){const V=_.get(S);V.__webglFramebuffer=U,V.__useDefaultFramebuffer=U===void 0};const it=L.createFramebuffer();this.setRenderTarget=function(S,U=0,V=0){E=S,C=U,N=V;let O=null,H=!1,Ce=!1;if(S){const Ue=_.get(S);if(Ue.__useDefaultFramebuffer!==void 0){Me.bindFramebuffer(L.FRAMEBUFFER,Ue.__webglFramebuffer),z.copy(S.viewport),B.copy(S.scissor),ee=S.scissorTest,Me.viewport(z),Me.scissor(B),Me.setScissorTest(ee),G=-1;return}else if(Ue.__webglFramebuffer===void 0)F.setupRenderTarget(S);else if(Ue.__hasExternalTextures)F.rebindTextures(S,_.get(S.texture).__webglTexture,_.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){const dt=S.depthTexture;if(Ue.__boundDepthTexture!==dt){if(dt!==null&&_.has(dt)&&(S.width!==dt.image.width||S.height!==dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");F.setupDepthRenderbuffer(S)}}const Ye=S.texture;(Ye.isData3DTexture||Ye.isDataArrayTexture||Ye.isCompressedArrayTexture)&&(Ce=!0);const Qe=_.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Qe[U])?O=Qe[U][V]:O=Qe[U],H=!0):S.samples>0&&F.useMultisampledRTT(S)===!1?O=_.get(S).__webglMultisampledFramebuffer:Array.isArray(Qe)?O=Qe[V]:O=Qe,z.copy(S.viewport),B.copy(S.scissor),ee=S.scissorTest}else z.copy(q).multiplyScalar(ge).floor(),B.copy(K).multiplyScalar(ge).floor(),ee=te;if(V!==0&&(O=it),Me.bindFramebuffer(L.FRAMEBUFFER,O)&&Me.drawBuffers(S,O),Me.viewport(z),Me.scissor(B),Me.setScissorTest(ee),H){const Ue=_.get(S.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+U,Ue.__webglTexture,V)}else if(Ce){const Ue=U;for(let Ye=0;Ye<S.textures.length;Ye++){const Qe=_.get(S.textures[Ye]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Ye,Qe.__webglTexture,V,Ue)}}else if(S!==null&&V!==0){const Ue=_.get(S.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ue.__webglTexture,V)}G=-1},this.readRenderTargetPixels=function(S,U,V,O,H,Ce,ze,Ue=0){if(!(S&&S.isWebGLRenderTarget)){_t("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ye=_.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ze!==void 0&&(Ye=Ye[ze]),Ye){Me.bindFramebuffer(L.FRAMEBUFFER,Ye);try{const Qe=S.textures[Ue],dt=Qe.format,ct=Qe.type;if(S.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Ue),!tt.textureFormatReadable(dt)){_t("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!tt.textureTypeReadable(ct)){_t("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-O&&V>=0&&V<=S.height-H&&L.readPixels(U,V,O,H,ne.convert(dt),ne.convert(ct),Ce)}finally{const Qe=E!==null?_.get(E).__webglFramebuffer:null;Me.bindFramebuffer(L.FRAMEBUFFER,Qe)}}},this.readRenderTargetPixelsAsync=async function(S,U,V,O,H,Ce,ze,Ue=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ye=_.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ze!==void 0&&(Ye=Ye[ze]),Ye)if(U>=0&&U<=S.width-O&&V>=0&&V<=S.height-H){Me.bindFramebuffer(L.FRAMEBUFFER,Ye);const Qe=S.textures[Ue],dt=Qe.format,ct=Qe.type;if(S.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Ue),!tt.textureFormatReadable(dt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!tt.textureTypeReadable(ct))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const je=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,je),L.bufferData(L.PIXEL_PACK_BUFFER,Ce.byteLength,L.STREAM_READ),L.readPixels(U,V,O,H,ne.convert(dt),ne.convert(ct),0);const Et=E!==null?_.get(E).__webglFramebuffer:null;Me.bindFramebuffer(L.FRAMEBUFFER,Et);const Dt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await eu(L,Dt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,je),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,Ce),L.deleteBuffer(je),L.deleteSync(Dt),Ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,V=0){const O=Math.pow(2,-V),H=Math.floor(S.image.width*O),Ce=Math.floor(S.image.height*O),ze=U!==null?U.x:0,Ue=U!==null?U.y:0;F.setTexture2D(S,0),L.copyTexSubImage2D(L.TEXTURE_2D,V,0,0,ze,Ue,H,Ce),Me.unbindTexture()};const k=L.createFramebuffer(),ht=L.createFramebuffer();this.copyTextureToTexture=function(S,U,V=null,O=null,H=0,Ce=0){let ze,Ue,Ye,Qe,dt,ct,je,Et,Dt;const Lt=S.isCompressedTexture?S.mipmaps[Ce]:S.image;if(V!==null)ze=V.max.x-V.min.x,Ue=V.max.y-V.min.y,Ye=V.isBox3?V.max.z-V.min.z:1,Qe=V.min.x,dt=V.min.y,ct=V.isBox3?V.min.z:0;else{const zt=Math.pow(2,-H);ze=Math.floor(Lt.width*zt),Ue=Math.floor(Lt.height*zt),S.isDataArrayTexture?Ye=Lt.depth:S.isData3DTexture?Ye=Math.floor(Lt.depth*zt):Ye=1,Qe=0,dt=0,ct=0}O!==null?(je=O.x,Et=O.y,Dt=O.z):(je=0,Et=0,Dt=0);const Tt=ne.convert(U.format),Vt=ne.convert(U.type);let et;U.isData3DTexture?(F.setTexture3D(U,0),et=L.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(F.setTexture2DArray(U,0),et=L.TEXTURE_2D_ARRAY):(F.setTexture2D(U,0),et=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,U.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,U.unpackAlignment);const Jt=L.getParameter(L.UNPACK_ROW_LENGTH),St=L.getParameter(L.UNPACK_IMAGE_HEIGHT),on=L.getParameter(L.UNPACK_SKIP_PIXELS),gn=L.getParameter(L.UNPACK_SKIP_ROWS),Qn=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Lt.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Lt.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Qe),L.pixelStorei(L.UNPACK_SKIP_ROWS,dt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,ct);const di=S.isDataArrayTexture||S.isData3DTexture,At=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){const zt=_.get(S),Vn=_.get(U),Nt=_.get(zt.__renderTarget),Hn=_.get(Vn.__renderTarget);Me.bindFramebuffer(L.READ_FRAMEBUFFER,Nt.__webglFramebuffer),Me.bindFramebuffer(L.DRAW_FRAMEBUFFER,Hn.__webglFramebuffer);for(let hi=0;hi<Ye;hi++)di&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,_.get(S).__webglTexture,H,ct+hi),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,_.get(U).__webglTexture,Ce,Dt+hi)),L.blitFramebuffer(Qe,dt,ze,Ue,je,Et,ze,Ue,L.DEPTH_BUFFER_BIT,L.NEAREST);Me.bindFramebuffer(L.READ_FRAMEBUFFER,null),Me.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(H!==0||S.isRenderTargetTexture||_.has(S)){const zt=_.get(S),Vn=_.get(U);Me.bindFramebuffer(L.READ_FRAMEBUFFER,k),Me.bindFramebuffer(L.DRAW_FRAMEBUFFER,ht);for(let Nt=0;Nt<Ye;Nt++)di?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,zt.__webglTexture,H,ct+Nt):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,zt.__webglTexture,H),At?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Vn.__webglTexture,Ce,Dt+Nt):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Vn.__webglTexture,Ce),H!==0?L.blitFramebuffer(Qe,dt,ze,Ue,je,Et,ze,Ue,L.COLOR_BUFFER_BIT,L.NEAREST):At?L.copyTexSubImage3D(et,Ce,je,Et,Dt+Nt,Qe,dt,ze,Ue):L.copyTexSubImage2D(et,Ce,je,Et,Qe,dt,ze,Ue);Me.bindFramebuffer(L.READ_FRAMEBUFFER,null),Me.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else At?S.isDataTexture||S.isData3DTexture?L.texSubImage3D(et,Ce,je,Et,Dt,ze,Ue,Ye,Tt,Vt,Lt.data):U.isCompressedArrayTexture?L.compressedTexSubImage3D(et,Ce,je,Et,Dt,ze,Ue,Ye,Tt,Lt.data):L.texSubImage3D(et,Ce,je,Et,Dt,ze,Ue,Ye,Tt,Vt,Lt):S.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,Ce,je,Et,ze,Ue,Tt,Vt,Lt.data):S.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,Ce,je,Et,Lt.width,Lt.height,Tt,Lt.data):L.texSubImage2D(L.TEXTURE_2D,Ce,je,Et,ze,Ue,Tt,Vt,Lt);L.pixelStorei(L.UNPACK_ROW_LENGTH,Jt),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,St),L.pixelStorei(L.UNPACK_SKIP_PIXELS,on),L.pixelStorei(L.UNPACK_SKIP_ROWS,gn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Qn),Ce===0&&U.generateMipmaps&&L.generateMipmap(et),Me.unbindTexture()},this.initRenderTarget=function(S){_.get(S).__webglFramebuffer===void 0&&F.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?F.setTextureCube(S,0):S.isData3DTexture?F.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?F.setTexture2DArray(S,0):F.setTexture2D(S,0),Me.unbindTexture()},this.resetState=function(){C=0,N=0,E=null,Me.reset(),le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}}class Um{segs;cols;count;size;pos;prevPos;vel;uvs;frontIndices;backIndices;distConstraints=[];bendConstraints=[];creases=[];grabIdx=-1;grabNeighbors=[];anchorVertices=[];grabTarget=[0,0,0];lastBendEnergy=0;constructor(e=16,t=2.24){this.segs=e,this.cols=e+1,this.count=this.cols*this.cols,this.size=t,this.pos=new Float32Array(this.count*3),this.prevPos=new Float32Array(this.count*3),this.vel=new Float32Array(this.count*3),this.uvs=new Float32Array(this.count*2);const n=e*e*2;this.frontIndices=new Uint16Array(n*3),this.backIndices=new Uint16Array(n*3),this.buildTopology(),this.resetVirgin()}idx(e,t){return t*this.cols+e}buildTopology(){const e=this.segs;for(let a=0;a<=e;a++)for(let o=0;o<=e;o++){const c=this.idx(o,a),l=o/e,u=a/e;this.uvs[c*2]=l,this.uvs[c*2+1]=u,this.pos[c*3]=(l-.5)*this.size,this.pos[c*3+1]=.012,this.pos[c*3+2]=(u-.5)*this.size}let t=0;const n=new Map,s=(a,o,c)=>{this.frontIndices[t]=a,this.frontIndices[t+1]=o,this.frontIndices[t+2]=c,this.backIndices[t]=a,this.backIndices[t+1]=c,this.backIndices[t+2]=o,t+=3;const l=[[a,o,c],[o,c,a],[c,a,o]];for(const[u,h,d]of l){const g=Math.min(u,h),v=Math.max(u,h),b=`${g}_${v}`;let p=n.get(b);p||(p={i:g,j:v,wings:[]},n.set(b,p)),p.wings.push(d)}};for(let a=0;a<e;a++)for(let o=0;o<e;o++){const c=this.idx(o,a),l=this.idx(o+1,a),u=this.idx(o,a+1),h=this.idx(o+1,a+1);(a+o)%2===0?(s(c,u,h),s(c,h,l)):(s(c,u,l),s(l,u,h))}const r=(a,o)=>{const c=this.pos[a*3]-this.pos[o*3],l=this.pos[a*3+1]-this.pos[o*3+1],u=this.pos[a*3+2]-this.pos[o*3+2];this.distConstraints.push({i:a,j:o,restLen:Math.hypot(c,l,u)})};for(const a of n.values())if(r(a.i,a.j),a.wings.length===2){const o=this.uvs[a.i*2],c=this.uvs[a.i*2+1],l=this.uvs[a.j*2],u=this.uvs[a.j*2+1],h=l-o,d=u-c,g=Math.hypot(h,d)||1,[v,b]=a.wings,p=h*(this.uvs[v*2+1]-c)-d*(this.uvs[v*2]-o),f=p<0?v:b,y=p<0?b:v;this.bendConstraints.push({i:a.i,j:a.j,k:f,l:y,restAngle:0,stiffness:.42,creaseMemory:0,midU:.5*(o+l),midV:.5*(c+u),dirU:h/g,dirV:d/g})}for(let a=0;a<e;a++)for(let o=0;o<e;o++)(a+o)%2===0?r(this.idx(o+1,a),this.idx(o,a+1)):r(this.idx(o,a),this.idx(o+1,a+1))}resetVirgin(){const e=this.segs;for(let t=0;t<=e;t++)for(let n=0;n<=e;n++){const s=this.idx(n,t),r=n/e,a=t/e,o=(r-.5)*this.size,c=.012,l=(a-.5)*this.size;this.pos[s*3]=o,this.pos[s*3+1]=c,this.pos[s*3+2]=l,this.prevPos[s*3]=o,this.prevPos[s*3+1]=c,this.prevPos[s*3+2]=l,this.vel[s*3]=0,this.vel[s*3+1]=0,this.vel[s*3+2]=0}for(const t of this.bendConstraints)t.restAngle=0,t.stiffness=.42,t.creaseMemory=0;this.creases.length=0,this.grabIdx=-1,this.anchorVertices=[]}flattenWithMemory(){const e=this.segs;for(let t=0;t<=e;t++)for(let n=0;n<=e;n++){const s=this.idx(n,t),r=n/e,a=t/e,o=(r-.5)*this.size,c=.014,l=(a-.5)*this.size;this.pos[s*3]=o,this.pos[s*3+1]=c,this.pos[s*3+2]=l,this.prevPos[s*3]=o,this.prevPos[s*3+1]=c,this.prevPos[s*3+2]=l,this.vel[s*3]=0,this.vel[s*3+1]=0,this.vel[s*3+2]=0}for(const t of this.bendConstraints)t.restAngle*=.28;this.grabIdx=-1,this.anchorVertices=[]}foldHalfAlongLine(e,t,n,s,r,a){const o=(e-.5)*this.size,c=(t-.5)*this.size,l=(n-.5)*this.size,u=(s-.5)*this.size;let h=l-o,d=u-c;const g=Math.hypot(h,d)||1;h/=g,d/=g;const v=-d,b=h,p=Math.max(0,Math.min(1.42,r)),f=Math.cos(p),y=Math.sin(p);for(let w=0;w<this.count;w++){const m=w*3,R=this.pos[m]-o,M=this.pos[m+1]-.012,P=this.pos[m+2]-c,x=R*v+P*b;if(x*a>.002){const T=R*h+P*d,W=Math.abs(x),C=(W*f-M*y)*a,N=W*y+M*f,E=o+h*T+v*C,G=.012+Math.max(0,N),I=c+d*T+b*C;this.pos[m]=E,this.pos[m+1]=G,this.pos[m+2]=I,this.prevPos[m]=E,this.prevPos[m+1]=G,this.prevPos[m+2]=I}}}scoreCrease(e,t,n,s,r,a=.85){const o=n-e,c=s-t,l=Math.hypot(o,c);if(l<.06)return 0;this.creases.push({u0:e,v0:t,u1:n,v1:s,sign:r});const u=o/l,h=c/l;let d=0;const g=r===1?-a:a;for(const v of this.bendConstraints){const b=v.midU-e,p=v.midV-t,f=Math.max(0,Math.min(l,b*u+p*h)),y=e+u*f,w=t+h*f,m=Math.hypot(v.midU-y,v.midV-w),R=Math.abs(v.dirU*u+v.dirV*h);if(m<.072&&R>.56){const P=(1-m/.072)*R;v.restAngle=Math.max(-1.65,Math.min(1.65,v.restAngle*.25+g*P)),v.stiffness=Math.max(.2,v.stiffness*(1-.32*P)),v.creaseMemory=Math.min(1,v.creaseMemory+.9*P),d++}}return d}applyPreset(e){if(this.resetVirgin(),e==="diagonal")this.scoreCrease(.32,.02,.98,.68,-1,.92),this.foldHalfAlongLine(.32,.02,.98,.68,.88,-1);else if(e==="accordion"){this.scoreCrease(.25,.02,.25,.98,1,1.15),this.scoreCrease(.5,.02,.5,.98,-1,1.15),this.scoreCrease(.75,.02,.75,.98,1,1.15);const t=this.segs;for(let n=0;n<=t;n++)for(let s=0;s<=t;s++){const r=this.idx(s,n),a=s/t,o=n/t,c=Math.abs(a*2%1-.5)*2,l=(a-.5)*this.size*.8,u=.014+c*.36,h=(o-.5)*this.size;this.pos[r*3]=l,this.pos[r*3+1]=u,this.pos[r*3+2]=h,this.prevPos[r*3]=l,this.prevPos[r*3+1]=u,this.prevPos[r*3+2]=h}}else this.scoreCrease(.02,.02,.98,.98,-1,.95),this.scoreCrease(.98,.02,.02,.98,1,.72),this.foldHalfAlongLine(.02,.02,.98,.98,.86,1)}beginGrab(e,t){this.grabIdx=e,this.grabTarget=[...t],this.grabNeighbors=[],this.anchorVertices=[];const n=this.uvs[e*2],s=this.uvs[e*2+1];for(let r=0;r<this.count;r++){const a=Math.hypot(this.uvs[r*2]-n,this.uvs[r*2+1]-s);a<.16?this.grabNeighbors.push({idx:r,weight:Math.pow(1-a/.16,1.35)}):a>.68&&this.pos[r*3+1]<.25&&this.anchorVertices.push({idx:r,x:this.pos[r*3],z:this.pos[r*3+2]})}}updateGrab(e){this.grabTarget[0]=e[0],this.grabTarget[1]=Math.min(1.05,Math.max(.03,e[1])),this.grabTarget[2]=e[2]}endGrab(){this.grabIdx=-1,this.grabNeighbors=[],this.anchorVertices=[]}step(e){const n=Math.min(.022,e)/8,s=-5.2,r=Math.pow(.84,1/8);let a=0;for(let o=0;o<8;o++){for(let c=0;c<this.count;c++){const l=c*3;this.prevPos[l]=this.pos[l],this.prevPos[l+1]=this.pos[l+1],this.prevPos[l+2]=this.pos[l+2],this.vel[l]*=r,this.vel[l+1]=(this.vel[l+1]+s*n)*r,this.vel[l+2]*=r,this.pos[l]+=this.vel[l]*n,this.pos[l+1]+=this.vel[l+1]*n,this.pos[l+2]+=this.vel[l+2]*n}if(this.grabIdx>=0){const c=this.grabIdx*3;for(const l of this.grabNeighbors){const u=l.idx*3,h=.26*l.weight,d=this.grabTarget[0]+(this.pos[u]-this.pos[c])*.78,g=Math.max(.02,this.grabTarget[1]+(this.pos[u+1]-this.pos[c+1])*.78),v=this.grabTarget[2]+(this.pos[u+2]-this.pos[c+2])*.78;this.pos[u]+=(d-this.pos[u])*h,this.pos[u+1]+=(g-this.pos[u+1])*h,this.pos[u+2]+=(v-this.pos[u+2])*h}for(const l of this.anchorVertices){const u=l.idx*3;this.pos[u]+=(l.x-this.pos[u])*.55,this.pos[u+2]+=(l.z-this.pos[u+2])*.55,this.pos[u+1]=Math.min(this.pos[u+1],.016)}}for(let c=0;c<4;c++)for(let l=0;l<this.distConstraints.length;l++){const u=this.distConstraints[l],h=u.i*3,d=u.j*3,g=this.pos[d]-this.pos[h],v=this.pos[d+1]-this.pos[h+1],b=this.pos[d+2]-this.pos[h+2],p=Math.hypot(g,v,b);if(p<1e-6)continue;const f=.5*((p-u.restLen)/p),y=g*f,w=v*f,m=b*f;this.pos[h]+=y,this.pos[h+1]+=w,this.pos[h+2]+=m,this.pos[d]-=y,this.pos[d+1]-=w,this.pos[d+2]-=m}for(let c=0;c<this.bendConstraints.length;c++){const l=this.bendConstraints[c],u=l.i*3,h=l.j*3,d=l.k*3,g=l.l*3,v=this.pos[h]-this.pos[u],b=this.pos[h+1]-this.pos[u+1],p=this.pos[h+2]-this.pos[u+2],f=Math.hypot(v,b,p);if(f<1e-5)continue;const y=v/f,w=b/f,m=p/f,R=this.pos[d]-this.pos[u],M=this.pos[d+1]-this.pos[u+1],P=this.pos[d+2]-this.pos[u+2],x=this.pos[g]-this.pos[u],T=this.pos[g+1]-this.pos[u+1],W=this.pos[g+2]-this.pos[u+2];let C=b*P-p*M,N=p*R-v*P,E=v*M-b*R;const G=Math.hypot(C,N,E);let I=T*p-W*b,z=W*v-x*p,B=x*b-T*v;const ee=Math.hypot(I,z,B);if(G<1e-6||ee<1e-6)continue;C/=G,N/=G,E/=G,I/=ee,z/=ee,B/=ee;const j=Math.max(-1,Math.min(1,C*I+N*z+E*B)),me=N*B-E*z,be=E*I-C*B,de=C*z-N*I,ge=-(me*y+be*w+de*m),De=Math.atan2(ge,j)-l.restAngle;if(this.grabIdx>=0&&Math.abs(De)>.24&&o===0){const Xe=(Math.abs(De)-.24)*.065*Math.sign(De);l.restAngle=Math.max(-1.85,Math.min(1.85,l.restAngle+Xe)),l.creaseMemory=Math.min(1,l.creaseMemory+Math.abs(Xe)*1.15),l.stiffness=Math.max(.18,l.stiffness-Math.abs(Xe)*.05),a+=Math.abs(Xe)}const q=Math.max(-.016,Math.min(.016,De*l.stiffness*.024));if(Math.abs(q)<1e-6)continue;const K=C*q,te=N*q,_e=E*q,se=I*q,Se=z*q,st=B*q;this.pos[d]-=K,this.pos[d+1]-=te,this.pos[d+2]-=_e,this.pos[g]-=se,this.pos[g+1]-=Se,this.pos[g+2]-=st,this.pos[u]+=.5*(K+se),this.pos[u+1]+=.5*(te+Se),this.pos[u+2]+=.5*(_e+st),this.pos[h]+=.5*(K+se),this.pos[h+1]+=.5*(te+Se),this.pos[h+2]+=.5*(_e+st)}for(let c=0;c<this.count;c++){const l=c*3;this.pos[l+1]<.012&&(this.pos[l+1]=.012,this.pos[l]=this.prevPos[l]+(this.pos[l]-this.prevPos[l])*.45,this.pos[l+2]=this.prevPos[l+2]+(this.pos[l+2]-this.prevPos[l+2])*.45),this.pos[l]=Math.max(-2.3,Math.min(2.3,this.pos[l])),this.pos[l+2]=Math.max(-2.2,Math.min(2.2,this.pos[l+2])),this.pos[l+1]=Math.min(1.55,this.pos[l+1]),this.vel[l]=(this.pos[l]-this.prevPos[l])/n,this.vel[l+1]=(this.pos[l+1]-this.prevPos[l+1])/n,this.vel[l+2]=(this.pos[l+2]-this.prevPos[l+2])/n;const u=Math.hypot(this.vel[l],this.vel[l+1],this.vel[l+2]);if(u>3.8){const h=3.8/u;this.vel[l]*=h,this.vel[l+1]*=h,this.vel[l+2]*=h}}}return this.lastBendEnergy=a,a}getAverageCreaseMemory(){let e=0;for(const t of this.bendConstraints)e+=t.creaseMemory;return e/Math.max(1,this.bendConstraints.length)}getMaxElevation(){let e=0;for(let t=0;t<this.count;t++){const n=this.pos[t*3+1];n>e&&(e=n)}return e}}class Im{channel=null;hub;noiseBuf=null;lastRustle=0;constructor(e){this.hub=e}ensure(){if(!this.channel&&(this.channel=this.hub.createChannel(.75),this.channel)){const{ctx:e}=this.channel,t=e.sampleRate*1;this.noiseBuf=e.createBuffer(1,t,e.sampleRate);const n=this.noiseBuf.getChannelData(0);for(let s=0;s<t;s++)n[s]=(Math.random()*2-1)*(Math.random()<.3?1:.45)}return this.channel}playScore(){if(!this.hub.isEnabled())return;const e=this.ensure();if(!e||!this.noiseBuf)return;const{ctx:t,bus:n}=e,s=t.currentTime,r=t.createBufferSource();r.buffer=this.noiseBuf;const a=t.createBiquadFilter();a.type="bandpass",a.frequency.setValueAtTime(1750,s),a.frequency.exponentialRampToValueAtTime(3400,s+.16),a.Q.value=3.2;const o=t.createGain();o.gain.setValueAtTime(1e-4,s),o.gain.linearRampToValueAtTime(.18,s+.025),o.gain.exponentialRampToValueAtTime(1e-4,s+.21),r.connect(a).connect(o).connect(n),r.start(s),r.stop(s+.23)}playRustle(e){if(!this.hub.isEnabled()||e<.03)return;const t=performance.now();if(t-this.lastRustle<110)return;this.lastRustle=t;const n=this.ensure();if(!n||!this.noiseBuf)return;const{ctx:s,bus:r}=n,a=s.currentTime,o=s.createBufferSource();o.buffer=this.noiseBuf,o.playbackRate.value=.85+Math.random()*.45;const c=s.createBiquadFilter();c.type="bandpass",c.frequency.value=1100+Math.min(1,e)*2200,c.Q.value=1.9;const l=s.createGain(),u=Math.min(.22,.04+e*.24);l.gain.setValueAtTime(1e-4,a),l.gain.linearRampToValueAtTime(u,a+.014),l.gain.exponentialRampToValueAtTime(1e-4,a+.14),o.connect(c).connect(l).connect(r),o.start(a,Math.random()*.5,.16)}dispose(){this.channel?.dispose(),this.channel=null,this.noiseBuf=null}}function ll(i,e){const t=document.createElement("canvas");t.width=768,t.height=768;const n=t.getContext("2d");Ua(n,t.width,t.height,i,e);const s=new Tu(t);return s.colorSpace=tn,s.anisotropy=4,{canvas:t,ctx2d:n,tex:s}}function Ua(i,e,t,n,s){i.fillStyle=n,i.fillRect(0,0,e,t),i.strokeStyle=`rgba(92, 76, 62, ${s*.32})`,i.lineWidth=1;for(let r=0;r<t;r+=6)i.beginPath(),i.moveTo(0,r),i.lineTo(e,r),i.stroke();for(let r=0;r<4200;r++){const a=Math.random()*e,o=Math.random()*t,c=2+Math.random()*8,l=Math.random()*Math.PI;i.strokeStyle=Math.random()>.5?`rgba(255, 250, 240, ${s})`:`rgba(80, 64, 52, ${s*.7})`,i.beginPath(),i.moveTo(a,o),i.lineTo(a+Math.cos(l)*c,o+Math.sin(l)*c),i.stroke()}i.strokeStyle="rgba(60, 48, 40, 0.08)",i.lineWidth=2,i.strokeRect(10,10,e-20,t-20)}function cl(i,e,t,n,s,r,a,o,c){i.save(),i.beginPath(),i.moveTo(n*e,(1-s)*t),i.lineTo(r*e,(1-a)*t),i.setLineDash(o===1?[10,6]:[4,5]),i.lineWidth=2.4,i.strokeStyle=c?o===1?"rgba(255, 238, 224, 0.58)":"rgba(68, 16, 8, 0.42)":o===1?"rgba(182, 58, 36, 0.48)":"rgba(56, 52, 46, 0.46)",i.stroke(),i.setLineDash([]),i.lineWidth=6,i.strokeStyle=c?"rgba(255, 232, 215, 0.14)":"rgba(120, 105, 92, 0.10)",i.stroke(),i.restore()}const Fm={meta:{index:"03",id:"crease-memory",slug:"crease-memory",titleZh:"折痕记忆",titleEn:"Crease Memory",medium:"Three.js · 3D XPBD 弹性薄壳与折痕塑性力学",tagline:"在棉白与朱砂双面 3D 实体纸张上划出山谷折痕并亲手捏角翻折，累积纸张折痕记忆。",accent:"#c94127",bgTone:"#e6dfd5",textTone:"#241f1b"},mount(i){const e=document.createElement("section");e.className="crease-root",e.dataset.tool="fold",e.setAttribute("aria-label","折痕记忆 3D 实体折纸物理体验");const t=document.createElement("canvas");t.className="crease-canvas",e.appendChild(t);const n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("class","crease-overlay-svg");const s=document.createElementNS("http://www.w3.org/2000/svg","line");s.setAttribute("stroke","#c94127"),s.setAttribute("stroke-width","2"),s.setAttribute("stroke-dasharray","6 5"),s.setAttribute("visibility","hidden"),n.appendChild(s),e.appendChild(n);const r=document.createElement("header");r.className="crease-top";const a=document.createElement("button");a.type="button",a.className="crease-chip",a.textContent="← 展厅",a.addEventListener("click",()=>i.navigate("/"));const o=document.createElement("div");o.className="crease-brand",o.innerHTML='<div class="crease-kicker">03 · CREASE MEMORY</div><h1 class="crease-title">折痕记忆</h1>';const c=document.createElement("button");c.type="button",c.className="crease-chip";const l=J=>{c.textContent=J?"纸声：开":"纸声：关",c.setAttribute("aria-pressed",String(J))};l(i.audio.isEnabled()),c.addEventListener("click",()=>{i.audio.toggle()});const u=i.audio.onChange(l);r.append(a,o,c),e.appendChild(r);const h=document.createElement("div");h.className="crease-memory-tag",h.textContent="已刻折痕 0 · 塑性记忆 0%",e.appendChild(h);const d=document.createElement("div");d.className="crease-bottom";const g=document.createElement("div");g.className="crease-guide",g.textContent="「提折」模式下直接捏起任意纸角拉升翻折，朱砂内面即刻翻出；切至「山折/谷折」在纸面两点划出永久折痕；右键或方向键旋转视角。";const v=document.createElement("div");v.className="crease-toolbar";const b=document.createElement("div");b.className="crease-seg",b.setAttribute("role","group"),b.setAttribute("aria-label","操作模式");const p=[{id:"fold",label:"提折纸角"},{id:"score-m",label:"划山折 ▲"},{id:"score-v",label:"划谷折 ▼"},{id:"orbit",label:"环绕"}],f=new Map;for(const J of p){const Ne=document.createElement("button");Ne.type="button",Ne.className="crease-btn",Ne.textContent=J.label,Ne.setAttribute("aria-pressed",String(J.id==="fold")),Ne.addEventListener("click",()=>we(J.id)),f.set(J.id,Ne),b.appendChild(Ne)}const y=document.createElement("div");y.className="crease-seg";const w=[{id:"diagonal",label:"斜折起势"},{id:"accordion",label:"屏风折"},{id:"bird",label:"穹顶折"}];for(const J of w){const Ne=document.createElement("button");Ne.type="button",Ne.className="crease-btn",Ne.textContent=J.label,Ne.addEventListener("click",()=>tt(J.id)),y.appendChild(Ne)}const m=document.createElement("div");m.className="crease-seg";const R=document.createElement("button");R.type="button",R.className="crease-btn",R.textContent="压平(留痕)";const M=document.createElement("button");M.type="button",M.className="crease-btn",M.textContent="换新棉纸",m.append(R,M),v.append(b,y,m),d.append(g,v),e.appendChild(d),i.container.appendChild(e);let P;try{P=new ec({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch{return Bi(e,"当前环境无法初始化 Three.js WebGL 渲染器","《折痕记忆》需要 WebGL 实时渲染三维弹性纸面与软阴影。",()=>i.navigate("/")),{unmount(){u(),e.remove()}}}P.shadowMap.enabled=!0,P.shadowMap.type=gl,P.toneMapping=js,P.toneMappingExposure=1.06;const x=P.getContext(),T=x.getExtension("WEBGL_debug_renderer_info"),W=String(T?x.getParameter(T.UNMASKED_RENDERER_WEBGL):x.getParameter(x.RENDERER)),C=new Nl;C.background=new mt("#5b5e63"),C.fog=new Ya("#5b5e63",9,20);const N=new nn(35,1,.1,40),E=new Xl("#fffdf8","#484c52",.96);C.add(E);const G=new $s("#fff8ed",1.52);G.position.set(3,5.2,2.8),G.castShadow=!0,G.shadow.mapSize.set(1024,1024),G.shadow.camera.near=1,G.shadow.camera.far=14,G.shadow.camera.left=-2.6,G.shadow.camera.right=2.6,G.shadow.camera.top=2.6,G.shadow.camera.bottom=-2.6,G.shadow.bias=-4e-4,G.shadow.normalBias=.012,C.add(G);const I=new $s("#ffd7c2",.42);I.position.set(-3.2,2.5,-2.6),C.add(I);const z=new Hi(20,20),B=new Ci({color:"#565a60",roughness:.9,metalness:.04}),ee=new Zt(z,B);ee.rotation.x=-Math.PI/2,ee.position.y=0,ee.receiveShadow=!0,C.add(ee);const j=[new Y(-1.38,.002,-1.38),new Y(1.38,.002,-1.38),new Y(1.38,.002,1.38),new Y(-1.38,.002,1.38),new Y(-1.38,.002,-1.38)],me=new $t().setFromPoints(j),be=new Ka({color:"#c4bfb6",transparent:!0,opacity:.34}),de=new kl(me,be);C.add(de);const ge=new Um(16,2.24),$e=new Im(i.audio),De=new Oi("crease-memory",W),q=ll("#f6f1e8",.14),K=ll("#c94127",.11),te=new Float32Array(ge.pos.length),_e=new Float32Array(ge.pos.length);te.set(ge.pos),_e.set(ge.pos);const se=new $t;se.setAttribute("position",new kt(te,3)),se.setAttribute("uv",new kt(ge.uvs,2)),se.setIndex(new kt(ge.frontIndices,1)),se.computeVertexNormals();const Se=new $t;Se.setAttribute("position",new kt(_e,3)),Se.setAttribute("uv",new kt(ge.uvs,2)),Se.setIndex(new kt(ge.backIndices,1)),Se.computeVertexNormals();const st=new Ci({map:q.tex,roughness:.84,metalness:0,side:An}),Xe=new Ci({map:K.tex,roughness:.62,metalness:.04,side:An}),Je=new Zt(se,st);Je.castShadow=!0,Je.receiveShadow=!0;const Ve=new Zt(Se,Xe);Ve.castShadow=!0,Ve.receiveShadow=!0,C.add(Je,Ve);const Ae=new os(.032,16,16),rt=new Ci({color:"#c94127",roughness:.35,emissive:"#6e1a0c",emissiveIntensity:.25}),L=new Zt(Ae,rt);L.visible=!1,C.add(L);function Ke(){Ua(q.ctx2d,q.canvas.width,q.canvas.height,"#f6f1e8",.14),Ua(K.ctx2d,K.canvas.width,K.canvas.height,"#c94127",.11);for(const J of ge.creases)cl(q.ctx2d,q.canvas.width,q.canvas.height,J.u0,J.v0,J.u1,J.v1,J.sign,!1),cl(K.ctx2d,K.canvas.width,K.canvas.height,J.u0,J.v0,J.u1,J.v1,J.sign,!0);q.tex.needsUpdate=!0,K.tex.needsUpdate=!0}function He(){const J=Math.round(ge.getAverageCreaseMemory()*100);h.textContent=`已刻折痕 ${ge.creases.length} · 塑性记忆 ${J}%`}function tt(J){ge.applyPreset(J),Ke(),$e.playScore(),He()}ge.applyPreset("diagonal"),Ke(),He(),R.addEventListener("click",()=>{ge.flattenWithMemory(),$e.playRustle(.35),He()}),M.addEventListener("click",()=>{ge.resetVirgin(),Ke(),$e.playRustle(.45),He()});let Me="fold",A=.58,_=.58,F=.84,Z=.84,re=5.25,$=5.25,Pe=i.reducedMotion,pe=0;function we(J){Me=J,e.dataset.tool=J,f.forEach((Ne,ot)=>Ne.setAttribute("aria-pressed",String(ot===J)))}const Ee=new Yl,ue=new xt,fe=new Fn(new Y(0,1,0),0),Le=new Y;let Re=!1,xe="fold",ce=0,D=0,ne=[0,0,0],le=null,ve=null;function ae(J,Ne){const ot=t.getBoundingClientRect();ue.x=(J-ot.left)/Math.max(1,ot.width)*2-1,ue.y=-((Ne-ot.top)/Math.max(1,ot.height))*2+1,Ee.setFromCamera(ue,N);const vt=Ee.intersectObjects([Je,Ve],!1);return vt.length>0?vt[0]:null}function X(J,Ne){const ot=t.getBoundingClientRect();return ue.x=(J-ot.left)/Math.max(1,ot.width)*2-1,ue.y=-((Ne-ot.top)/Math.max(1,ot.height))*2+1,Ee.setFromCamera(ue,N),Ee.ray.intersectPlane(fe,Le)?Le.clone():null}function Te(J){let Ne=0,ot=1/0;for(let vt=0;vt<ge.count;vt++){const bt=ge.pos[vt*3]-J.x,wt=ge.pos[vt*3+1]-J.y,it=ge.pos[vt*3+2]-J.z,k=bt*bt+wt*wt+it*it;k<ot&&(ot=k,Ne=vt)}return Ne}const ke=J=>{if(J.target!==t)return;if(i.audio.unlockIfEnabled(),t.setPointerCapture(J.pointerId),Re=!0,ce=J.clientX,D=J.clientY,J.button===2||J.shiftKey||Me==="orbit"){xe="orbit",e.classList.add("is-grabbing");return}const Ne=ae(J.clientX,J.clientY);if(!Ne){xe="orbit",e.classList.add("is-grabbing");return}if(Me==="score-m"||Me==="score-v"){if(xe="score",Ne.uv){le=[Ne.uv.x,Ne.uv.y];const ot=e.getBoundingClientRect();ve=[J.clientX-ot.left,J.clientY-ot.top],s.setAttribute("x1",String(ve[0])),s.setAttribute("y1",String(ve[1])),s.setAttribute("x2",String(ve[0])),s.setAttribute("y2",String(ve[1])),s.setAttribute("stroke",Me==="score-m"?"#c94127":"#241f1b"),s.setAttribute("visibility","visible")}}else{xe="fold";const ot=Te(Ne.point);ne=[ge.pos[ot*3],ge.pos[ot*3+1],ge.pos[ot*3+2]],ge.beginGrab(ot,[Ne.point.x,Math.max(.14,Ne.point.y+.14),Ne.point.z]),L.position.set(Ne.point.x,Math.max(.14,Ne.point.y+.14),Ne.point.z),L.visible=!0,e.classList.add("is-grabbing"),pe++,pe>2&&(g.style.opacity="0.45")}},Ze=J=>{if(Re){if(xe==="orbit"){const Ne=J.clientX-ce,ot=J.clientY-D;_-=Ne*.007,Z=Math.max(.28,Math.min(1.42,Z+ot*.006))}else if(xe==="score"&&ve){const Ne=e.getBoundingClientRect();s.setAttribute("x2",String(J.clientX-Ne.left)),s.setAttribute("y2",String(J.clientY-Ne.top))}else if(xe==="fold"){const Ne=X(J.clientX,J.clientY);if(Ne){const ot=Math.hypot(Ne.x-ne[0],Ne.z-ne[2]),vt=Math.sin(Math.min(1,ot/2.1)*Math.PI)*.68+.14,bt=[Math.max(-1.45,Math.min(1.45,Ne.x)),Math.min(.95,vt),Math.max(-1.45,Math.min(1.45,Ne.z))];ge.updateGrab(bt),L.position.set(bt[0],bt[1],bt[2])}}ce=J.clientX,D=J.clientY}},Ge=J=>{if(Re)if(Re=!1,e.classList.remove("is-grabbing"),xe==="score"){if(s.setAttribute("visibility","hidden"),le){const Ne=ae(J.clientX,J.clientY);if(Ne&&Ne.uv){const ot=Me==="score-m"?1:-1;ge.scoreCrease(le[0],le[1],Ne.uv.x,Ne.uv.y,ot,1.38)>0&&(Ke(),$e.playScore(),He(),pe++)}}le=null,ve=null}else xe==="fold"&&(ge.endGrab(),L.visible=!1,He())},oe=J=>{J.preventDefault(),$=Math.max(2.9,Math.min(6.4,$+J.deltaY*.0022))},Q=J=>J.preventDefault(),he=J=>{J.key==="Escape"?i.navigate("/"):J.key==="ArrowLeft"?_-=.22:J.key==="ArrowRight"?_+=.22:J.key==="ArrowUp"?Z=Math.min(1.4,Z+.14):J.key==="ArrowDown"?Z=Math.max(.28,Z-.14):J.key==="m"||J.key==="M"?we("score-m"):J.key==="v"||J.key==="V"?we("score-v"):J.key==="f"||J.key==="F"?we("fold"):(J.key==="r"||J.key==="R")&&(ge.resetVirgin(),Ke(),He())};t.addEventListener("pointerdown",ke),window.addEventListener("pointermove",Ze),window.addEventListener("pointerup",Ge),window.addEventListener("pointercancel",Ge),t.addEventListener("wheel",oe,{passive:!1}),t.addEventListener("contextmenu",Q),window.addEventListener("keydown",he);let qe=1,We=1,Fe=1;const nt=()=>{const J=e.getBoundingClientRect();qe=Math.max(1,J.width),We=Math.max(1,J.height),Fe=zi(2),P.setPixelRatio(Fe),P.setSize(qe,We,!1),N.aspect=qe/We,N.fov=qe<We?52:35,$=qe<We?6.55:5.25,pe===0&&(re=$),N.updateProjectionMatrix()};nt();const lt=new ResizeObserver(nt);lt.observe(e);const ie=i.onReducedMotionChange(J=>{Pe=J});let ye=0,Ie=0,at=!1;const Oe=J=>{if(at)return;const Ne=De.tick(J),ot=Math.min(.033,Ne/1e3),vt=Pe?.35:1-Math.exp(-9*ot);A+=(_-A)*vt,F+=(Z-F)*vt,re+=($-re)*vt,N.position.set(Math.sin(A)*Math.cos(F)*re,Math.sin(F)*re,Math.cos(A)*Math.cos(F)*re),N.lookAt(0,.12,0);const bt=ge.step(ot);bt>.03&&$e.playRustle(bt*1.4),te.set(ge.pos),se.attributes.position.needsUpdate=!0,se.computeVertexNormals();const wt=se.attributes.normal.array;for(let it=0;it<ge.count;it++){const k=it*3;_e[k]=ge.pos[k]-wt[k]*.0025,_e[k+1]=ge.pos[k+1]-wt[k+1]*.0025,_e[k+2]=ge.pos[k+2]-wt[k+2]*.0025}if(Se.attributes.position.needsUpdate=!0,Se.computeVertexNormals(),P.render(C,N),Ie+=Ne,Ie>250){Ie=0,He();const it=De.snapshot(Fe,Math.round(qe*Fe),Math.round(We*Fe),Pe,{creases:ge.creases.length,creaseMemoryPct:Math.round(ge.getAverageCreaseMemory()*100),maxElevation:Number(ge.getMaxElevation().toFixed(3)),tool:Me,foldActions:pe});window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.telemetry=it),i.reportTelemetry("crease-memory",it.extra)}ye=requestAnimationFrame(Oe)};return ye=requestAnimationFrame(Oe),{getStateSnapshot(){return{creases:ge.creases.length,creaseMemoryPct:Math.round(ge.getAverageCreaseMemory()*100),maxElevation:Number(ge.getMaxElevation().toFixed(3)),tool:Me,foldActions:pe}},unmount(){at=!0,cancelAnimationFrame(ye),lt.disconnect(),u(),ie(),$e.dispose(),t.removeEventListener("pointerdown",ke),window.removeEventListener("pointermove",Ze),window.removeEventListener("pointerup",Ge),window.removeEventListener("pointercancel",Ge),t.removeEventListener("wheel",oe),t.removeEventListener("contextmenu",Q),window.removeEventListener("keydown",he),se.dispose(),Se.dispose(),st.dispose(),Xe.dispose(),q.tex.dispose(),K.tex.dispose(),z.dispose(),B.dispose(),me.dispose(),be.dispose(),Ae.dispose(),rt.dispose(),P.dispose(),e.remove()}}}},tc=`
// 5 physical darkroom specimens on the easel (UV space [-1, 1] x [-1, 1]):
// uSpecPos[i] = vec4(x, y, angle, scale)
// uSpecEnabled[i] = 0 or 1
uniform vec4 uSpecPos[5];
uniform int uSpecEnabled[5];

mat2 rot2d(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// Returns optical transmittance [0 = opaque shadow, 1 = clear paper, >1 = glass caustic focus!]
// Also returns specimen mask in .y for easel rendering
vec2 evalSpecimenOptics(vec2 p, int idx, float blurRadius) {
  if (uSpecEnabled[idx] == 0) return vec2(1.0, 0.0);
  vec4 sp = uSpecPos[idx];
  vec2 lp = rot2d(-sp.z) * (p - sp.xy) / sp.w;
  float b = max(0.008, blurRadius / sp.w);

  if (idx == 0) {
    // 0: Botanical Fern Frond (central stem + alternating serrated pinnae + translucent veins)
    float stemY = clamp(lp.y, -0.92, 0.92);
    float curveX = sin(lp.y * 2.4) * 0.09;
    float px = lp.x - curveX;
    float stemD = abs(px) - mix(0.022, 0.008, (lp.y + 0.92) / 1.84);
    float stemMask = 1.0 - smoothstep(-b, b, max(stemD, abs(lp.y) - 0.94));

    // Pinnae leaflets along stem
    float env = smoothstep(-0.96, -0.52, lp.y) * smoothstep(0.96, 0.25, lp.y);
    float side = sign(px);
    float freq = 10.5;
    float yLocal = lp.y * freq + side * 0.28;
    float cellY = fract(yLocal) - 0.5;
    float reach = (0.14 + 0.62 * env);
    float tAlong = clamp(abs(px) / max(reach, 0.05), 0.0, 1.0);
    float leafCenterY = tAlong * 0.24;
    float leafHalfW = (0.28 * (1.0 - tAlong * 0.82)) * (0.78 + 0.22 * sin(tAlong * 18.0));
    float leafD = abs(cellY - leafCenterY) - leafHalfW;
    float leafXMask = (1.0 - smoothstep(reach - b, reach + b, abs(px))) * step(0.012, abs(px));
    float leafMask = (1.0 - smoothstep(-b * freq * 0.6, b * freq * 0.6, leafD)) * leafXMask * step(abs(lp.y), 0.90);

    float frond = clamp(max(stemMask, leafMask), 0.0, 1.0);
    // Botanical translucency: thin edges transmit soft light, spine & veins block more
    float vein = 0.08 + 0.28 * (1.0 - smoothstep(0.0, 0.22, abs(cellY - leafCenterY)));
    float trans = mix(1.0, 0.05 + vein * 0.45 * (1.0 - stemMask * 0.8), frond);
    return vec2(trans, frond);
  }

  if (idx == 1) {
    // 1: Ribbed Flint Glass Vial (transparent body, dark thick glass walls, bright refracted focus core!)
    vec2 bodyB = vec2(0.32, 0.62);
    vec2 dBody = abs(lp - vec2(0.0, -0.08)) - bodyB;
    float sdBody = length(max(dBody, 0.0)) + min(max(dBody.x, dBody.y), 0.0) - 0.14;
    vec2 neckB = vec2(0.11, 0.22);
    vec2 dNeck = abs(lp - vec2(0.0, 0.68)) - neckB;
    float sdNeck = length(max(dNeck, 0.0)) + min(max(dNeck.x, dNeck.y), 0.0) - 0.04;
    float sd = min(sdBody, sdNeck);

    float inside = 1.0 - smoothstep(-b, b, sd);
    if (inside < 0.001) return vec2(1.0, 0.0);

    // Thick glass walls block oblique light; fluted glass ribs create bright focal caustics!
    float wallRing = smoothstep(-0.12, -0.02, sd) * inside;
    float ribs = 0.5 + 0.5 * cos(lp.x * 32.0);
    float focusCore = exp(-pow(lp.x * 3.8, 2.0)) * smoothstep(0.45, -0.45, lp.y) * 0.92;
    float causticBand = (0.35 + 0.85 * pow(ribs, 3.0) + focusCore) * (1.0 - wallRing * 0.88);
    float trans = mix(1.0, clamp(causticBand, 0.06, 1.75), inside);
    return vec2(trans, inside);
  }

  if (idx == 2) {
    // 2: Perforated Brass Aperture Ring (crisp opaque metal ring + radial precision holes)
    float r = length(lp);
    float ringD = max(r - 0.68, 0.34 - r);
    // 12 radial circular perforations around the brass ring
    float ang = atan(lp.y, lp.x);
    float sector = 6.2831853 / 12.0;
    float aMod = mod(ang + sector * 0.5, sector) - sector * 0.5;
    vec2 holeP = vec2(cos(aMod) * r - 0.51, sin(aMod) * r);
    float holeD = length(holeP) - 0.068;
    float finalD = max(ringD, -holeD);
    float mask = 1.0 - smoothstep(-b, b, finalD);
    return vec2(mix(1.0, 0.02, mask), mask);
  }

  if (idx == 3) {
    // 3: Crinkled Mica / Quartz Shard (semi-transparent polygonal mineral with refractive facet gradients)
    vec2 q = lp;
    // Irregular pentagonal crystal SDF
    float d = max(
      max(dot(q, normalize(vec2(0.85, 0.52))) - 0.52, dot(q, normalize(vec2(-0.78, 0.62))) - 0.50),
      max(dot(q, normalize(vec2(0.15, -0.98))) - 0.54, dot(q, normalize(vec2(-0.92, -0.38))) - 0.56)
    );
    d = max(d, dot(q, normalize(vec2(0.92, -0.38))) - 0.48);
    float mask = 1.0 - smoothstep(-b, b, d);
    if (mask < 0.001) return vec2(1.0, 0.0);
    float facet = noise2d(lp * 7.5) * 0.65 + 0.35 * sin(lp.x * 11.0 - lp.y * 8.5);
    float crack = smoothstep(0.06, 0.0, abs(sin(lp.x * 5.2 + lp.y * 4.4) - 0.35));
    float trans = mix(1.0, clamp(0.42 + 0.52 * facet + 0.55 * crack, 0.14, 1.55), mask);
    return vec2(trans, mask);
  }

  // 4: Fine Optical Cross-Grating Wire Mesh
  vec2 bBox = vec2(0.58, 0.44);
  vec2 dBox = abs(lp) - bBox;
  float sdBox = length(max(dBox, 0.0)) + min(max(dBox.x, dBox.y), 0.0);
  float frame = smoothstep(-0.055, -0.01, sdBox) * (1.0 - smoothstep(-b, b, sdBox));
  float inMesh = 1.0 - smoothstep(-b, b, sdBox);
  if (inMesh < 0.001) return vec2(1.0, 0.0);
  vec2 grid = abs(fract(lp * 13.0) - 0.5);
  float wire = 1.0 - smoothstep(0.055, 0.055 + b * 12.0, min(grid.x, grid.y));
  float solid = clamp(max(frame, wire * inMesh), 0.0, 1.0);
  return vec2(mix(1.0, 0.09, solid), clamp(max(frame, inMesh * 0.42), 0.0, 1.0));
}

float totalTransmission(vec2 p, float blurRadius) {
  float tr = 1.0;
  for (int i = 0; i < 5; i++) {
    vec2 res = evalSpecimenOptics(p, i, blurRadius);
    tr *= res.x;
  }
  return clamp(tr, 0.015, 2.2);
}
`,Nm=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevExposure;
uniform float uDt;
uniform float uExposing;
uniform float uApertureBlur; // larger f-stop = sharper shadow
uniform vec2 uBeamCenter;
`+tc+`

void main() {
  float prev = texture(uPrevExposure, vUv).r;
  if (uExposing < 0.5) {
    fragColor = vec4(prev, 0.0, 0.0, 1.0);
    return;
  }
  vec2 p = vUv * 2.0 - 1.0;
  // Subtle enlarger optical vignetting (realistic cosine-fourth condenser falloff)
  float r2 = dot(p - uBeamCenter, p - uBeamCenter);
  float beam = clamp(1.12 - r2 * 0.22, 0.55, 1.15);

  // 5-tap aperture penumbra sampling when f-stop is wide open
  float tr = 0.0;
  if (uApertureBlur > 0.016) {
    float off = uApertureBlur * 0.72;
    tr += totalTransmission(p, uApertureBlur) * 0.36;
    tr += totalTransmission(p + vec2(off, 0.0), uApertureBlur) * 0.16;
    tr += totalTransmission(p - vec2(off, 0.0), uApertureBlur) * 0.16;
    tr += totalTransmission(p + vec2(0.0, off), uApertureBlur) * 0.16;
    tr += totalTransmission(p - vec2(0.0, off), uApertureBlur) * 0.16;
  } else {
    tr = totalTransmission(p, uApertureBlur);
  }

  // Enlarger easel clean white border margin (outside 0.90 stays masked by steel easel blades!)
  vec2 m = abs(p);
  float borderMask = (1.0 - smoothstep(0.895, 0.905, m.x)) * (1.0 - smoothstep(0.895, 0.905, m.y));

  float next = prev + uDt * 0.62 * beam * tr * borderMask;
  fragColor = vec4(min(next, 6.0), 0.0, 0.0, 1.0);
}
`,Bm=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevFluid;
uniform vec2 uTexel;
uniform vec4 uStir;   // xy = uv, z = radius, w = impulse
uniform vec2 uTilt;   // gentle tray tilt rocking acceleration

void main() {
  vec4 cur = texture(uPrevFluid, vUv);
  float h = cur.r;
  float v = cur.g;

  float hL = texture(uPrevFluid, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture(uPrevFluid, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture(uPrevFluid, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture(uPrevFluid, vUv + vec2(0.0, uTexel.y)).r;

  float lap = (hL + hR + hD + hU - 4.0 * h);
  v += lap * 0.22;
  // Tilting the tray pushes fluid from one wall toward the other
  vec2 centered = vUv - 0.5;
  v += dot(centered, uTilt) * 0.05;
  v *= 0.976;
  h += v;

  // Reflective enamel tray walls
  vec2 edge = min(vUv, 1.0 - vUv);
  float dampEdge = smoothstep(0.0, 0.04, min(edge.x, edge.y));
  h *= mix(0.90, 1.0, dampEdge);

  if (abs(uStir.w) > 0.0001) {
    float d = length(vUv - uStir.xy);
    v += exp(-(d * d) / (uStir.z * uStir.z)) * uStir.w;
  }

  h = clamp(h, -1.0, 1.0);
  v = clamp(v, -0.5, 0.5);
  float gx = (hR - hL) * 0.5;
  float gy = (hU - hD) * 0.5;
  fragColor = vec4(h, v, gx, gy);
}
`,Om=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevDev;
uniform sampler2D uLatentTex;
uniform sampler2D uFluidTex;
uniform float uDt;
uniform float uDeveloping; // 1.0 while submerged & unfixed, 0.0 when frozen
uniform float uDevTime;
uniform float uSeed;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float fbm(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  float silver = texture(uPrevDev, vUv).r;
  if (uDeveloping < 0.5) {
    fragColor = vec4(silver, 0.0, 0.0, 1.0);
    return;
  }

  float exposure = texture(uLatentTex, vUv).r;
  vec4 fluid = texture(uFluidTex, vUv);
  float agitation = clamp(length(fluid.ba) * 26.0 + abs(fluid.g) * 6.5, 0.0, 2.4);

  // Authentic silver-halide emulsion grain & slight hand-coated unevenness
  float fineGrain = hash12(vUv * 512.0 + uSeed) * 0.20 + fbm(vUv * 44.0 + uSeed) * 0.14;
  float mottle = 0.84 + 0.32 * fbm(vUv * 4.8 + uSeed * 1.7);

  // Photographic H-D characteristic curve: latent exposure determines target silver density
  // Mild overdevelopment fog creeps in after ~14s, accelerating if left unfixed!
  float borderMask = (1.0 - smoothstep(0.895, 0.905, abs(vUv.x * 2.0 - 1.0))) *
                     (1.0 - smoothstep(0.895, 0.905, abs(vUv.y * 2.0 - 1.0)));

  float effectiveExp = exposure * (0.90 + fineGrain * 0.65);
  // Crisp photographic H-D characteristic curve: deep velvety blacks at ~2.5s exposure + gradual chemical fog after 15s!
  float fog = smoothstep(14.5, 34.0, uDevTime) * 0.85 * borderMask;
  float overPush = 1.0 + smoothstep(9.0, 26.0, uDevTime) * 1.45;
  float rawD = clamp(1.0 - exp(-effectiveExp * 2.15 * overPush), 0.0, 1.0);
  // Classic silver-gelatin Grade-3 S-curve for rich tonal separation & crisp dark blacks
  float sCurve = rawD * rawD * (3.0 - 2.0 * rawD);
  float targetDensity = clamp(mix(rawD, sCurve, 0.65) + fog, 0.0, 1.0);

  // Developer liquid agitation dramatically accelerates local silver reduction!
  float rate = (0.20 + 0.48 * agitation) * mottle;
  float nextSilver = silver + max(0.0, targetDensity - silver) * (1.0 - exp(-rate * uDt));
  // Subtle chemical edge stain near paper border during long bath
  if (borderMask < 0.5 && uDevTime > 18.0) {
    nextSilver = min(0.28, nextSilver + uDt * 0.006 * (0.4 + agitation));
  }

  fragColor = vec4(clamp(nextSilver, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`,zm=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uDevTex;
uniform sampler2D uFluidTex;
uniform vec2 uResolution;
uniform int uStage; // 0 = expose (red safelight easel), 1 = develop (red enamel tray), 2 = fixed (white gallery lightbox)
uniform float uExposing;
uniform float uApertureBlur;
uniform float uFixWash; // 0..1 rinse sweep animation
uniform float uLightFade; // 0 = red safelight, 1 = crisp white daylight
uniform float uTime;
uniform int uSelectedSpec;
uniform vec2 uPaperRect; // half-size of paper in normalized centered screen coords
`+tc+`

void main() {
  vec2 centered = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  float aspect = uResolution.x / uResolution.y;
  vec2 pScreen = vec2(centered.x * aspect, centered.y);

  // Paper square coordinates in [-1, 1]^2
  vec2 paperP = pScreen / uPaperRect;
  vec2 paperUv = paperP * 0.5 + 0.5;
  float inPaper = step(-1.0, paperP.x) * step(paperP.x, 1.0) * step(-1.0, paperP.y) * step(paperP.y, 1.0);

  // Subtle darkroom workbench / lightbox surround
  vec3 redBench = vec3(0.068, 0.011, 0.013) * (1.0 - 0.35 * length(centered));
  vec3 whiteLightbox = vec3(0.922, 0.908, 0.875) * (1.0 - 0.09 * length(centered));
  vec3 col = mix(redBench, whiteLightbox, uLightFade);

  // Enamel tray or steel easel frame around the paper
  vec2 frameD = abs(paperP);
  float maxFrame = max(frameD.x, frameD.y);

  if (uStage == 0) {
    // ACT I: Enlarger steel easel under crimson safelight
    if (maxFrame >= 1.0 && maxFrame < 1.11) {
      // Matte black enameled steel easel blades catching red safelight
      float bladeLight = 0.08 + 0.06 * smoothstep(1.11, 1.0, maxFrame) + uExposing * 0.08;
      col = vec3(0.28, 0.045, 0.045) * bladeLight + vec3(0.03, 0.008, 0.008);
    } else if (inPaper > 0.5) {
      // Unexposed photographic bromide paper: stays BLANK pale crimson! (No cheat preview!)
      float fiber = noise2d(paperUv * 180.0) * 0.05;
      float easelInnerShadow = smoothstep(0.895, 0.915, maxFrame);
      vec3 paperBase = vec3(0.36, 0.068, 0.058) * (0.94 + fiber);
      paperBase *= (1.0 - easelInnerShadow * 0.58);

      // When enlarger beam is ON, illuminate easel with warm red-amber exposure cone & real optical shadow!
      if (uExposing > 0.01) {
        float tr = totalTransmission(paperP, uApertureBlur);
        float beamVig = clamp(1.12 - dot(paperP, paperP) * 0.24, 0.5, 1.15);
        vec3 beamLight = vec3(0.92, 0.26, 0.14) * tr * beamVig * (1.0 - easelInnerShadow * 0.92);
        paperBase += beamLight * 0.72 * uExposing;
      }

      // Render subtle physical silhouettes of the darkroom specimens resting on the easel
      float specOverlay = 0.0;
      float selectedGlow = 0.0;
      for (int i = 0; i < 5; i++) {
        vec2 res = evalSpecimenOptics(paperP, i, 0.008);
        specOverlay = max(specOverlay, res.y);
        if (i == uSelectedSpec) selectedGlow = max(selectedGlow, res.y);
      }
      // Subtle 3D rim glint on specimens so user can compose cleanly in the darkroom
      vec3 specColor = mix(vec3(0.11, 0.018, 0.018), vec3(0.54, 0.14, 0.11), 0.35 + 0.45 * uExposing);
      col = mix(paperBase, specColor, specOverlay * 0.62);
      col += vec3(0.85, 0.28, 0.20) * selectedGlow * 0.14;
    }
  } else {
    // ACT II (Developer Tray in Red Safelight) & ACT III (Fixed Silver-Gelatin Print in Daylight)
    if (maxFrame >= 1.0 && maxFrame < 1.16) {
      // Enamel darkroom tray rim fading smoothly into gallery mat frame on white light
      float bevel = smoothstep(1.16, 1.0, maxFrame);
      vec3 trayRim = vec3(0.24, 0.038, 0.036) * (0.45 + 0.65 * bevel);
      vec3 matFrame = vec3(0.87, 0.852, 0.818) * (0.95 + 0.05 * bevel);
      col = mix(trayRim, matFrame, uLightFade);
    } else if (inPaper > 0.5) {
      float wetAmount = (1.0 - uLightFade) * (1.0 - smoothstep(0.65, 1.0, uFixWash));
      vec4 fl = texture(uFluidTex, paperUv);
      vec2 sampleUv = paperUv + fl.ba * 0.032 * wetAmount;
      float silver = texture(uDevTex, clamp(sampleUv, 0.002, 0.998)).r;
      // Rich archival silver-gelatin contrast & organic fine emulsion grain
      float grain = (hash21(paperUv * 680.0) - 0.5) * 0.05 * smoothstep(0.03, 0.35, silver) * smoothstep(1.0, 0.58, silver);
      float baryta = noise2d(paperUv * 130.0) * 0.022;
      // Grade-3 darkroom paper tonal curve: crisp luminous paper whites + deep velvety selenium blacks!
      float contrastSilver = smoothstep(0.04, 0.84, silver);
      float tone = clamp(1.0 - contrastSilver + grain, 0.0, 1.0);

      vec3 highlightPaper = vec3(0.962, 0.948, 0.916) - baryta;
      vec3 midSilver = vec3(0.32, 0.315, 0.305);
      vec3 deepBlack = vec3(0.022, 0.023, 0.026);
      vec3 bwPrint = mix(deepBlack, midSilver, smoothstep(0.0, 0.54, tone));
      bwPrint = mix(bwPrint, highlightPaper, smoothstep(0.42, 1.0, tone));

      vec3 redPrint = vec3(
        mix(0.025, 0.74, tone),
        mix(0.004, 0.12, pow(tone, 1.45)),
        mix(0.005, 0.10, pow(tone, 1.55))
      );

      vec3 printCol = mix(redPrint, bwPrint, uLightFade);

      // Visible glossy developer liquid sloshing waves & ruby specular ribbons across submerged print in Act II!
      if (wetAmount > 0.01) {
        vec3 n = normalize(vec3(-fl.b * 34.0, 1.0, -fl.a * 34.0));
        vec3 lDir1 = normalize(vec3(0.38, 0.84, 0.36));
        vec3 lDir2 = normalize(vec3(-0.42, 0.78, -0.32));
        vec3 hVec1 = normalize(lDir1 + vec3(0.0, 1.0, 0.0));
        vec3 hVec2 = normalize(lDir2 + vec3(0.0, 1.0, 0.0));
        float spec1 = pow(max(dot(n, hVec1), 0.0), 22.0);
        float spec2 = pow(max(dot(n, hVec2), 0.0), 42.0);
        float waveSheen = clamp(length(fl.ba) * 14.0 + max(0.0, fl.r) * 0.45, 0.0, 1.0);
        printCol += vec3(1.0, 0.30, 0.22) * (spec1 * 0.52 + spec2 * 0.45 + waveSheen * 0.22) * wetAmount;
      }

      // Fixer sweep wave visual shimmer
      if (uFixWash > 0.01 && uFixWash < 0.99) {
        float waveBand = exp(-pow((paperUv.x - uFixWash) * 14.0, 2.0));
        printCol += vec3(0.85, 0.88, 0.92) * waveBand * 0.32;
      }

      // Subtle contact drop shadow right along paper edge when displayed on white lightbox
      float paperEdge = smoothstep(0.985, 1.0, maxFrame);
      printCol *= (1.0 - paperEdge * 0.12 * uLightFade);
      col = printCol;
    } else if (uLightFade > 0.05) {
      // Soft gallery print shadow on white lightbox surround
      float dOut = max(0.0, maxFrame - 1.0);
      float dropSh = exp(-dOut * 28.0) * 0.12 * uLightFade;
      col -= vec3(dropSh);
    }
  }

  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;class km{channel=null;hub;lastTickSec=-1;lastSlosh=0;constructor(e){this.hub=e}ensure(){return this.channel||(this.channel=this.hub.createChannel(.7)),this.channel}playShutter(e){if(!this.hub.isEnabled())return;const t=this.ensure();if(!t)return;const{ctx:n,bus:s}=t,r=n.currentTime,a=n.createOscillator(),o=n.createGain();a.type="triangle",a.frequency.setValueAtTime(e?680:420,r),a.frequency.exponentialRampToValueAtTime(e?190:120,r+.045),o.gain.setValueAtTime(1e-4,r),o.gain.linearRampToValueAtTime(.22,r+.004),o.gain.exponentialRampToValueAtTime(1e-4,r+.06),a.connect(o).connect(s),a.start(r),a.stop(r+.07)}playMetronomeTick(e){if(!this.hub.isEnabled())return;const t=Math.floor(e);if(t===this.lastTickSec||t<=0)return;this.lastTickSec=t;const n=this.ensure();if(!n)return;const{ctx:s,bus:r}=n,a=s.currentTime,o=s.createOscillator(),c=s.createGain();o.type="sine";const l=t>16?1240:940;o.frequency.setValueAtTime(l,a),o.frequency.exponentialRampToValueAtTime(l*.5,a+.028),c.gain.setValueAtTime(1e-4,a),c.gain.linearRampToValueAtTime(.09,a+.003),c.gain.exponentialRampToValueAtTime(1e-4,a+.04),o.connect(c).connect(r),o.start(a),o.stop(a+.045)}playSlosh(e){if(!this.hub.isEnabled()||e<.05)return;const t=performance.now();if(t-this.lastSlosh<180)return;this.lastSlosh=t;const n=this.ensure();if(!n)return;const{ctx:s,bus:r}=n,a=s.currentTime,o=Math.floor(s.sampleRate*.25),c=s.createBuffer(1,o,s.sampleRate),l=c.getChannelData(0);for(let g=0;g<o;g++)l[g]=Math.random()*2-1;const u=s.createBufferSource();u.buffer=c;const h=s.createBiquadFilter();h.type="bandpass",h.frequency.setValueAtTime(280+e*420,a),h.frequency.exponentialRampToValueAtTime(160,a+.22),h.Q.value=2.4;const d=s.createGain();d.gain.setValueAtTime(1e-4,a),d.gain.linearRampToValueAtTime(Math.min(.16,.04+e*.14),a+.04),d.gain.exponentialRampToValueAtTime(1e-4,a+.24),u.connect(h).connect(d).connect(r),u.start(a),u.stop(a+.25)}playFixerWash(){if(!this.hub.isEnabled())return;const e=this.ensure();if(!e)return;const{ctx:t,bus:n}=e,s=t.currentTime,r=Math.floor(t.sampleRate*.7),a=t.createBuffer(1,r,t.sampleRate),o=a.getChannelData(0);for(let h=0;h<r;h++)o[h]=Math.random()*2-1;const c=t.createBufferSource();c.buffer=a;const l=t.createBiquadFilter();l.type="bandpass",l.frequency.setValueAtTime(620,s),l.frequency.exponentialRampToValueAtTime(1850,s+.3),l.frequency.exponentialRampToValueAtTime(480,s+.65),l.Q.value=1.2;const u=t.createGain();u.gain.setValueAtTime(1e-4,s),u.gain.linearRampToValueAtTime(.18,s+.12),u.gain.exponentialRampToValueAtTime(1e-4,s+.68),c.connect(l).connect(u).connect(n),c.start(s),c.stop(s+.7)}resetTick(){this.lastTickSec=-1}dispose(){this.channel?.dispose(),this.channel=null}}function Gm(){return[{x:-.26,y:.04,angle:.34,scale:.56,enabled:!0,label:"蕨叶"},{x:.3,y:-.1,angle:-.22,scale:.44,enabled:!0,label:"棱纹玻璃瓶"},{x:.14,y:.38,angle:.18,scale:.36,enabled:!0,label:"穿孔黄铜环"},{x:-.34,y:-.44,angle:-.52,scale:.34,enabled:!0,label:"云母片"},{x:.44,y:.34,angle:.62,scale:.36,enabled:!0,label:"光学滤网"}]}const wi=[{label:"f/2.8",blur:.048},{label:"f/8",blur:.018},{label:"f/16",blur:.008}],Vm={meta:{index:"04",id:"silver-halide",slug:"silver-halide",titleZh:"银盐暗房",titleEn:"Silver Halide",medium:"WebGL2 盲曝光学积分 · 药液晃动化学显影",tagline:"在红光暗房里进行看不见结果的物影盲曝，摇晃药盘令潜影浮现，并于黑化前果断定影。",accent:"#d92d25",bgTone:"#120304",textTone:"#f4b7b2"},mount(i){const e=document.createElement("section");e.className="halide-root",e.dataset.stage="expose",e.setAttribute("aria-label","银盐暗房物影摄影与化学显影体验");const t=document.createElement("canvas");t.className="halide-canvas",e.appendChild(t);const n=document.createElement("header");n.className="halide-top";const s=document.createElement("button");s.type="button",s.className="halide-chip",s.textContent="← 展厅",s.addEventListener("click",()=>i.navigate("/"));const r=document.createElement("div");r.className="halide-title-box",r.innerHTML='<div class="halide-sub">04 · SILVER HALIDE</div><h1 class="halide-title">银盐暗房</h1>';const a=document.createElement("button");a.type="button",a.className="halide-chip";const o=k=>{a.textContent=k?"暗房声：开":"暗房声：关",a.setAttribute("aria-pressed",String(k))};o(i.audio.isEnabled()),a.addEventListener("click",()=>{i.audio.toggle()});const c=i.audio.onChange(o);n.append(s,r,a),e.appendChild(n);const l=document.createElement("aside");l.className="halide-timer",l.setAttribute("aria-live","polite");const u=document.createElement("div");u.className="halide-timer-stage";const h=document.createElement("div");h.className="halide-timer-digits";const d=document.createElement("div");d.className="halide-timer-meta",l.append(u,h,d),e.appendChild(l);const g=document.createElement("aside");g.className="halide-gallery",g.style.display="none",g.innerHTML='<span class="halide-gallery-label">晾干印样</span>';const v=document.createElement("div");v.className="halide-prints",g.appendChild(v),e.appendChild(g);const b=document.createElement("div");b.className="halide-bottom";const p=document.createElement("div");p.className="halide-instruction";const f=document.createElement("div");f.className="halide-controls";const y=document.createElement("div");y.className="halide-group";const w=[];wi.forEach((k,ht)=>{const S=document.createElement("button");S.type="button",S.className="halide-btn",S.textContent=k.label,S.setAttribute("aria-pressed",String(ht===1)),S.addEventListener("click",()=>{tt=ht,w.forEach((U,V)=>U.setAttribute("aria-pressed",String(V===ht))),ne()}),y.appendChild(S),w.push(S)});const m=document.createElement("div");m.className="halide-group";const R=document.createElement("button");R.type="button",R.className="halide-btn is-primary",R.textContent="按住曝光 (Space)";const M=document.createElement("button");M.type="button",M.className="halide-btn",M.textContent="浸入显影液 →",M.disabled=!0;const P=document.createElement("button");P.type="button",P.className="halide-btn",P.textContent="重排标本",m.append(R,M,P);const x=document.createElement("div");x.className="halide-group",x.style.display="none";const T=document.createElement("button");T.type="button",T.className="halide-btn",T.textContent="摇晃托盘";const W=document.createElement("button");W.type="button",W.className="halide-btn is-primary",W.textContent="投入定影 · 开白灯 (F)",x.append(T,W);const C=document.createElement("div");C.className="halide-group",C.style.display="none";const N=document.createElement("button");N.type="button",N.className="halide-btn is-primary",N.textContent="取新相纸 · 回到暗房",C.append(N),f.append(y,m,x,C),b.append(p,f),e.appendChild(b),i.container.appendChild(e);const{gl:E,caps:G}=Ks(t,{antialias:!1,preserveDrawingBuffer:!0});if(!E||!G.ok)return Bi(e,"当前环境不支持 WebGL2 暗房显影管线","《银盐暗房》依赖多通道潜影曝光与液体显影积分，请在支持 WebGL2 的浏览器中打开。",()=>i.navigate("/")),{unmount(){c(),e.remove()}};const I=G.colorBufferHalfFloat||G.colorBufferFloat,z=I?E.RGBA16F:E.RGBA8,B=I?E.HALF_FLOAT:E.UNSIGNED_BYTE,ee=I&&!G.halfFloatLinear&&!G.floatLinear?E.NEAREST:E.LINEAR,j=512,me=160;let be=dn(E,j,j,z,E.RGBA,B,ee),de=dn(E,j,j,z,E.RGBA,B,ee),ge=dn(E,j,j,z,E.RGBA,B,ee),$e=dn(E,j,j,z,E.RGBA,B,ee),De=dn(E,me,me,z,E.RGBA,B,ee),q=dn(E,me,me,z,E.RGBA,B,ee);const K=fn(E,Nn,Nm),te=fn(E,Nn,Bm),_e=fn(E,Nn,Om),se=fn(E,Nn,zm),Se=E.createVertexArray(),st={uPrevExposure:E.getUniformLocation(K,"uPrevExposure"),uDt:E.getUniformLocation(K,"uDt"),uExposing:E.getUniformLocation(K,"uExposing"),uApertureBlur:E.getUniformLocation(K,"uApertureBlur"),uBeamCenter:E.getUniformLocation(K,"uBeamCenter"),uSpecPos:E.getUniformLocation(K,"uSpecPos"),uSpecEnabled:E.getUniformLocation(K,"uSpecEnabled")},Xe={uPrevFluid:E.getUniformLocation(te,"uPrevFluid"),uTexel:E.getUniformLocation(te,"uTexel"),uStir:E.getUniformLocation(te,"uStir"),uTilt:E.getUniformLocation(te,"uTilt")},Je={uPrevDev:E.getUniformLocation(_e,"uPrevDev"),uLatentTex:E.getUniformLocation(_e,"uLatentTex"),uFluidTex:E.getUniformLocation(_e,"uFluidTex"),uDt:E.getUniformLocation(_e,"uDt"),uDeveloping:E.getUniformLocation(_e,"uDeveloping"),uDevTime:E.getUniformLocation(_e,"uDevTime"),uSeed:E.getUniformLocation(_e,"uSeed")},Ve={uDevTex:E.getUniformLocation(se,"uDevTex"),uFluidTex:E.getUniformLocation(se,"uFluidTex"),uResolution:E.getUniformLocation(se,"uResolution"),uStage:E.getUniformLocation(se,"uStage"),uExposing:E.getUniformLocation(se,"uExposing"),uApertureBlur:E.getUniformLocation(se,"uApertureBlur"),uFixWash:E.getUniformLocation(se,"uFixWash"),uLightFade:E.getUniformLocation(se,"uLightFade"),uTime:E.getUniformLocation(se,"uTime"),uSelectedSpec:E.getUniformLocation(se,"uSelectedSpec"),uPaperRect:E.getUniformLocation(se,"uPaperRect"),uSpecPos:E.getUniformLocation(se,"uSpecPos"),uSpecEnabled:E.getUniformLocation(se,"uSpecEnabled")},Ae=new km(i.audio),rt=new Oi("silver-halide",G.renderer);let L="expose",Ke=Gm(),He=0,tt=1,Me=!1,A=0,_=0,F=0,Z=0,re=Math.random()*100,$=0,Pe=!1,pe=i.reducedMotion,we=[.5,.5,.08,0],Ee=[0,0],ue=1,fe=1,Le=1,Re=.64,xe=.64;function ce(k){E.bindFramebuffer(E.FRAMEBUFFER,k.fbo),E.clearColor(0,0,0,0),E.clear(E.COLOR_BUFFER_BIT)}function D(){ce(be),ce(de),ce(ge),ce($e),ce(De),ce(q),E.bindFramebuffer(E.FRAMEBUFFER,null),L="expose",e.dataset.stage="expose",Me=!1,A=0,_=0,F=0,Z=0,re=Math.random()*100,Pe=!1,Ae.resetTick(),y.style.display="inline-flex",m.style.display="inline-flex",x.style.display="none",C.style.display="none",M.disabled=!0,ne()}function ne(){const k=wi[tt];L==="expose"?(u.textContent=Me?"ACT I · 放大机曝光中":"ACT I · 红光盲曝",h.textContent=`${A.toFixed(1)}s`,d.textContent=`光圈 ${k.label} · 潜影不可见`,p.textContent=A<.2?"拖动并滚轮旋转暗房标本构图，按住「曝光」或空格键累积潜影（可移动标本进行二次多重曝光），随后浸入显影液。":`已盲曝 ${A.toFixed(1)} 秒——相纸依然空白。可移动标本叠加二次曝光，或点击「浸入显影液」揭晓潜影。`):L==="develop"?(u.textContent="ACT II · 显影液反应中",h.textContent=`${_.toFixed(1)}s`,d.textContent=_>16?"警告：高光开始过曝起雾":"在盘面拖动以摇晃显影液",p.textContent="拖动盘面或按方向键摇晃药液，液流会加速局部银盐析出。盯紧影调反差，在暗部吞没画面前果断按下「投入定影」！"):(u.textContent="ACT III · 已定影 · 白灯检视",h.textContent=`${A.toFixed(1)}s / ${_.toFixed(1)}s`,d.textContent=`${k.label} · 银盐化学反应已永久冻结`,p.textContent="定影液已永久中止显影，暗房转为白光灯箱。你的此次曝光时长、光圈与药液晃动轨迹已被不可逆地定格。")}function le(k){L!=="expose"||Me===k||(Me=k,R.setAttribute("aria-pressed",String(k)),R.textContent=k?"正在曝光…":"按住曝光 (Space)",Ae.playShutter(k),ne())}function ve(){L!=="expose"||A<.15||(le(!1),L="develop",e.dataset.stage="develop",_=0,Ae.resetTick(),Ae.playSlosh(.75),we=[.46,.52,.16,.36],Ee=[.65,-.42],y.style.display="none",m.style.display="none",x.style.display="inline-flex",C.style.display="none",ne())}function ae(){L==="develop"&&(L="fixed",e.dataset.stage="fixed",F=.01,Ae.playFixerWash(),x.style.display="none",C.style.display="inline-flex",Pe=!0,ne())}function X(){try{const k=document.createElement("canvas");k.width=160,k.height=160;const ht=k.getContext("2d"),S=fe*.5*xe*.99,U=ue*.5,V=fe*.5;ht.drawImage(t,U-S,V-S,S*2,S*2,0,0,160,160);const O=document.createElement("img");for(O.className="halide-thumb",O.src=k.toDataURL("image/jpeg",.88),O.alt=`已定影银盐印样 #${$+1}`,O.title=`曝光 ${A.toFixed(1)}s · 显影 ${_.toFixed(1)}s · ${wi[tt].label}`,g.style.display="flex",v.prepend(O),$++;v.children.length>4;)v.lastElementChild?.remove()}catch{}}R.addEventListener("pointerdown",k=>{k.preventDefault(),i.audio.unlockIfEnabled(),le(!0)}),window.addEventListener("pointerup",()=>{Me&&le(!1)}),M.addEventListener("click",()=>{i.audio.unlockIfEnabled(),ve()}),P.addEventListener("click",()=>{L==="expose"&&Ke.forEach(k=>{k.x=(Math.random()-.5)*1.15,k.y=(Math.random()-.5)*1.15,k.angle=(Math.random()-.5)*Math.PI*2})}),T.addEventListener("click",()=>{if(L!=="develop")return;i.audio.unlockIfEnabled();const k=Math.random()*Math.PI*2;Ee=[Math.cos(k)*.85,Math.sin(k)*.85],we=[.25+Math.random()*.5,.25+Math.random()*.5,.14,.28],Ae.playSlosh(.8)}),W.addEventListener("click",()=>{i.audio.unlockIfEnabled(),ae()}),N.addEventListener("click",()=>{D()});let Te=!1,ke=-1,Ze=0,Ge=0,oe=0,Q=0;function he(k,ht){const S=t.getBoundingClientRect(),U=(k-S.left)/Math.max(1,S.width)*2-1,V=1-(ht-S.top)/Math.max(1,S.height)*2,O=S.width/Math.max(1,S.height);return[U*O/Re,V/xe]}function qe(k,ht){let S=-1,U=1/0;for(let V=0;V<Ke.length;V++){const O=Ke[V];if(!O.enabled)continue;const H=Math.hypot(k-O.x,ht-O.y);H<O.scale*.85&&H<U&&(U=H,S=V)}return S}const We=k=>{if(k.target!==t)return;i.audio.unlockIfEnabled(),t.setPointerCapture(k.pointerId);const[ht,S]=he(k.clientX,k.clientY);if(Te=!0,oe=ht,Q=S,L==="expose"){const U=qe(ht,S);U>=0?(He=U,ke=U,Ze=Ke[U].x-ht,Ge=Ke[U].y-S):ke=-1}else L==="develop"&&Math.abs(ht)<=1&&Math.abs(S)<=1&&(we=[ht*.5+.5,S*.5+.5,.09,.24],Ae.playSlosh(.5))},Fe=k=>{if(!Te)return;const[ht,S]=he(k.clientX,k.clientY);if(L==="expose"&&ke>=0)Ke[ke].x=Math.max(-.82,Math.min(.82,ht+Ze)),Ke[ke].y=Math.max(-.82,Math.min(.82,S+Ge));else if(L==="develop"){const U=ht-oe,V=S-Q,O=Math.hypot(U,V);O>.008&&Math.abs(ht)<=1.05&&Math.abs(S)<=1.05&&(we=[Math.max(.05,Math.min(.95,ht*.5+.5)),Math.max(.05,Math.min(.95,S*.5+.5)),.09,Math.min(.28,.08+O*1.9)],Ee=[Math.max(-1,Math.min(1,U*4.5)),Math.max(-1,Math.min(1,V*4.5))],O>.05&&Ae.playSlosh(Math.min(1,O*6)))}oe=ht,Q=S},nt=()=>{Te=!1,ke=-1},lt=k=>{L==="expose"&&(k.preventDefault(),Ke[He].angle+=k.deltaY*.0024)},ie=k=>{k.key==="Escape"?i.navigate("/"):k.key===" "&&L==="expose"?(k.preventDefault(),k.repeat||(i.audio.unlockIfEnabled(),le(!0))):(k.key==="Enter"||k.key==="d"||k.key==="D")&&L==="expose"&&A>=.15?ve():(k.key==="f"||k.key==="F")&&L==="develop"?ae():(k.key==="r"||k.key==="R")&&L==="fixed"?D():L==="expose"&&(k.key==="q"||k.key==="Q")?Ke[He].angle-=.16:L==="expose"&&(k.key==="e"||k.key==="E")?Ke[He].angle+=.16:L==="develop"&&(k.key==="ArrowLeft"&&(Ee=[-.9,0]),k.key==="ArrowRight"&&(Ee=[.9,0]),k.key==="ArrowUp"&&(Ee=[0,.9]),k.key==="ArrowDown"&&(Ee=[0,-.9]),k.key.startsWith("Arrow")&&Ae.playSlosh(.55))},ye=k=>{k.key===" "&&Me&&le(!1)};t.addEventListener("pointerdown",We),window.addEventListener("pointermove",Fe),window.addEventListener("pointerup",nt),window.addEventListener("pointercancel",nt),t.addEventListener("wheel",lt,{passive:!1}),window.addEventListener("keydown",ie),window.addEventListener("keyup",ye);const Ie=()=>{const k=e.getBoundingClientRect();Le=zi(1.75),ue=Math.max(1,Math.floor(k.width*Le)),fe=Math.max(1,Math.floor(k.height*Le)),t.width=ue,t.height=fe;const ht=k.width/Math.max(1,k.height),S=ht<1?ht*.72:.66;Re=S,xe=S};Ie();const at=new ResizeObserver(Ie);at.observe(e);const Oe=i.onReducedMotionChange(k=>{pe=k});D();const J=new Float32Array(20),Ne=new Int32Array(5);let ot=0;const vt=performance.now();let bt=0,wt=!1;const it=k=>{if(wt)return;const ht=rt.tick(k),S=Math.min(.05,ht/1e3),U=(k-vt)*.001;for(let O=0;O<5;O++){const H=Ke[O];J[O*4]=H.x,J[O*4+1]=H.y,J[O*4+2]=H.angle,J[O*4+3]=H.scale,Ne[O]=H.enabled?1:0}const V=wi[tt].blur;if(E.bindVertexArray(Se),E.disable(E.BLEND),L==="expose"&&Me){A+=S,A>=.15&&M.disabled&&(M.disabled=!1),E.bindFramebuffer(E.FRAMEBUFFER,de.fbo),E.viewport(0,0,j,j),E.useProgram(K),E.activeTexture(E.TEXTURE0),E.bindTexture(E.TEXTURE_2D,be.tex),E.uniform1i(st.uPrevExposure,0),E.uniform1f(st.uDt,S),E.uniform1f(st.uExposing,1),E.uniform1f(st.uApertureBlur,V),E.uniform2f(st.uBeamCenter,0,0),E.uniform4fv(st.uSpecPos,J),E.uniform1iv(st.uSpecEnabled,Ne),E.drawArrays(E.TRIANGLES,0,3);const O=be;be=de,de=O,ne()}if(L==="develop"){_+=S,Ae.playMetronomeTick(_),Ee[0]*=Math.exp(-3.8*S),Ee[1]*=Math.exp(-3.8*S),E.viewport(0,0,me,me),E.useProgram(te);const O=pe?1:2;for(let Ce=0;Ce<O;Ce++){E.bindFramebuffer(E.FRAMEBUFFER,q.fbo),E.activeTexture(E.TEXTURE0),E.bindTexture(E.TEXTURE_2D,De.tex),E.uniform1i(Xe.uPrevFluid,0),E.uniform2f(Xe.uTexel,1/me,1/me),Ce===0?(E.uniform4fv(Xe.uStir,we),we[3]=0):E.uniform4f(Xe.uStir,.5,.5,.08,0),E.uniform2f(Xe.uTilt,Ee[0],Ee[1]),E.drawArrays(E.TRIANGLES,0,3);const ze=De;De=q,q=ze}E.bindFramebuffer(E.FRAMEBUFFER,$e.fbo),E.viewport(0,0,j,j),E.useProgram(_e),E.activeTexture(E.TEXTURE0),E.bindTexture(E.TEXTURE_2D,ge.tex),E.uniform1i(Je.uPrevDev,0),E.activeTexture(E.TEXTURE1),E.bindTexture(E.TEXTURE_2D,be.tex),E.uniform1i(Je.uLatentTex,1),E.activeTexture(E.TEXTURE2),E.bindTexture(E.TEXTURE_2D,De.tex),E.uniform1i(Je.uFluidTex,2),E.uniform1f(Je.uDt,S),E.uniform1f(Je.uDeveloping,1),E.uniform1f(Je.uDevTime,_),E.uniform1f(Je.uSeed,re),E.drawArrays(E.TRIANGLES,0,3);const H=ge;ge=$e,$e=H,ne()}if(L==="fixed"&&(F=Math.min(1,F+S*(pe?3.5:1.45)),Z=Math.min(1,Z+S*(pe?4:1.35))),E.bindFramebuffer(E.FRAMEBUFFER,null),E.viewport(0,0,ue,fe),E.useProgram(se),E.activeTexture(E.TEXTURE0),E.bindTexture(E.TEXTURE_2D,ge.tex),E.uniform1i(Ve.uDevTex,0),E.activeTexture(E.TEXTURE1),E.bindTexture(E.TEXTURE_2D,De.tex),E.uniform1i(Ve.uFluidTex,1),E.uniform2f(Ve.uResolution,ue,fe),E.uniform1i(Ve.uStage,L==="expose"?0:L==="develop"?1:2),E.uniform1f(Ve.uExposing,Me?1:0),E.uniform1f(Ve.uApertureBlur,V),E.uniform1f(Ve.uFixWash,F),E.uniform1f(Ve.uLightFade,Z),E.uniform1f(Ve.uTime,U),E.uniform1i(Ve.uSelectedSpec,He),E.uniform2f(Ve.uPaperRect,Re,xe),E.uniform4fv(Ve.uSpecPos,J),E.uniform1iv(Ve.uSpecEnabled,Ne),E.drawArrays(E.TRIANGLES,0,3),Pe&&Z>=.99&&(Pe=!1,X()),bt+=ht,bt>250){bt=0;const O=rt.snapshot(Le,ue,fe,pe,{stage:L,exposureSec:Number(A.toFixed(2)),devSec:Number(_.toFixed(2)),aperture:wi[tt].label,savedPrints:$});window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.telemetry=O),i.reportTelemetry("silver-halide",O.extra)}ot=requestAnimationFrame(it)};return ot=requestAnimationFrame(it),{getStateSnapshot(){return{stage:L,exposureSec:Number(A.toFixed(2)),devSec:Number(_.toFixed(2)),aperture:wi[tt].label,savedPrints:$}},unmount(){wt=!0,cancelAnimationFrame(ot),at.disconnect(),c(),Oe(),Ae.dispose(),t.removeEventListener("pointerdown",We),window.removeEventListener("pointermove",Fe),window.removeEventListener("pointerup",nt),window.removeEventListener("pointercancel",nt),t.removeEventListener("wheel",lt),window.removeEventListener("keydown",ie),window.removeEventListener("keyup",ye);for(const k of[be,de,ge,$e,De,q])E.deleteFramebuffer(k.fbo),E.deleteTexture(k.tex);E.deleteVertexArray(Se),E.deleteProgram(K),E.deleteProgram(te),E.deleteProgram(_e),E.deleteProgram(se),e.remove()}}}},Hm=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform float uTime;
uniform int uPoleCount;
uniform vec4 uPoles[5]; // x, z, signedStrength, rippleEnergy
uniform int uSelectedPole;
uniform float uSurge;
uniform int uQuality;

const float DISH_R = 1.10;
const float RIM_OUTER = 1.24;
const float RIM_TOP = 0.14;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.12);
  return fract(p.x * p.y);
}

// Sharp, gracefully pointed concave Rosensweig peak lattice (NEVER flat-topped!)
float hexSpikeLattice(vec2 p) {
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 h = s * 0.5;
  vec2 a = mod(p, s) - h;
  vec2 b = mod(p - h, s) - h;
  float d2 = min(dot(a, a), dot(b, b));
  // Smooth rounded apex + concave tapered magnetic needle flanks!
  float r = sqrt(d2 + 0.0045);
  return clamp((exp(-r * 3.85) - 0.12) / 0.88, 0.0, 1.0);
}

// Magnetic dipole vector field + explicit like-pole repulsion canyon factor [0 = split canyon, 1 = continuous]
vec3 evalMagneticField(vec2 p, out float canyonMask) {
  vec3 B = vec3(0.0);
  float depth = 0.34;
  for (int i = 0; i < 5; i++) {
    if (i >= uPoleCount) break;
    vec4 pole = uPoles[i];
    vec3 rVec = vec3(p.x - pole.x, depth, p.y - pole.y);
    float r2 = dot(rVec, rVec) + 0.032;
    float r = sqrt(r2);
    float r3 = r2 * r;
    float r5 = r3 * r2;
    float m = pole.z * (1.0 + uSurge * 0.55);
    vec3 bi = (3.0 * rVec * (m * rVec.y) / r5) - vec3(0.0, m / r3, 0.0);
    B += bi;
  }

  // Genuine like-pole repulsion bisector canyon: two same-polarity poles tear open a stark dry metal corridor between them!
  canyonMask = 1.0;
  for (int i = 0; i < 5; i++) {
    if (i >= uPoleCount) break;
    for (int j = i + 1; j < 5; j++) {
      if (j >= uPoleCount) break;
      vec4 pi = uPoles[i];
      vec4 pj = uPoles[j];
      if (pi.z * pj.z > 0.05) {
        vec2 ab = pj.xy - pi.xy;
        float sep = length(ab);
        if (sep > 0.08 && sep < 1.35) {
          vec2 dir = ab / sep;
          vec2 mid = 0.5 * (pi.xy + pj.xy);
          vec2 rel = p - mid;
          // Distance perpendicular to the bisecting canyon wall
          float across = abs(dot(rel, dir));
          float along = abs(dot(rel, vec2(-dir.y, dir.x)));
          // Crisp, unmistakable dry metallic repulsion canyon right down the same-pole midline!
          float canyonHalfW = clamp(sep * 0.36, 0.11, 0.28);
          float alongEnv = exp(-(along * along) / (0.55 + sep * 0.65));
          float proximity = smoothstep(1.45, 0.18, sep);
          float cut = (1.0 - smoothstep(canyonHalfW * 0.45, canyonHalfW * 1.48, across)) * alongEnv * proximity;
          canyonMask *= (1.0 - cut);
        }
      }
    }
  }
  return B;
}

float fluidHOnly(vec2 p) {
  float rDish = length(p);
  float canyonMask;
  vec3 B = evalMagneticField(p, canyonMask);
  float bHoriz = length(B.xz);
  float fieldMag = length(B);

  float magPotential = clamp(fieldMag * 0.064, 0.0, 1.55);
  float wallContain = 1.0 - smoothstep(DISH_R - 0.14, DISH_R, rDish);

  // Smooth magnetic oil mound + opposite-pole arching bridge
  float mound = 0.19 * (1.0 - exp(-magPotential * magPotential * 1.35)) * wallContain;
  float bridge = 0.085 * smoothstep(2.2, 8.2, bHoriz) * wallContain * canyonMask;

  // Sharp tapered Rosensweig needles growing smoothly above critical magnetic field
  float instab = smoothstep(0.20, 0.68, magPotential) * wallContain;
  vec2 fieldDir = bHoriz > 0.05 ? B.xz / bHoriz : vec2(0.0);
  float freq = mix(5.2, 7.2, clamp(magPotential * 0.55, 0.0, 1.0));
  vec2 warpedP = p * freq - fieldDir * (0.24 * instab);
  float sp1 = hexSpikeLattice(warpedP + vec2(0.0, 0.03 * sin(uTime * 1.4)));
  float sp2 = hexSpikeLattice(warpedP * 1.35 + vec2(1.9, -2.1));
  float rawSpike = mix(sp1, max(sp1, sp2 * 0.72), smoothstep(0.65, 1.25, magPotential));

  float shock = 0.0;
  for (int i = 0; i < 5; i++) {
    if (i >= uPoleCount) break;
    float e = uPoles[i].w;
    if (e > 0.005) {
      float dp = length(p - uPoles[i].xy);
      shock += sin(dp * 26.0 - uTime * 14.0) * exp(-dp * 4.0) * e * 0.035;
    }
  }

  float spikeHeight = pow(rawSpike, 1.35) * instab * (0.20 + 0.22 * clamp(magPotential, 0.0, 1.35));
  float baseOil = 0.018 * smoothstep(0.08, 0.36, magPotential) * wallContain;

  float h = (baseOil + mound + bridge + spikeHeight + shock * wallContain) * pow(clamp(canyonMask, 0.0, 1.0), 1.65);
  // Carve stark dry steel corridor cleanly when like poles oppose
  h -= (1.0 - canyonMask) * 0.095;
  return h > 0.016 ? h : 0.0;
}

vec3 fluidNormal(vec2 p) {
  float e = 0.004;
  float hL = fluidHOnly(p - vec2(e, 0.0));
  float hR = fluidHOnly(p + vec2(e, 0.0));
  float hD = fluidHOnly(p - vec2(0.0, e));
  float hU = fluidHOnly(p + vec2(0.0, e));
  return normalize(vec3(hL - hR, 2.0 * e, hD - hU));
}

// High-contrast precision photography studio softboxes (deep black studio dark-field + razor-sharp white overhead strips!)
vec3 sampleLiquidStudioEnv(vec3 r) {
  vec3 dir = normalize(r);
  float up = clamp(dir.y, 0.0, 1.0);
  // True dark-field studio backdrop so non-specular obsidian ferrofluid stays JET BLACK!
  vec3 env = mix(vec3(0.008, 0.010, 0.014), vec3(0.042, 0.050, 0.062), pow(up, 1.2));

  if (dir.y > 0.08) {
    vec2 ceilP = dir.xz / dir.y;
    // Softly feathered architectural diffusers (eliminates harsh thin white bubble-ring artifacts around spike bases!)
    float s1x = smoothstep(0.46, 0.12, abs(ceilP.x - 0.56));
    float s1z = smoothstep(1.55, 0.95, abs(ceilP.y));
    env += vec3(1.68, 1.66, 1.62) * s1x * s1z * smoothstep(0.08, 0.34, dir.y);

    float s2x = smoothstep(0.38, 0.08, abs(ceilP.x + 0.66));
    float s2z = smoothstep(1.38, 0.85, abs(ceilP.y + 0.12));
    env += vec3(1.24, 1.36, 1.52) * s2x * s2z * smoothstep(0.08, 0.34, dir.y);
  }
  float horizon = exp(-abs(dir.y - 0.08) * 10.0);
  env += vec3(0.11, 0.14, 0.18) * horizon;
  return env;
}

vec3 shadeBrushedSteel(vec3 p, vec3 n, vec3 v, float tintScale) {
  float ang = atan(p.z, p.x);
  float r = length(p.xz);
  float brush = 0.95 + 0.05 * sin(r * 190.0) + 0.025 * sin(ang * 44.0 + r * 35.0);
  vec3 refl = reflect(-v, n);
  vec3 env = sampleLiquidStudioEnv(refl) * 0.55 + vec3(0.32, 0.35, 0.39);
  vec3 base = vec3(0.68, 0.71, 0.76) * brush * tintScale;
  float fres = 0.30 + 0.70 * pow(1.0 - max(dot(n, v), 0.0), 3.6);
  return mix(base * 0.72, env * base, fres * 0.65);
}

void main() {
  vec2 ndc = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  ndc.x *= uResolution.x / uResolution.y;

  vec3 rd = normalize(uCamForward + uCamRight * (ndc.x * uFovScale) + uCamUp * (ndc.y * uFovScale));
  vec3 ro = uCamPos;
  vec3 viewDir = -rd;

  vec3 bg = mix(vec3(0.79, 0.81, 0.84), vec3(0.89, 0.91, 0.93), clamp(vUv.y, 0.0, 1.0));
  vec3 col = bg;

  // 1. Always shade laboratory bench & recessed inner brushed-steel dish floor cleanly first (100% eliminates floor Z-fighting!)
  float tDeck = (rd.y < -0.001) ? (-ro.y / rd.y) : -1.0;
  if (tDeck > 0.0) {
    vec3 dp = ro + rd * tDeck;
    float r = length(dp.xz);

    if (r < DISH_R) {
      // Satin brushed stainless inner dish bottom (clearly visible in dry repulsion canyon!)
      float rimShadow = 1.0 - smoothstep(DISH_R - 0.24, DISH_R, r) * 0.45;
      col = shadeBrushedSteel(dp, vec3(0.0, 1.0, 0.0), viewDir, 0.82) * rimShadow;
    } else {
      float grain = (hash21(floor(dp.xz * 220.0)) - 0.5) * 0.012;
      vec3 bench = vec3(0.81, 0.83, 0.86) + grain;

      float ring1 = smoothstep(0.006, 0.0015, abs(r - 1.42));
      float ring2 = smoothstep(0.004, 0.001, abs(r - 1.62));
      float ang = atan(dp.z, dp.x);
      float ticks = smoothstep(0.965, 0.995, cos(ang * 36.0)) * smoothstep(1.34, 1.36, r) * (1.0 - smoothstep(1.42, 1.44, r));
      bench = mix(bench, vec3(0.42, 0.46, 0.52), max(max(ring1 * 0.45, ring2 * 0.25), ticks * 0.55));

      float dishShadow = exp(-max(0.0, r - RIM_OUTER) * 7.5) * 0.36;
      bench *= (1.0 - dishShadow);

      float fog = 1.0 - exp(-0.016 * tDeck * tDeck);
      col = mix(bench, bg, clamp(fog, 0.0, 1.0));
    }
  }

  // 2. Machined raised stainless rim top & beveled outer wall
  float tRimTop = (rd.y < -0.001) ? ((RIM_TOP - ro.y) / rd.y) : -1.0;
  if (tRimTop > 0.0) {
    vec3 rp = ro + rd * tRimTop;
    float rr = length(rp.xz);
    if (rr >= DISH_R && rr <= RIM_OUTER) {
      vec2 radDir = rp.xz / max(rr, 1e-4);
      float innerBevel = smoothstep(DISH_R + 0.028, DISH_R, rr);
      float outerBevel = smoothstep(RIM_OUTER - 0.028, RIM_OUTER, rr);
      vec3 rimN = normalize(vec3(radDir.x * (outerBevel - innerBevel) * 0.62, 1.0, radDir.y * (outerBevel - innerBevel) * 0.62));
      col = shadeBrushedSteel(rp, rimN, viewDir, 1.02);
    }
  }

  {
    float a = dot(rd.xz, rd.xz);
    float b = 2.0 * dot(ro.xz, rd.xz);
    float c = dot(ro.xz, ro.xz) - RIM_OUTER * RIM_OUTER;
    float disc = b * b - 4.0 * a * c;
    if (disc > 0.0 && a > 1e-6) {
      float tWall = (-b - sqrt(disc)) / (2.0 * a);
      if (tWall > 0.0 && (tDeck < 0.0 || tWall < tDeck)) {
        vec3 wp = ro + rd * tWall;
        if (wp.y >= 0.0 && wp.y <= RIM_TOP) {
          vec3 wn = normalize(vec3(wp.x, 0.08, wp.z));
          col = shadeBrushedSteel(wp, wn, viewDir, 0.92) * (0.70 + 0.30 * (wp.y / RIM_TOP));
        }
      }
    }
  }

  // 3. Inner stainless vertical cylinder wall & Raymarched Jet-Black Ferrofluid (bounding ceiling y = 0.95 -> ZERO clipped tips!)
  if (rd.y < -0.001) {
    float tTop = (0.95 - ro.y) / rd.y;
    float tBot = (0.005 - ro.y) / rd.y;
    float tStart = max(0.01, min(tTop, tBot));
    float tEnd = max(tTop, tBot);

    if (tEnd > tStart) {
      float stepSize = uQuality == 1 ? 0.009 : 0.014;
      float t = tStart;
      float prevT = tStart;
      bool hitFluid = false;
      bool hitInnerWall = false;
      vec3 hitPos = vec3(0.0);

      for (int i = 0; i < 165; i++) {
        if (t > tEnd) break;
        vec3 p = ro + rd * t;
        float r = length(p.xz);
        if (r < DISH_R) {
          float h = fluidHOnly(p.xz);
          if (h > 0.014 && p.y <= h) {
            float a = prevT;
            float b = t;
            for (int k = 0; k < 6; k++) {
              float m = 0.5 * (a + b);
              vec3 mp = ro + rd * m;
              float mh = fluidHOnly(mp.xz);
              if (length(mp.xz) < DISH_R && mh > 0.014 && mp.y <= mh) b = m;
              else a = m;
            }
            hitPos = ro + rd * (0.5 * (a + b));
            hitFluid = true;
            break;
          }
          float gap = p.y - h;
          prevT = t;
          t += max(stepSize * 0.42, min(stepSize * 2.4, gap * 0.34));
        } else {
          if (p.y <= RIM_TOP && p.y >= 0.0 && length((ro + rd * prevT).xz) < DISH_R) {
            hitInnerWall = true;
            hitPos = p;
            break;
          }
          prevT = t;
          t += stepSize * 1.4;
        }
      }

      if (hitFluid && length(hitPos.xz) < DISH_R) {
        float hHit = fluidHOnly(hitPos.xz);
        vec3 n = fluidNormal(hitPos.xz);
        vec3 refl = reflect(rd, n);
        vec3 env = sampleLiquidStudioEnv(refl);

        // True obsidian jet-black liquid mercury oil shading
        float ndv = max(dot(n, viewDir), 0.0);
        float fres = 0.045 + 0.955 * pow(1.0 - ndv, 4.6);
        float valleyAO = clamp(0.22 + hHit * 2.4, 0.20, 1.0);
        float rimAO = 1.0 - smoothstep(DISH_R - 0.12, DISH_R, length(hitPos.xz)) * 0.5;

        vec3 oilBase = vec3(0.006, 0.007, 0.010);
        vec3 specRefl = env * (0.14 + 0.92 * fres) * valleyAO * rimAO;

        // Razor-sharp studio pinpoint reflection sliding down glossy obsidian spike ridges
        vec3 keyL = normalize(vec3(0.42, 0.92, 0.24));
        vec3 hVec = normalize(keyL + viewDir);
        float pinpoint = pow(max(dot(n, hVec), 0.0), 260.0) * 1.85;

        col = oilBase + specRefl + vec3(0.98, 0.99, 1.0) * pinpoint;
      } else if (hitInnerWall) {
        vec3 inN = normalize(vec3(-hitPos.x, 0.10, -hitPos.z));
        col = shadeBrushedSteel(hitPos, inN, viewDir, 0.72) * (0.55 + 0.45 * (hitPos.y / RIM_TOP));
      }
    }
  }

  // Crisp subtle N (vermilion) / S (cobalt) magnetic pole reticle overlays on floor plane
  if (tDeck > 0.0) {
    vec3 dp = ro + rd * tDeck;
    for (int i = 0; i < 5; i++) {
      if (i >= uPoleCount) break;
      vec4 pole = uPoles[i];
      float d = length(dp.xz - pole.xy);
      float ringR = (i == uSelectedPole) ? 0.14 : 0.11;
      float ring = smoothstep(0.010, 0.002, abs(d - ringR));
      float dotC = smoothstep(0.022, 0.010, d);
      vec3 poleCol = (pole.z >= 0.0) ? vec3(0.88, 0.27, 0.21) : vec3(0.20, 0.47, 0.82);
      float vis = (i == uSelectedPole) ? 0.85 : 0.52;
      col = mix(col, poleCol, max(ring, dotC * 0.7) * vis);
    }
  }

  col = (col * (2.35 * col + 0.04)) / (col * (2.28 * col + 0.56) + 0.12);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;class Wm{channel=null;oscMain=null;oscHarm=null;gainMain=null;filter=null;hub;constructor(e){this.hub=e}ensure(){if(this.channel)return!0;const e=this.hub.createChannel(.6);if(!e)return!1;this.channel=e;const{ctx:t,bus:n}=e;return this.oscMain=t.createOscillator(),this.oscMain.type="sawtooth",this.oscMain.frequency.value=55,this.oscHarm=t.createOscillator(),this.oscHarm.type="triangle",this.oscHarm.frequency.value=110.4,this.filter=t.createBiquadFilter(),this.filter.type="lowpass",this.filter.frequency.value=180,this.filter.Q.value=4.5,this.gainMain=t.createGain(),this.gainMain.gain.value=0,this.oscMain.connect(this.filter),this.oscHarm.connect(this.filter),this.filter.connect(this.gainMain).connect(n),this.oscMain.start(),this.oscHarm.start(),!0}update(e,t,n){if(!this.hub.isEnabled()){this.gainMain&&this.channel&&this.gainMain.gain.setTargetAtTime(0,this.channel.ctx.currentTime,.06);return}if(!this.ensure()||!this.channel||!this.oscMain||!this.oscHarm||!this.filter||!this.gainMain)return;const s=this.channel.ctx.currentTime,r=52+e*16+n*24;this.oscMain.frequency.setTargetAtTime(r,s,.08),this.oscHarm.frequency.setTargetAtTime(r*(2+t*.055),s,.08),this.filter.frequency.setTargetAtTime(140+e*240+n*360,s,.06),this.gainMain.gain.setTargetAtTime(.055+e*.065+n*.075,s,.07)}playFlip(e){if(!this.hub.isEnabled()||!this.ensure()||!this.channel)return;const{ctx:t,bus:n}=this.channel,s=t.currentTime,r=t.createOscillator(),a=t.createGain();r.type="sine",r.frequency.setValueAtTime(e?140:210,s),r.frequency.exponentialRampToValueAtTime(e?260:95,s+.14),a.gain.setValueAtTime(1e-4,s),a.gain.linearRampToValueAtTime(.18,s+.01),a.gain.exponentialRampToValueAtTime(1e-4,s+.18),r.connect(a).connect(n),r.start(s),r.stop(s+.2)}dispose(){try{this.oscMain?.stop(),this.oscHarm?.stop()}catch{}this.oscMain=null,this.oscHarm=null,this.channel?.dispose(),this.channel=null}}function Bs(i){const e=Math.hypot(i[0],i[1],i[2])||1;return[i[0]/e,i[1]/e,i[2]/e]}function ul(i,e){return[i[1]*e[2]-i[2]*e[1],i[2]*e[0]-i[0]*e[2],i[0]*e[1]-i[1]*e[0]]}function dl(){return[{x:-.34,z:-.06,targetX:-.34,targetZ:-.06,polarity:1,strength:1.05,currentStrength:1.05,ripple:.4},{x:.34,z:.08,targetX:.34,targetZ:.08,polarity:-1,strength:1.05,currentStrength:-1.05,ripple:.4}]}const Xm={meta:{index:"05",id:"ferrofluid-dish",slug:"ferrofluid-dish",titleZh:"磁流对峙",titleEn:"Ferrofluid Dish",medium:"WebGL2 3D 隐式光线步进 · Rosensweig 磁尖刺",tagline:"在不锈钢实验皿下拖拽并翻转 N/S 极磁铁，迫使镜面黑磁流体在磁通对抗中竖起尖峰与裂谷。",accent:"#2d6ab8",bgTone:"#cfd5dc",textTone:"#161a20"},mount(i){const e=document.createElement("section");e.className="ferro-root",e.setAttribute("aria-label","磁流对峙 3D 磁流体交互实验");const t=document.createElement("canvas");t.className="ferro-canvas",e.appendChild(t);const n=document.createElement("header");n.className="ferro-header";const s=document.createElement("button");s.type="button",s.className="ferro-chip",s.textContent="← 展厅",s.addEventListener("click",()=>i.navigate("/"));const r=document.createElement("div");r.className="ferro-brand",r.innerHTML='<div class="ferro-sub">05 · FERROFLUID DISH</div><h1 class="ferro-title">磁流对峙</h1>';const a=document.createElement("button");a.type="button",a.className="ferro-chip";const o=ce=>{a.textContent=ce?"磁嗡：开":"磁嗡：关",a.setAttribute("aria-pressed",String(ce))};o(i.audio.isEnabled()),a.addEventListener("click",()=>{i.audio.toggle()});const c=i.audio.onChange(o);n.append(s,r,a),e.appendChild(n);const l=document.createElement("aside");l.className="ferro-gauge",l.setAttribute("aria-live","polite"),l.innerHTML=`
      <span class="ferro-gauge-k">峰值磁通密度</span>
      <span class="ferro-gauge-v">42.0 mT</span>
      <div class="ferro-gauge-poles"></div>
    `;const u=l.querySelector(".ferro-gauge-v"),h=l.querySelector(".ferro-gauge-poles");e.appendChild(l);const d=document.createElement("div");d.className="ferro-footer";const g=document.createElement("div");g.className="ferro-hint",g.textContent="拖动红(N)/蓝(S)磁极迫近对峙：异极架起共振液桥，同极撕出干涸金属裂谷。点击空白处投放新磁极，双击或按 F 翻转极性，按住空格充磁。";const v=document.createElement("div");v.className="ferro-controls";const b=document.createElement("div");b.className="ferro-group";const p=document.createElement("button");p.type="button",p.className="ferro-btn",p.textContent="翻转极性 (F)";const f=document.createElement("button");f.type="button",f.className="ferro-btn is-n",f.textContent="+ N极";const y=document.createElement("button");y.type="button",y.className="ferro-btn is-s",y.textContent="+ S极";const w=document.createElement("button");w.type="button",w.className="ferro-btn",w.textContent="移除选中",b.append(p,f,y,w);const m=document.createElement("div");m.className="ferro-group";const R=document.createElement("button");R.type="button",R.className="ferro-btn",R.textContent="按住充磁 (Space)";const M=document.createElement("button");M.type="button",M.className="ferro-btn",M.textContent="同极裂谷";const P=document.createElement("button");P.type="button",P.className="ferro-btn",P.textContent="异极对峙",m.append(R,M,P),v.append(b,m),d.append(g,v),e.appendChild(d),i.container.appendChild(e);const{gl:x,caps:T}=Ks(t,{antialias:!1});if(!x||!T.ok)return Bi(e,"当前环境不支持 WebGL2 3D 磁流体光线步进","《磁流对峙》依赖实时 3D 隐式曲面光线步进与反射着色器，请在支持 WebGL2 的浏览器中查看。",()=>i.navigate("/")),{unmount(){c(),e.remove()}};const W=fn(x,Nn,Hm),C=x.createVertexArray(),N={uResolution:x.getUniformLocation(W,"uResolution"),uCamPos:x.getUniformLocation(W,"uCamPos"),uCamRight:x.getUniformLocation(W,"uCamRight"),uCamUp:x.getUniformLocation(W,"uCamUp"),uCamForward:x.getUniformLocation(W,"uCamForward"),uFovScale:x.getUniformLocation(W,"uFovScale"),uTime:x.getUniformLocation(W,"uTime"),uPoleCount:x.getUniformLocation(W,"uPoleCount"),uPoles:x.getUniformLocation(W,"uPoles"),uSelectedPole:x.getUniformLocation(W,"uSelectedPole"),uSurge:x.getUniformLocation(W,"uSurge"),uQuality:x.getUniformLocation(W,"uQuality")},E=new Wm(i.audio),G=new Oi("ferrofluid-dish",T.renderer);let I=dl(),z=0,B=!1,ee=0,j=.25,me=.25,be=.86,de=.86,ge=i.reducedMotion,$e=1,De=1,q=1,K=.52,te=0;function _e(){h.innerHTML="",I.forEach((ce,D)=>{const ne=document.createElement("span");ne.className=`ferro-pole-dot ${ce.polarity>0?"is-n":"is-s"} ${D===z?"is-selected":""}`,ne.textContent=ce.polarity>0?"N":"S",h.appendChild(ne)})}_e();function se(){if(I.length===0)return;const ce=I[z];ce.polarity=ce.polarity>0?-1:1,ce.ripple=1,E.playFlip(ce.polarity>0),_e(),te++}function Se(ce,D,ne){I.length>=5&&I.shift();const le=Math.random()*Math.PI*2,ve=.25+Math.random()*.48,ae=D??Math.cos(le)*ve,X=ne??Math.sin(le)*ve;I.push({x:ae,z:X,targetX:ae,targetZ:X,polarity:ce,strength:1.02,currentStrength:.1*ce,ripple:.9}),z=I.length-1,E.playFlip(ce>0),_e(),te++}p.addEventListener("click",()=>{i.audio.unlockIfEnabled(),se()}),f.addEventListener("click",()=>{i.audio.unlockIfEnabled(),Se(1)}),y.addEventListener("click",()=>{i.audio.unlockIfEnabled(),Se(-1)}),w.addEventListener("click",()=>{I.length<=1||(I.splice(z,1),z=Math.max(0,Math.min(z,I.length-1)),_e(),te++)}),R.addEventListener("pointerdown",ce=>{ce.preventDefault(),i.audio.unlockIfEnabled(),B=!0,R.setAttribute("aria-pressed","true"),te++}),window.addEventListener("pointerup",()=>{B&&(B=!1,R.setAttribute("aria-pressed","false"))}),M.addEventListener("click",()=>{i.audio.unlockIfEnabled(),I=[{x:-.32,z:0,targetX:-.32,targetZ:0,polarity:1,strength:1.15,currentStrength:1.15,ripple:.9},{x:.32,z:0,targetX:.32,targetZ:0,polarity:1,strength:1.15,currentStrength:1.15,ripple:.9}],z=0,E.playFlip(!0),_e(),te++}),P.addEventListener("click",()=>{i.audio.unlockIfEnabled(),I=dl(),z=0,E.playFlip(!1),_e(),te++});function st(){const D=De>$e?4.45:3.05,ne=[Math.sin(j)*Math.cos(be)*D,Math.sin(be)*D,Math.cos(j)*Math.cos(be)*D],le=[0,.05,0],ve=Bs([le[0]-ne[0],le[1]-ne[1],le[2]-ne[2]]),ae=Bs(ul(ve,[0,1,0])),X=Bs(ul(ae,ve));return{pos:ne,right:ae,up:X,forward:ve}}function Xe(ce,D){const ne=t.getBoundingClientRect(),le=(ce-ne.left)/Math.max(1,ne.width)*2-1,ve=1-(D-ne.top)/Math.max(1,ne.height)*2,ae=$e/Math.max(1,De),X=st(),Te=Bs([X.forward[0]+X.right[0]*(le*ae*K)+X.up[0]*(ve*K),X.forward[1]+X.right[1]*(le*ae*K)+X.up[1]*(ve*K),X.forward[2]+X.right[2]*(le*ae*K)+X.up[2]*(ve*K)]);if(Te[1]>=-.01)return null;const ke=(.04-X.pos[1])/Te[1];return ke<=0?null:[X.pos[0]+Te[0]*ke,X.pos[2]+Te[2]*ke]}function Je(ce,D){let ne=-1,le=1/0;for(let ve=0;ve<I.length;ve++){const ae=Math.hypot(ce-I[ve].x,D-I[ve].z);ae<.24&&ae<le&&(le=ae,ne=ve)}return ne}let Ve=!1,Ae="pole",rt=0,L=0,Ke=0,He=0,tt=0,Me=0;const A=ce=>{if(ce.target!==t)return;if(i.audio.unlockIfEnabled(),t.setPointerCapture(ce.pointerId),Ve=!0,Ke=ce.clientX,He=ce.clientY,tt=performance.now(),Me=0,ce.button===2||ce.shiftKey){Ae="orbit";return}const D=Xe(ce.clientX,ce.clientY);if(!D){Ae="orbit";return}const ne=Je(D[0],D[1]);if(ne>=0)z=ne,_e(),Ae="pole",rt=I[ne].targetX-D[0],L=I[ne].targetZ-D[1],e.classList.add("is-drag-pole");else if(Math.hypot(D[0],D[1])<=.98){const le=I.length>0&&I[I.length-1].polarity>0?-1:1;Se(le,D[0],D[1]),Ae="pole",rt=0,L=0,e.classList.add("is-drag-pole")}else Ae="orbit";te>3&&(g.style.opacity="0.45")},_=ce=>{const D=Xe(ce.clientX,ce.clientY);if(!Ve){const ne=D?Je(D[0],D[1]):-1;e.classList.toggle("is-hover-pole",ne>=0);return}if(Me+=Math.hypot(ce.clientX-Ke,ce.clientY-He),Ae==="orbit")me-=(ce.clientX-Ke)*.0068,de=Math.max(.45,Math.min(1.42,de+(ce.clientY-He)*.0055));else if(Ae==="pole"&&D&&I[z]){let ne=D[0]+rt,le=D[1]+L;const ve=Math.hypot(ne,le);ve>.96&&(ne=ne/ve*.96,le=le/ve*.96);const ae=I[z],X=Math.hypot(ne-ae.targetX,le-ae.targetZ);ae.targetX=ne,ae.targetZ=le,X>.015&&(ae.ripple=Math.min(1,ae.ripple+X*2.2))}Ke=ce.clientX,He=ce.clientY},F=()=>{Ve&&(Ve=!1,e.classList.remove("is-drag-pole"),Ae==="pole"&&Me<7&&performance.now()-tt<260&&se())},Z=ce=>ce.preventDefault(),re=ce=>{ce.key==="Escape"?i.navigate("/"):ce.key==="f"||ce.key==="F"?se():ce.key===" "?(ce.preventDefault(),B=!0,R.setAttribute("aria-pressed","true")):ce.key==="Tab"?(ce.preventDefault(),I.length>0&&(z=(z+1)%I.length,_e())):ce.key==="ArrowLeft"?me-=.2:ce.key==="ArrowRight"?me+=.2:ce.key==="ArrowUp"?de=Math.min(1.4,de+.12):ce.key==="ArrowDown"&&(de=Math.max(.45,de-.12))},$=ce=>{ce.key===" "&&(B=!1,R.setAttribute("aria-pressed","false"))};t.addEventListener("pointerdown",A),window.addEventListener("pointermove",_),window.addEventListener("pointerup",F),window.addEventListener("pointercancel",F),t.addEventListener("contextmenu",Z),window.addEventListener("keydown",re),window.addEventListener("keyup",$);const Pe=()=>{const ce=e.getBoundingClientRect();q=zi(ce.width<600?1.25:1.5),$e=Math.max(1,Math.floor(ce.width*q)),De=Math.max(1,Math.floor(ce.height*q)),t.width=$e,t.height=De,K=ce.width<ce.height?.62:.52};Pe();const pe=new ResizeObserver(Pe);pe.observe(e);const we=i.onReducedMotionChange(ce=>{ge=ce}),Ee=new Float32Array(20);let ue=0;const fe=performance.now();let Le=0,Re=!1;const xe=ce=>{if(Re)return;const D=G.tick(ce),ne=Math.min(.05,D/1e3),le=(ce-fe)*.001,ve=ge?.35:1-Math.exp(-10*ne);j+=(me-j)*ve,be+=(de-be)*ve,ee+=((B?1:0)-ee)*Math.min(1,ne*8);let ae=0,X=0;for(let Ze=0;Ze<5;Ze++)if(Ze<I.length){const Ge=I[Ze];Ge.x+=(Ge.targetX-Ge.x)*Math.min(1,ne*15),Ge.z+=(Ge.targetZ-Ge.z)*Math.min(1,ne*15);const oe=Ge.polarity*Ge.strength;Ge.currentStrength+=(oe-Ge.currentStrength)*Math.min(1,ne*11),Ge.ripple*=Math.exp(-3.2*ne),Ee[Ze*4]=Ge.x,Ee[Ze*4+1]=Ge.z,Ee[Ze*4+2]=Ge.currentStrength,Ee[Ze*4+3]=ge?0:Ge.ripple,ae+=Math.abs(Ge.currentStrength);for(let Q=Ze+1;Q<I.length;Q++){const he=I[Q],qe=Math.hypot(Ge.x-he.x,Ge.z-he.z);Ge.polarity===he.polarity&&qe<.85&&(X+=(.85-qe)/.85)}}else Ee[Ze*4]=0,Ee[Ze*4+1]=0,Ee[Ze*4+2]=0,Ee[Ze*4+3]=0;const Te=(ae*19.5*(1+ee*.65)).toFixed(1);u.textContent=`${Te} mT`,E.update(Math.min(1,ae*.3),Math.min(1,X),ee);const ke=st();if(x.viewport(0,0,$e,De),x.disable(x.BLEND),x.useProgram(W),x.bindVertexArray(C),x.uniform2f(N.uResolution,$e,De),x.uniform3fv(N.uCamPos,ke.pos),x.uniform3fv(N.uCamRight,ke.right),x.uniform3fv(N.uCamUp,ke.up),x.uniform3fv(N.uCamForward,ke.forward),x.uniform1f(N.uFovScale,K),x.uniform1f(N.uTime,ge?0:le),x.uniform1i(N.uPoleCount,I.length),x.uniform4fv(N.uPoles,Ee),x.uniform1i(N.uSelectedPole,z),x.uniform1f(N.uSurge,ee),x.uniform1i(N.uQuality,$e>900?1:0),x.drawArrays(x.TRIANGLES,0,3),Le+=D,Le>250){Le=0;const Ze=G.snapshot(q,$e,De,ge,{poles:I.length,peakMT:Number(Te),repulsionStress:Number(X.toFixed(2)),surge:Number(ee.toFixed(2)),interactions:te});window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.telemetry=Ze),i.reportTelemetry("ferrofluid-dish",Ze.extra)}ue=requestAnimationFrame(xe)};return ue=requestAnimationFrame(xe),{getStateSnapshot(){return{poles:I.length,pole0Polarity:I[0]?.polarity??0,pole1Polarity:I[1]?.polarity??0,surge:Number(ee.toFixed(2)),interactions:te}},unmount(){Re=!0,cancelAnimationFrame(ue),pe.disconnect(),c(),we(),E.dispose(),t.removeEventListener("pointerdown",A),window.removeEventListener("pointermove",_),window.removeEventListener("pointerup",F),window.removeEventListener("pointercancel",F),t.removeEventListener("contextmenu",Z),window.removeEventListener("keydown",re),window.removeEventListener("keyup",$),x.deleteVertexArray(C),x.deleteProgram(W),e.remove()}}}},qm=`
uniform vec4 uWells[6];     // x, z, currentMass (+ = well dip, - = peak lift), softening
uniform int uWellCount;
uniform vec4 uRipple;       // x, z, amp, phase

varying vec3 vWorldPos;
varying float vHeight;
varying float vSlope;
varying vec2 vPlaneXZ;

void evalSurface(vec2 p, out float y, out vec2 grad) {
  y = 0.0;
  grad = vec2(0.0);
  for (int i = 0; i < 6; i++) {
    if (i >= uWellCount) break;
    vec4 w = uWells[i];
    vec2 d = p - w.xy;
    float r2 = dot(d, d);
    float s2 = w.w * w.w;
    float invR = inversesqrt(r2 + s2);
    float invR3 = invR * invR * invR;
    float fall = exp(-r2 * 0.18);
    float val = -w.z * invR * fall;
    y += val;
    grad += w.z * d * (invR3 + 0.36 * invR) * fall;
  }
  if (uRipple.z > 0.001) {
    float dr = length(p - uRipple.xy);
    float env = exp(-dr * 1.15) * uRipple.z;
    float wave = sin(dr * 9.5 - uRipple.w);
    y += env * wave * 0.16;
  }
  // Wide silky perimeter fade so outer edges NEVER pinch into harsh dark grey triangles!
  vec2 e = smoothstep(1.72, 2.48, abs(p));
  float edgeClamp = (1.0 - e.x) * (1.0 - e.y);
  y *= edgeClamp;
  grad *= edgeClamp;
}

void main() {
  vec2 xz = position.xz;
  float h;
  vec2 g;
  evalSurface(xz, h, g);
  vec3 displaced = vec3(xz.x, h, xz.y);
  vWorldPos = (modelMatrix * vec4(displaced, 1.0)).xyz;
  vHeight = h;
  vSlope = length(g);
  vPlaneXZ = xz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPos, 1.0);
}
`,Ym=`
uniform vec4 uSpheres[10];
uniform int uSphereCount;
uniform vec4 uWells[6];
uniform int uWellCount;
uniform vec4 uPulses[6]; // x, z, age (0..1), isGlass (0 or 1)

varying vec3 vWorldPos;
varying float vHeight;
varying float vSlope;
varying vec2 vPlaneXZ;

float gridLine(vec2 coord, float stepSize, float widthPx) {
  vec2 p = coord / stepSize;
  vec2 g = abs(fract(p - 0.5) - 0.5) / max(fwidth(p), vec2(0.0005));
  float line = min(g.x, g.y);
  return 1.0 - smoothstep(0.0, widthPx, line);
}

float contourLine(float val, float stepSize, float widthPx) {
  float p = val / stepSize;
  float g = abs(fract(p - 0.5) - 0.5) / max(fwidth(p), 0.0005);
  return 1.0 - smoothstep(0.0, widthPx, g);
}

void main() {
  vec3 paper = vec3(0.960, 0.950, 0.926);

  float wellShade = clamp(-vHeight * 0.36, -0.10, 0.28);
  float peakLift = clamp(vHeight * 0.26, 0.0, 0.18);
  vec3 col = paper - vec3(wellShade * 0.24, wellShade * 0.21, wellShade * 0.16);
  col += vec3(0.04, 0.03, 0.01) * peakLift;

  vec3 dx = dFdx(vWorldPos);
  vec3 dy = dFdy(vWorldPos);
  vec3 n = normalize(cross(dx, dy));
  float ndl = dot(n, normalize(vec3(0.55, 0.80, 0.40)));
  col *= (0.90 + 0.13 * clamp(ndl, 0.0, 1.0));

  float minorGrid = gridLine(vPlaneXZ, 0.22, 1.0);
  float majorGrid = gridLine(vPlaneXZ, 0.66, 1.25);
  col = mix(col, vec3(0.76, 0.75, 0.72), minorGrid * 0.45);
  col = mix(col, vec3(0.46, 0.47, 0.50), majorGrid * 0.50);

  // Topographic elevation contour rings
  float contour = contourLine(vHeight, 0.105, 1.4);
  float contourVis = smoothstep(0.03, 0.15, abs(vHeight) + vSlope * 0.07);
  vec3 contourInk = vHeight <= 0.0 ? vec3(0.16, 0.25, 0.36) : vec3(0.68, 0.28, 0.20);
  col = mix(col, contourInk, contour * contourVis * 0.65);

  // VISIBLE ACOUSTIC CONTOUR PULSE RINGS: every chime radiates a luminous brass or cobalt ring across the drafting sheet!
  for (int i = 0; i < 6; i++) {
    vec4 pl = uPulses[i];
    if (pl.z <= 0.0 || pl.z >= 1.0) continue;
    float d = length(vPlaneXZ - pl.xy);
    float radius = 0.06 + pl.z * 0.85;
    float ring = smoothstep(0.045, 0.0, abs(d - radius)) * (1.0 - pl.z);
    float contourBoost = smoothstep(0.42, 0.0, d) * contour * (1.0 - pl.z);
    vec3 pulseCol = pl.w > 0.5 ? vec3(0.16, 0.42, 0.74) : vec3(0.76, 0.52, 0.18);
    col = mix(col, pulseCol, clamp(ring * 0.72 + contourBoost * 0.85, 0.0, 0.9));
  }

  // Minimal precision well center crosshairs (refined architectural marks)
  for (int i = 0; i < 6; i++) {
    if (i >= uWellCount) break;
    vec4 w = uWells[i];
    vec2 dd = vPlaneXZ - w.xy;
    float d = length(dd);
    float ring = smoothstep(0.012, 0.002, abs(d - 0.105));
    float cross = (smoothstep(0.010, 0.002, abs(dd.x)) * step(abs(dd.y), 0.065)) +
                  (smoothstep(0.010, 0.002, abs(dd.y)) * step(abs(dd.x), 0.065));
    vec3 markCol = w.z >= 0.0 ? vec3(0.16, 0.20, 0.26) : vec3(0.74, 0.30, 0.22);
    col = mix(col, markCol, clamp(max(ring * 0.55, cross * 0.68), 0.0, 0.85));
  }

  // Contact occlusion shadows directly beneath orbiting spheres
  for (int i = 0; i < 10; i++) {
    if (i >= uSphereCount) break;
    vec4 s = uSpheres[i];
    if (s.w < 0.5) continue;
    float ds = length(vPlaneXZ - s.xy);
    float sh = exp(-(ds * ds) / (s.z * s.z * 2.1));
    col *= (1.0 - sh * 0.44);
  }

  // Hairline architectural drafting border
  vec2 edge = abs(vPlaneXZ);
  float border = smoothstep(2.49, 2.52, max(edge.x, edge.y));
  col = mix(col, vec3(0.22, 0.23, 0.25), border * 0.78);

  gl_FragColor = vec4(col, 1.0);
}
`;function Zm(){return new mn({vertexShader:qm,fragmentShader:Ym,uniforms:{uWells:{value:Array.from({length:6},()=>new Rt(0,0,0,.45))},uWellCount:{value:0},uRipple:{value:new Rt(0,0,0,0)},uSpheres:{value:Array.from({length:10},()=>new Rt(0,0,.09,0))},uSphereCount:{value:0},uPulses:{value:Array.from({length:6},()=>new Rt(0,0,2,0))}},side:Sn})}const hl=[1,9/8,5/4,4/3,3/2,5/3,15/8,2,9/4,5/2,3];class $m{channel=null;hub;activeVoices=0;maxVoices=12;lastVoiceTime=0;scale="just";constructor(e){this.hub=e}ensure(){return this.channel||(this.channel=this.hub.createChannel(.72)),this.channel}strikeContour(e,t,n,s){if(!this.hub.isEnabled())return;const r=performance.now();if(this.activeVoices>=this.maxVoices||r-this.lastVoiceTime<42)return;this.lastVoiceTime=r;const a=this.ensure();if(!a)return;const{ctx:o,bus:c}=a,l=o.currentTime,u=this.scale==="bronze"?146.83:this.scale==="glass"?293.66:220,h=Math.abs(e)%hl.length,d=n?2:1,g=u*hl[h]*d,v=Math.max(.18,Math.min(1,t*.42)),b=o.createStereoPanner();b.pan.value=Math.max(-.85,Math.min(.85,s*.36)),b.connect(c);const p=n?[{mult:1,amp:.13*v,decay:1.15},{mult:2.756,amp:.045*v,decay:.55},{mult:5.404,amp:.018*v,decay:.25}]:[{mult:1,amp:.16*v,decay:1.45},{mult:2,amp:.065*v,decay:.82},{mult:3.01,amp:.028*v,decay:.42}];this.activeVoices++;let f=0;for(const y of p){const w=o.createOscillator(),m=o.createGain();w.type="sine",w.frequency.value=g*y.mult,m.gain.setValueAtTime(1e-4,l),m.gain.linearRampToValueAtTime(y.amp,l+.006),m.gain.exponentialRampToValueAtTime(1e-4,l+y.decay),w.connect(m).connect(b),w.start(l),w.stop(l+y.decay+.04),f=Math.max(f,y.decay)}window.setTimeout(()=>{this.activeVoices=Math.max(0,this.activeVoices-1);try{b.disconnect()}catch{}},Math.round((f+.08)*1e3))}playWellRelease(e,t){if(!this.hub.isEnabled())return;const n=this.ensure();if(!n)return;const{ctx:s,bus:r}=n,a=s.currentTime,o=s.createOscillator(),c=s.createGain(),l=s.createStereoPanner();l.pan.value=Math.max(-.8,Math.min(.8,t*.35)),o.type="triangle",o.frequency.setValueAtTime(e?260:130,a),o.frequency.exponentialRampToValueAtTime(e?110:220,a+.28),c.gain.setValueAtTime(1e-4,a),c.gain.linearRampToValueAtTime(.14,a+.012),c.gain.exponentialRampToValueAtTime(1e-4,a+.38),o.connect(c).connect(l).connect(r),o.start(a),o.stop(a+.4)}dispose(){this.channel?.dispose(),this.channel=null}}const In=2.52,zr=58,Km={meta:{index:"06",id:"geodesic-fugue",slug:"geodesic-fugue",titleZh:"曲率赋格",titleEn:"Geodesic Fugue",medium:"Three.js 3D 弹性引力曲面 · 辛积分轨道 · 物理模态合成",tagline:"在建筑图纸般的 3D 弹性经纬膜上按压出引力凹井，弹射黄铜与玻璃球体编织空间复调。",accent:"#b8883b",bgTone:"#f3f1eb",textTone:"#1f2226"},mount(i){const e=document.createElement("section");e.className="fugue-root",e.setAttribute("aria-label","曲率赋格 3D 弹性引力曲面与声律轨道");const t=document.createElement("canvas");t.className="fugue-canvas",e.appendChild(t);const n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("class","fugue-overlay-svg");const s=document.createElementNS("http://www.w3.org/2000/svg","line");s.setAttribute("stroke","#b8883b"),s.setAttribute("stroke-width","2"),s.setAttribute("stroke-dasharray","5 4"),s.setAttribute("visibility","hidden");const r=document.createElementNS("http://www.w3.org/2000/svg","circle");r.setAttribute("fill","none"),r.setAttribute("stroke","#1f2226"),r.setAttribute("stroke-width","1.6"),r.setAttribute("visibility","hidden"),n.append(s,r),e.appendChild(n);const a=document.createElement("header");a.className="fugue-top";const o=document.createElement("button");o.type="button",o.className="fugue-chip",o.textContent="← 展厅",o.addEventListener("click",()=>i.navigate("/"));const c=document.createElement("div");c.className="fugue-brand",c.innerHTML='<div class="fugue-kicker">06 · GEODESIC FUGUE</div><h1 class="fugue-title">曲率赋格</h1>';const l=document.createElement("button");l.type="button",l.className="fugue-chip";const u=ie=>{l.textContent=ie?"泛音：开":"泛音：关",l.setAttribute("aria-pressed",String(ie))};u(i.audio.isEnabled()),l.addEventListener("click",()=>{i.audio.toggle()});const h=i.audio.onChange(u);a.append(o,c,l),e.appendChild(a);const d=document.createElement("aside");d.className="fugue-score",d.setAttribute("aria-live","polite"),e.appendChild(d);const g=document.createElement("div");g.className="fugue-bottom";const v=document.createElement("div");v.className="fugue-hint",v.textContent="按住曲面压出深浅不一的引力井（长按更深，单击已有井口回弹释放）；切至「发黄铜球/发玻璃球」拖动弹射轨道，穿过等高线激起声律光环与纯律泛音。";const b=document.createElement("div");b.className="fugue-controls";const p=document.createElement("div");p.className="fugue-group";const f=[{id:"well",label:"压引力井"},{id:"peak",label:"拉斥力峰"},{id:"launch-brass",label:"发黄铜球"},{id:"launch-glass",label:"发玻璃球"}],y=new Map;for(const ie of f){const ye=document.createElement("button");ye.type="button",ye.className="fugue-btn",ye.textContent=ie.label,ye.setAttribute("aria-pressed",String(ie.id==="well")),ye.addEventListener("click",()=>tt(ie.id)),y.set(ie.id,ye),p.appendChild(ye)}const w=document.createElement("div");w.className="fugue-group";const m=[{id:"just",label:"纯律"},{id:"glass",label:"清音"},{id:"bronze",label:"古铜"}],R=new Map;for(const ie of m){const ye=document.createElement("button");ye.type="button",ye.className="fugue-btn",ye.textContent=ie.label,ye.setAttribute("aria-pressed",String(ie.id==="just")),ye.addEventListener("click",()=>{De.scale=ie.id,R.forEach((Ie,at)=>Ie.setAttribute("aria-pressed",String(at===ie.id)))}),R.set(ie.id,ye),w.appendChild(ye)}const M=document.createElement("div");M.className="fugue-group";const P=document.createElement("button");P.type="button",P.className="fugue-btn",P.textContent="清空球体";const x=document.createElement("button");x.type="button",x.className="fugue-btn",x.textContent="重置曲率",M.append(P,x),b.append(p,w,M),g.append(v,b),e.appendChild(g),i.container.appendChild(e);let T;try{T=new ec({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch{return Bi(e,"当前环境无法初始化 Three.js WebGL 渲染器","《曲率赋格》需要 WebGL 实时渲染三维弹性曲面与测地线轨道。",()=>i.navigate("/")),{unmount(){h(),e.remove()}}}T.toneMapping=js,T.toneMappingExposure=1.05;const W=T.getContext(),C=W.getExtension("WEBGL_debug_renderer_info"),N=String(C?W.getParameter(C.UNMASKED_RENDERER_WEBGL):W.getParameter(W.RENDERER)),E=new Nl;E.background=new mt("#f3f1eb");const G=new nn(37,1,.1,40),I=new Xl("#ffffff","#d8d2c6",1.15);E.add(I);const z=new $s("#fffbf2",1.55);z.position.set(3.5,6.2,3.2),E.add(z);const B=new $s("#dce6f2",.48);B.position.set(-4,3,-2.5),E.add(B);const ee=new Hi(In*2,In*2,96,96);ee.rotateX(-Math.PI/2);const j=Zm(),me=new Zt(ee,j);E.add(me);const be=new os(.118,28,28),de=new os(.098,28,28),ge=new Ci({color:"#d8a64c",emissive:"#4d3209",emissiveIntensity:.34,metalness:.36,roughness:.24}),$e=new Du({color:"#3c7ec2",emissive:"#102e4d",emissiveIntensity:.22,metalness:.08,roughness:.06,transparent:!0,opacity:.68,clearcoat:1,clearcoatRoughness:.04,depthWrite:!1}),De=new $m(i.audio),q=new Oi("geodesic-fugue",N);let K="well",te=[],_e=[],se={x:0,z:0,amp:0,phase:0};const Se=Array.from({length:6},()=>({x:0,z:0,age:2,isGlass:0}));let st=0,Xe=0,Je=i.reducedMotion,Ve=.62,Ae=.62,rt=.84,L=.84,Ke=8.45;function He(ie,ye,Ie){Se[st]={x:ie,z:ye,age:.01,isGlass:Ie?1:0},st=(st+1)%Se.length}function tt(ie){K=ie,y.forEach((ye,Ie)=>ye.setAttribute("aria-pressed",String(Ie===ie)))}function Me(ie,ye){let Ie=0,at=0,Oe=0;for(const wt of te){const it=ie-wt.x,k=ye-wt.z,ht=it*it+k*k,S=wt.softening*wt.softening,U=1/Math.sqrt(ht+S),V=U*U*U,O=Math.exp(-ht*.18);Ie+=-wt.currentMass*U*O;const H=wt.currentMass*(V+.36*U)*O;at+=it*H,Oe+=k*H}if(se.amp>.002){const wt=Math.hypot(ie-se.x,ye-se.z);Ie+=Math.exp(-wt*1.15)*se.amp*Math.sin(wt*9.5-se.phase)*.16}const J=Math.max(0,Math.min(1,(Math.abs(ie)-1.72)/.76)),Ne=Math.max(0,Math.min(1,(Math.abs(ye)-1.72)/.76)),ot=J*J*(3-2*J),vt=Ne*Ne*(3-2*Ne),bt=(1-ot)*(1-vt);return{y:Ie*bt,gx:at*bt,gz:Oe*bt}}function A(ie,ye,Ie,at,Oe){if(_e.length>=10){const k=_e.shift();E.remove(k.mesh,k.trailLine),k.trailLine.geometry.dispose(),k.trailLine.material.dispose()}const J=new Zt(Oe?de:be,Oe?$e:ge),Ne=Me(ie,ye),ot=Oe?.088:.115;J.position.set(ie,Ne.y+ot,ye),E.add(J);const vt=new Float32Array(zr*3);for(let k=0;k<zr;k++)vt[k*3]=ie,vt[k*3+1]=Ne.y+.015,vt[k*3+2]=ye;const bt=new $t;bt.setAttribute("position",new kt(vt,3));const wt=new Ka({color:Oe?"#2163a8":"#a86e22",transparent:!0,opacity:.78}),it=new kl(bt,wt);E.add(it),_e.push({x:ie,z:ye,vx:Ie,vz:at,radius:ot,mass:Oe?.72:1.35,isGlass:Oe,lastContourBand:Math.floor(Ne.y/.105),mesh:J,trailPts:vt,trailLine:it,trailHead:0,trailCount:1})}function _(){for(const ie of _e)E.remove(ie.mesh,ie.trailLine),ie.trailLine.geometry.dispose(),ie.trailLine.material.dispose();_e=[]}function F(){_(),te=[{x:-.46,z:.08,targetMass:.48,currentMass:.48,massVel:0,softening:.46},{x:.62,z:-.22,targetMass:.34,currentMass:.34,massVel:0,softening:.46}],A(-1.18,-.58,1.32,.92,!1),A(1.22,.42,-.95,1.36,!0),A(.05,1.15,1.48,-.45,!1),Z()}function Z(){const ie=te.filter(Ie=>Ie.targetMass>0).length,ye=te.filter(Ie=>Ie.targetMass<0).length;d.innerHTML=`引力井 ${ie} · 斥力峰 ${ye}<br/>轨道球 ${_e.length}/10 · 泛音 ${Xe}`}P.addEventListener("click",()=>{_(),Z()}),x.addEventListener("click",()=>{Xe=0,F()}),F();const re=new Yl,$=new xt,Pe=new Fn(new Y(0,1,0),0),pe=new Y;function we(ie,ye){const Ie=t.getBoundingClientRect();return $.x=(ie-Ie.left)/Math.max(1,Ie.width)*2-1,$.y=-((ye-Ie.top)/Math.max(1,Ie.height))*2+1,re.setFromCamera($,G),re.ray.intersectPlane(Pe,pe)?[pe.x,pe.z]:null}let Ee=!1,ue="press-well",fe=null,Le=0,Re=1,xe=[0,0],ce=[0,0],D=0,ne=0,le=0;const ve=ie=>{if(ie.target!==t)return;if(i.audio.unlockIfEnabled(),t.setPointerCapture(ie.pointerId),Ee=!0,D=ie.clientX,ne=ie.clientY,ie.shiftKey){ue="orbit";return}const ye=we(ie.clientX,ie.clientY);if(!ye||Math.abs(ye[0])>In-.12||Math.abs(ye[1])>In-.12){ue="orbit";return}if(le++,le>3&&(v.style.opacity="0.45"),K==="launch-brass"||K==="launch-glass"){ue="launch",xe=ye;const Oe=e.getBoundingClientRect();ce=[ie.clientX-Oe.left,ie.clientY-Oe.top],s.setAttribute("x1",String(ce[0])),s.setAttribute("y1",String(ce[1])),s.setAttribute("x2",String(ce[0])),s.setAttribute("y2",String(ce[1])),s.setAttribute("stroke",K==="launch-glass"?"#255c93":"#b8883b"),s.setAttribute("visibility","visible");return}const Ie=te.findIndex(Oe=>Math.hypot(Oe.x-ye[0],Oe.z-ye[1])<.28);if(Ie>=0){const Oe=te.splice(Ie,1)[0];se={x:Oe.x,z:Oe.z,amp:1,phase:0},De.playWellRelease(Oe.targetMass<0,Oe.x);for(const J of _e){const Ne=J.x-Oe.x,ot=J.z-Oe.z,vt=Math.hypot(Ne,ot)+.15;if(vt<1.3){const bt=(1.3-vt)*.55;J.vx+=Ne/vt*bt,J.vz+=ot/vt*bt}}Ee=!1,Z();return}ue="press-well",Re=ie.button===2||K==="peak"?-1:1,Le=performance.now(),te.length>=6&&te.shift(),fe={x:ye[0],z:ye[1],targetMass:Re*.16,currentMass:0,massVel:0,softening:.45},te.push(fe);const at=e.getBoundingClientRect();r.setAttribute("cx",String(ie.clientX-at.left)),r.setAttribute("cy",String(ie.clientY-at.top)),r.setAttribute("r","14"),r.setAttribute("stroke",Re>0?"#1f2226":"#b8523d"),r.setAttribute("visibility","visible"),Z()},ae=ie=>{if(Ee){if(ue==="orbit")Ae-=(ie.clientX-D)*.0068,L=Math.max(.45,Math.min(1.42,L+(ie.clientY-ne)*.0055));else if(ue==="launch"){const ye=e.getBoundingClientRect();s.setAttribute("x2",String(ie.clientX-ye.left)),s.setAttribute("y2",String(ie.clientY-ye.top))}else if(ue==="press-well"&&fe){const ye=we(ie.clientX,ie.clientY);if(ye){fe.x=Math.max(-In+.25,Math.min(In-.25,ye[0])),fe.z=Math.max(-In+.25,Math.min(In-.25,ye[1]));const Ie=e.getBoundingClientRect();r.setAttribute("cx",String(ie.clientX-Ie.left)),r.setAttribute("cy",String(ie.clientY-Ie.top))}}D=ie.clientX,ne=ie.clientY}},X=ie=>{if(Ee)if(Ee=!1,r.setAttribute("visibility","hidden"),s.setAttribute("visibility","hidden"),ue==="launch"){const ye=we(ie.clientX,ie.clientY);let Ie=1.25,at=.65;if(ye){Ie=(ye[0]-xe[0])*1.9,at=(ye[1]-xe[1])*1.9;const J=Math.hypot(Ie,at);J<.25?(Ie=1.15,at=.72):J>3.2&&(Ie=Ie/J*3.2,at=at/J*3.2)}const Oe=K==="launch-glass";A(xe[0],xe[1],Ie,at,Oe),De.strikeContour(2,1.4,Oe,xe[0]),Z()}else ue==="press-well"&&fe&&(se={x:fe.x,z:fe.z,amp:.45,phase:0},fe=null)},Te=ie=>ie.preventDefault(),ke=ie=>{if(ie.key==="Escape")i.navigate("/");else if(ie.key==="1")tt("well");else if(ie.key==="2")tt("peak");else if(ie.key==="3")tt("launch-brass");else if(ie.key==="4")tt("launch-glass");else if(ie.key===" "){ie.preventDefault();const ye=_e.length%2===1,Ie=Math.random()*Math.PI*2;A(Math.cos(Ie)*1.4,Math.sin(Ie)*1.4,-Math.sin(Ie)*1.45,Math.cos(Ie)*1.45,ye),Z()}else ie.key==="ArrowLeft"?Ae-=.2:ie.key==="ArrowRight"?Ae+=.2:ie.key==="ArrowUp"?L=Math.min(1.4,L+.12):ie.key==="ArrowDown"&&(L=Math.max(.45,L-.12))};t.addEventListener("pointerdown",ve),window.addEventListener("pointermove",ae),window.addEventListener("pointerup",X),window.addEventListener("pointercancel",X),t.addEventListener("contextmenu",Te),window.addEventListener("keydown",ke);let Ze=1,Ge=1,oe=1;const Q=()=>{const ie=e.getBoundingClientRect();Ze=Math.max(1,ie.width),Ge=Math.max(1,ie.height),oe=zi(2),T.setPixelRatio(oe),T.setSize(Ze,Ge,!1),G.aspect=Ze/Ge,G.fov=Ze<Ge?52:35,Ke=Ze<Ge?11.4:8.55,G.updateProjectionMatrix()};Q();const he=new ResizeObserver(Q);he.observe(e);const qe=i.onReducedMotionChange(ie=>{Je=ie});let We=0,Fe=0,nt=!1;const lt=ie=>{if(nt)return;const ye=q.tick(ie),Ie=Math.min(.033,ye/1e3);if(fe&&Ee&&ue==="press-well"){const it=(ie-Le)*.001,k=Math.min(.82,.16+it*.42);fe.targetMass=Re*k,r.setAttribute("r",String((14+k*34).toFixed(1)))}for(const it of te){const k=(it.targetMass-it.currentMass)*54-it.massVel*7.8;it.massVel+=k*Ie,it.currentMass+=it.massVel*Ie}se.amp>.002&&(se.phase+=Ie*11.5,se.amp*=Math.exp(-2.4*Ie));const at=Je?Ie*.45:Ie,Oe=6,J=at/Oe,Ne=3.85;for(let it=0;it<Oe;it++){for(const k of _e){const ht=Me(k.x,k.z),S=-ht.gx*Ne,U=-ht.gz*Ne;k.vx+=S*.5*J,k.vz+=U*.5*J,k.x+=k.vx*J,k.z+=k.vz*J;const V=In-.18;Math.abs(k.x)>V&&(k.x=Math.sign(k.x)*V,k.vx*=-.86),Math.abs(k.z)>V&&(k.z=Math.sign(k.z)*V,k.vz*=-.86);const O=Me(k.x,k.z);k.vx+=-O.gx*Ne*.5*J,k.vz+=-O.gz*Ne*.5*J;const H=Math.hypot(k.vx,k.vz);if(H>3.6){const Ce=3.6/H;k.vx*=Ce,k.vz*=Ce}else H<.35&&te.length>0&&(k.vx*=1+.3*J,k.vz*=1+.3*J);k.vx*=1-.025*J,k.vz*=1-.025*J}for(let k=0;k<_e.length;k++)for(let ht=k+1;ht<_e.length;ht++){const S=_e[k],U=_e[ht],V=U.x-S.x,O=U.z-S.z,H=Math.hypot(V,O),Ce=S.radius+U.radius+.02;if(H>1e-4&&H<Ce){const ze=V/H,Ue=O/H,Ye=(Ce-H)*.5;S.x-=ze*Ye,S.z-=Ue*Ye,U.x+=ze*Ye,U.z+=Ue*Ye;const Qe=U.vx-S.vx,dt=U.vz-S.vz,ct=Qe*ze+dt*Ue;if(ct<0){const je=-1.92*ct/(1/S.mass+1/U.mass);S.vx-=je/S.mass*ze,S.vz-=je/S.mass*Ue,U.vx+=je/U.mass*ze,U.vz+=je/U.mass*Ue,it===0&&Math.abs(ct)>.25&&(Xe++,He(S.x,S.z,U.isGlass),De.strikeContour(Math.round(Math.abs(ct)*3)+4,Math.abs(ct),U.isGlass,S.x))}}}}const ot=j.uniforms.uWells.value;for(let it=0;it<6;it++)if(it<te.length){const k=te[it];ot[it].set(k.x,k.z,k.currentMass,k.softening)}else ot[it].set(0,0,0,.45);j.uniforms.uWellCount.value=te.length,j.uniforms.uRipple.value.set(se.x,se.z,se.amp,se.phase);const vt=j.uniforms.uPulses.value;for(let it=0;it<6;it++){const k=Se[it];k.age<1&&(k.age+=Ie*1.05),vt[it].set(k.x,k.z,k.age,k.isGlass)}const bt=j.uniforms.uSpheres.value;for(let it=0;it<10;it++)if(it<_e.length){const k=_e[it],ht=Me(k.x,k.z);k.mesh.position.set(k.x,ht.y+k.radius,k.z),bt[it].set(k.x,k.z,k.radius,1);const S=Math.floor(ht.y/.105);if(S!==k.lastContourBand){k.lastContourBand=S;const V=Math.hypot(k.vx,k.vz);V>.28&&(Xe++,He(k.x,k.z,k.isGlass),De.strikeContour(S,V,k.isGlass,k.x))}const U=k.trailPts;for(let V=zr-1;V>0;V--)U[V*3]=U[(V-1)*3],U[V*3+1]=U[(V-1)*3+1],U[V*3+2]=U[(V-1)*3+2];U[0]=k.x,U[1]=ht.y+.018,U[2]=k.z,k.trailLine.geometry.attributes.position.needsUpdate=!0}else bt[it].set(0,0,.08,0);j.uniforms.uSphereCount.value=_e.length;const wt=Je?.35:1-Math.exp(-8.5*Ie);if(Ve+=(Ae-Ve)*wt,rt+=(L-rt)*wt,G.position.set(Math.sin(Ve)*Math.cos(rt)*Ke,Math.sin(rt)*Ke,Math.cos(Ve)*Math.cos(rt)*Ke),G.lookAt(0,-.18,0),T.render(E,G),Fe+=ye,Fe>250){Fe=0,Z();const it=q.snapshot(oe,Math.round(Ze*oe),Math.round(Ge*oe),Je,{wells:te.length,spheres:_e.length,chimes:Xe,mode:K,scale:De.scale});window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.telemetry=it),i.reportTelemetry("geodesic-fugue",it.extra)}We=requestAnimationFrame(lt)};return We=requestAnimationFrame(lt),{getStateSnapshot(){return{wells:te.length,spheres:_e.length,chimes:Xe,mode:K,scale:De.scale}},unmount(){nt=!0,cancelAnimationFrame(We),he.disconnect(),h(),qe(),De.dispose(),t.removeEventListener("pointerdown",ve),window.removeEventListener("pointermove",ae),window.removeEventListener("pointerup",X),window.removeEventListener("pointercancel",X),t.removeEventListener("contextmenu",Te),window.removeEventListener("keydown",ke),_(),ee.dispose(),j.dispose(),be.dispose(),de.dispose(),ge.dispose(),$e.dispose(),T.dispose(),e.remove()}}}},fl=[fc,Mc,Fm,Vm,Xm,Km],pl=document.getElementById("app"),jm=new ic,nc=window.matchMedia("(prefers-reduced-motion: reduce)");let Ia=nc.matches;const Fa=new Set;nc.addEventListener("change",i=>{Ia=i.matches;for(const e of Fa)e(Ia)});let Ri=null;const Ja=[];window.addEventListener("error",i=>{Ja.push(i.message||String(i.error))});window.addEventListener("unhandledrejection",i=>{Ja.push(String(i.reason))});window.__SIX_MATTERS__={currentRoute:"/",telemetry:null,getSnapshot:()=>Ri?.getStateSnapshot?.()??null,errors:Ja};function Jm(){const i=window.location.hash.replace(/^#\/?/,"").trim();if(i)return i;const e=window.location.pathname.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean),t=e[e.length-1]||"";return t==="six-matters"||t==="index.html"?"":t}function Qm(i){const e=i.replace(/^\/+|\/+$/g,""),t=e?`#/${e}`:"#/";window.location.hash!==t?window.location.hash=t:nr()}function nr(){Ri&&(Ri.unmount(),Ri=null),pl.innerHTML="";const i=Jm(),e=fl.find(n=>n.meta.slug===i||n.meta.id===i),t={container:pl,navigate:Qm,reducedMotion:Ia,onReducedMotionChange:n=>(Fa.add(n),()=>Fa.delete(n)),audio:jm,reportTelemetry:()=>{}};e?(document.title=`${e.meta.index} ${e.meta.titleZh} / ${e.meta.titleEn} — 六物工坊`,window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.currentRoute=`/${e.meta.slug}`),Ri=e.mount(t)):(document.title="六物工坊 / SIX MATTERS — 实时数字体验展",window.__SIX_MATTERS__&&(window.__SIX_MATTERS__.currentRoute="/"),Ri=rc(t,fl))}window.addEventListener("popstate",nr);window.addEventListener("hashchange",nr);nr();
