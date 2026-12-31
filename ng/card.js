'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],B=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const outC=t=>1-(1-t)**3,inOut=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,ease=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};

/* ---------- images ---------- */
const img={},NF=24,two=n=>String(n).padStart(2,'0'),CW=540,CH_=660;
const load=(k,src)=>new Promise(r=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(r);i.onerror=r;i.src=src;img[k]=i});
const ok=i=>i&&i.complete&&i.naturalWidth;
const first=Promise.all([load('stand','img/stand.webp'),load('tree','img/tree.webp'),load('o0','img/cat/o00.webp'),load('c0','img/cat/c00.webp'),document.fonts?Promise.race([document.fonts.load('40px Pacifico','К2'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):0]);
first.then(()=>{for(let i=1;i<NF;i++)for(const m of'oc')load(m+i,`img/cat/${m}${two(i)}.webp`)});

/* ---------- canvases ---------- */
const bg=$('#bg'),fg=$('#fg'),g=bg.getContext('2d'),f=fg.getContext('2d');let W,H,D;
function size(){D=Math.min(devicePixelRatio||1,2);W=bg.clientWidth;H=bg.clientHeight;for(const c of[bg,fg]){c.width=W*D;c.height=H*D}setup()}
const art=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
const glow=c=>art(32,32,x=>{const r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.22,c);r.addColorStop(.5,c+'55');r.addColorStop(1,c+'00');x.fillStyle=r;x.fillRect(0,0,32,32)});
const COL=['#ffcf5c','#ff4d6d','#ff9ad0','#8fd3ff','#b69cff','#fff0c8'],GL=COL.map(glow),ICE=glow('#a9b9ff');
const flake=art(48,48,x=>{const r=x.createRadialGradient(24,24,0,24,24,24);r.addColorStop(0,'#fff');r.addColorStop(.45,'#ffffffd0');r.addColorStop(1,'#fff0');x.fillStyle=r;x.fillRect(0,0,48,48)});
const heart=art(64,64,x=>{x.fillStyle='#ff3d5e';x.beginPath();x.moveTo(32,56);x.bezierCurveTo(-8,28,10,2,32,20);x.bezierCurveTo(54,2,72,28,32,56);x.fill()});
const dot=(c,i,x,y,s,a=1)=>{c.globalAlpha=a;c.drawImage(i,x-s/2,y-s/2,s,s)};

/* ---------- places ---------- */
let G,stars=[],bokeh=[],snow=[],near=[],flakes=[],room,skyArt;
function setup(){
  const r=Math.min(W*.405,H*.25);G={x:W/2,y:H*.40,r,q:r/1.18};
  stars=Array.from({length:90},()=>[rnd(W),rnd(H*.8),rnd(1.5,4),rnd(TAU)]);
  bokeh=Array.from({length:26},()=>[rnd(W),rnd(H),rnd(26,90),rnd(TAU),pick(['#ff5a4d','#ffb03a','#ff7aa8','#ffd27a'])]);
  snow=Array.from({length:calm?0:70},()=>({x:rnd(W),y:rnd(H),s:rnd(3,8),v:rnd(18,46),p:rnd(TAU)}));
  near=Array.from({length:calm?0:9},()=>({x:rnd(W),y:rnd(H),s:rnd(16,30),v:rnd(60,100),p:rnd(TAU)}));
  flakes=Array.from({length:150},()=>{const a=rnd(TAU),d=Math.sqrt(rnd());return{x:Math.cos(a)*d*.9,y:Math.sin(a)*d*.6+.3,vx:0,vy:0,s:rnd(.018,.05),p:rnd(TAU)}});
  room=art(W,H,x=>{const l=x.createLinearGradient(0,0,0,H);l.addColorStop(0,'#1a0d2e');l.addColorStop(.6,'#48122f');l.addColorStop(.76,'#6a1a30');l.addColorStop(.761,'#2c0c1c');l.addColorStop(1,'#160714');x.fillStyle=l;x.fillRect(0,0,W,H);
    for(const[bx,by,s,,c]of bokeh){if(by>H*.76)continue;const r=x.createRadialGradient(bx,by,0,bx,by,s/2);r.addColorStop(0,c+'50');r.addColorStop(.85,c+'48');r.addColorStop(1,c+'00');x.fillStyle=r;x.fillRect(bx-s,by-s,s*2,s*2)}});
  skyArt=art(W,H,x=>{const l=x.createLinearGradient(0,0,0,H);l.addColorStop(0,'#081433');l.addColorStop(.6,'#14285c');l.addColorStop(1,'#2c4584');x.fillStyle=l;x.fillRect(0,0,W,H)});
}

/* ---------- the snow globe ---------- */
let shakes=0,kick=0,kickT=-9,T0=0,mode='globe',lastShake=-9;
function pine(c,x,y,h,col){c.fillStyle=col;for(let i=0;i<3;i++){const w=h*(.24+.1*i),t=y-h+h*.24*i;c.beginPath();c.moveTo(x,t);c.quadraticCurveTo(x+w*.4,t+h*.3,x+w,t+h*.46);c.quadraticCurveTo(x,t+h*.56,x-w,t+h*.46);c.quadraticCurveTo(x-w*.4,t+h*.3,x,t);c.fill()}}
function drawGlobe(c,t,dt){
  const{x,y,r,q}=G,u=t-kickT,wob=calm?0:kick*Math.exp(-u*3.2)*Math.sin(u*24),base=y+1.2*q*.987,sw=2.6*q,sh=sw*420/900;
  c.save();c.translate(x,base+sh*.45);c.rotate(wob*.12);c.translate(-x+wob*r*.12,-(base+sh*.45));
  const sg=c.createRadialGradient(x,base+sh*.46,0,x,base+sh*.46,sw*.62);c.save();c.translate(0,(base+sh*.46)*.82);c.scale(1,.18);sg.addColorStop(0,'#000c');sg.addColorStop(1,'#0000');c.fillStyle=sg;c.fillRect(x-sw,base-sw,sw*2,sw*2.4);c.restore();
  c.globalAlpha=1;if(ok(img.stand))c.drawImage(img.stand,x-sw/2,base-sh/2,sw,sh);
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
  let l=c.createLinearGradient(0,y-r,0,y+r);l.addColorStop(0,'#0f2358');l.addColorStop(.62,'#2f559f');l.addColorStop(1,'#86a9dc');c.fillStyle=l;c.fillRect(x-r,y-r,2*r,2*r);
  pine(c,x-r*.62,y+r*.5,r*.62,'#1d5145');pine(c,x+r*.66,y+r*.48,r*.72,'#1d5145');pine(c,x-r*.86,y+r*.55,r*.46,'#2f6b5a');
  c.fillStyle='#f4f8ff';c.beginPath();c.ellipse(x,y+r*1.12,r*1.25,r*.68,0,0,TAU);c.fill();
  const ch=r*1.34,cw=ch*CW/CH_,im=(t-kickT<.9&&kick?img.c0:img.o0);if(ok(im))c.drawImage(im,x-cw*.46,y+r*.72-ch,cw,ch);
  c.fillStyle='#e3ecff';c.beginPath();c.ellipse(x,y+r*1.22,r*1.2,r*.62,0,0,TAU);c.fill();
  for(const p of flakes){
    p.vy+=.16*dt;const d=Math.exp(-1.1*dt);p.vx=p.vx*d+Math.sin(t*1.3+p.p)*.05*dt;p.vy*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;const m=Math.hypot(p.x,p.y);
    if(m>.96){p.x*=.96/m;p.y*=.96/m;const n=(p.vx*p.x+p.vy*p.y);if(n>0){p.vx-=1.5*n*p.x;p.vy-=1.5*n*p.y}}
    const fl=.66+.05*Math.cos(p.x*3);if(p.y>fl){p.y=fl+.0;p.vy=0;p.vx*=.8;if(shakes===0&&Math.random()<.004){p.y=-rnd(.5,.9);p.x=rnd(-.5,.5)}}
    dot(c,flake,x+p.x*r,y+p.y*r,p.s*r*1.5,.95)}
  c.globalAlpha=1;l=c.createRadialGradient(x,y,r*.70,x,y,r);l.addColorStop(0,'#fff0');l.addColorStop(.8,'#cfd8ff26');l.addColorStop(1,'#eaf0ffb0');c.fillStyle=l;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  c.lineCap='round';c.strokeStyle='#ffffffb8';c.lineWidth=r*.055;c.beginPath();c.arc(x,y,r*.87,Math.PI*1.08,Math.PI*1.32);c.stroke();c.lineWidth=r*.04;c.beginPath();c.arc(x,y,r*.87,Math.PI*1.38,Math.PI*1.42);c.stroke();c.strokeStyle='#ffd9a466';c.beginPath();c.arc(x,y,r*.90,Math.PI*.12,Math.PI*.3);c.stroke();
  // front lip of the stand over the glass
  const ry=base-.38*q*.987;c.beginPath();c.ellipse(x,ry,.80*q,.80*q*.16,0,Math.PI,0,true);c.lineTo(x+sw,ry);c.lineTo(x+sw,ry+sh*2);c.lineTo(x-sw,ry+sh*2);c.lineTo(x-sw,ry);c.closePath();c.clip();if(ok(img.stand))c.drawImage(img.stand,x-sw/2,base-sh/2,sw,sh);
  c.restore();
}
const SAY=['Нажми на шар, потряси его','Ещё раз!','Сильнее!'];
function shake(){
  if(mode!=='globe'||!ready||now-lastShake<.28)return;lastShake=now;music();jingle();navigator.vibrate?.(35);
  shakes++;kick=(shakes%2?1:-1)*(.7+.35*shakes);kickT=now;for(const p of flakes){const a=rnd(TAU),v=rnd(.6,1.5)*(1+.4*shakes);p.vx+=Math.cos(a)*v;p.vy+=Math.sin(a)*v-.5}
  if(shakes<3)$('.hint').textContent=SAY[shakes];
  else{mode='wait';B.classList.add('fly');B.classList.remove('closed');setTimeout(()=>{T0=now;if(calm)reveal();else{mode='show';plan()}},calm?0:420)}
}

/* ---------- numbers out of sparks ---------- */
let sparks=[],rockets=[],bits=[],todo=[],flash=0;
function digits(s,c1,c2){const w=Math.min(W*.92,620),h=w*.46,c=art(w|0,h|0,x=>{x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`${h*.82}px Pacifico, cursive`;const m=x.measureText(s).width;if(m>w*.96)x.font=`${h*.82*w*.96/m}px Pacifico, cursive`;x.fillText(s,w/2,h*.47)}),d=c.getContext('2d').getImageData(0,0,w|0,h|0).data,P=[];
  const st=Math.max(4,w/84);for(let y=0;y<h;y+=st)for(let x=0;x<w;x+=st)if(d[((y|0)*(w|0)+(x|0))*4+3]>128)P.push([x-w/2+W/2,y-h/2+H*.38]);
  return P.map(([x,y])=>{const a=rnd(TAU),r=rnd(.5,1)*Math.max(W,H)*.8;return{hx:x,hy:y,sx:W/2+Math.cos(a)*r,sy:H*.5+Math.sin(a)*r,x:0,y:0,vx:0,vy:0,d:rnd(.55),s:rnd(7,11.5)*Math.min(1.4,w/360),g:Math.random()<.75?c1:c2,p:rnd(TAU),t:0,free:0}})}
function boom(){sparks.forEach(p=>{const a=Math.atan2(p.y-H*.4,p.x-W/2)+rnd(-.5,.5),v=rnd(60,420);p.free=1;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v-90;p.l=0;p.m=rnd(.9,1.8)});flash=.55;pop(.9)}
function drawSparks(t,dt){g.globalCompositeOperation='lighter';
  for(let i=sparks.length;i--;){const p=sparks[i];let a=1;
    if(!p.free){p.t+=dt;const u=clamp((p.t-p.d)/.95),e=inOut(u);if(u<=0)continue;const w=(1-e)*2.2,cx=W/2,cy=H*.4,X=p.sx+(p.hx-p.sx)*e-cx,Y=p.sy+(p.hy-p.sy)*e-cy,c=Math.cos(w),n=Math.sin(w);p.x=cx+X*c-Y*n;p.y=cy+X*n+Y*c;a=.75+.25*Math.sin(t*9+p.p)}
    else{p.l+=dt;if(p.l>p.m){sparks.splice(i,1);continue}const d=Math.exp(-1.6*dt);p.vx*=d;p.vy=p.vy*d+190*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;a=1-p.l/p.m}
    dot(g,p.g,p.x,p.y,p.s*(p.free?1:1.05),a)}
  g.globalCompositeOperation='source-over'}

/* ---------- fireworks ---------- */
const SH={ball:n=>Array.from({length:n},(_,i)=>{const a=i*2.39996,r=Math.sqrt((i+.5)/n);return[Math.cos(a)*r,Math.sin(a)*r]}),ring:n=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=i%3?1:.5;return[Math.cos(a)*k,Math.sin(a)*k]}),
  heart:n=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return[.95*Math.sin(a)**3,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16]}),
  paw:n=>Array.from({length:n},(_,i)=>{const a=rnd(TAU),r=Math.sqrt(rnd());const c=[[0,.38,.44,.36],[-.62,-.10,.17,.23],[-.23,-.50,.17,.25],[.23,-.50,.17,.25],[.62,-.10,.17,.23]][i%9<5?0:i%9-4];return[c[0]+Math.cos(a)*r*c[2],c[1]+Math.sin(a)*r*c[3]]})};
function rocket(x,y,sh,c){if(rockets.length<9)rockets.push({x:x+rnd(-30,30),x1:x,y0:H+10,y1:y,t:0,d:rnd(.55,.75),sh:sh||pick(['ball','ball','ring','heart','paw']),c:c??(Math.random()*GL.length|0)})}
function burst(x,y,sh,c){const n=sh==='ball'?80:64,R=Math.min(W,520)*rnd(.75,1)*(sh==='ball'?1.15:1);if(bits.length>620)bits.splice(0,n);
  for(const[a,b]of SH[sh](n))bits.push({x,y,vx:a*R,vy:b*R,l:0,m:rnd(1.3,1.9),c:Math.random()<.2?5:c,s:rnd(7,12)});flash=Math.max(flash,.16);pop(.45)}
function drawFire(dt){g.globalCompositeOperation='lighter';g.lineCap='round';
  for(let i=rockets.length;i--;){const r=rockets[i];r.t+=dt;const u=clamp(r.t/r.d),e=outC(u),x=r.x+(r.x1-r.x)*e,y=r.y0+(r.y1-r.y0)*e;if(u>=1){rockets.splice(i,1);burst(r.x1,r.y1,r.sh,r.c);continue}
    for(let k=0;k<7;k++)dot(g,GL[0],x+rnd(-1,1),y+k*9*(1-e+.15),12-k*1.4,.8-k*.1)}
  for(let i=bits.length;i--;){const b=bits[i];b.l+=dt;if(b.l>b.m){bits.splice(i,1);continue}const d=Math.exp(-2.5*dt);b.vx*=d;b.vy=b.vy*d+46*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const q=b.l/b.m,a=(1-q*q)*(q>.6?.55+.45*Math.random():1);
    g.globalAlpha=a*.5;g.strokeStyle=COL[b.c];g.lineWidth=1.6;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.09,b.y-b.vy*.09);g.stroke();dot(g,GL[b.c],b.x,b.y,b.s*(1.15-q*.5),a)}
  g.globalCompositeOperation='source-over'}

/* ---------- night sky ---------- */
function drawSky(t){
  g.globalAlpha=1;g.drawImage(skyArt,0,0,W,H);
  for(const[x,y,s,p]of stars)dot(g,ICE,x,y,s*2,.45+.4*Math.sin(t*1.6+p));
}
const LIGHTS=[[0.3859,0.8439],[0.7052,0.8288],[0.2304,0.8131],[0.8231,0.779],[0.5137,0.8285],[0.1797,0.775],[0.7783,0.7967],[0.3224,0.8084],[0.6329,0.805],[0.2079,0.7751],[0.8083,0.7634],[0.4381,0.7963],[0.1987,0.7392],[0.7246,0.7759],[0.2753,0.7709],[0.798,0.7315],[0.5578,0.7765],[0.2032,0.7373],[0.7778,0.7441],[0.3732,0.7607],[0.6612,0.7505],[0.246,0.7324],[0.7906,0.7123],[0.4855,0.7436],[0.2142,0.7],[0.7335,0.7206],[0.3226,0.7227],[0.5931,0.7203],[0.2341,0.6933],[0.7681,0.6894],[0.4216,0.707],[0.6789,0.6923],[0.2886,0.6828],[0.7659,0.6589],[0.526,0.6854],[0.2382,0.654],[0.732,0.662],[0.3701,0.6673],[0.6184,0.659],[0.2716,0.6416],[0.7495,0.6313],[0.4652,0.6463],[0.2561,0.6144],[0.6852,0.6294],[0.334,0.6249],[0.5574,0.6204],[0.2707,0.599],[0.7197,0.5983],[0.4154,0.6031],[0.6319,0.5909],[0.3144,0.5798],[0.7219,0.5672],[0.5015,0.5765],[0.2844,0.5546],[0.679,0.559],[0.3801,0.5557],[0.5773,0.5457],[0.3116,0.5313],[0.6956,0.5259],[0.4557,0.5265],[0.6312,0.5117],[0.3618,0.5029],[0.6842,0.4919],[0.5271,0.4924],[0.3249,0.4775],[0.6574,0.4749],[0.425,0.4684],[0.5815,0.4533],[0.3625,0.4415],[0.6556,0.4348],[0.4878,0.4268],[0.3546,0.4128],[0.6101,0.4082],[0.4147,0.3958],[0.5358,0.375],[0.3873,0.3599],[0.6079,0.3518],[0.4684,0.3327],[0.5524,0.2986]],TW=['#ffcf5c','#ff4d6d','#8fd3ff','#ffe9b8'].map(glow);
function drawTree(t,m){const r=cat.getBoundingClientRect();if(!r.height||r.bottom<-H*.2)return;const x=r.left+r.width*.47,b=r.bottom,h=r.height*1.62,w=h*.75,e=m<1?1+2.2*(m-1)**3+1.2*(m-1)**2:1;
  let l=g.createLinearGradient(0,b-r.height*.2,0,H);l.addColorStop(0,'#8fa6e6');l.addColorStop(.35,'#4a62ad');l.addColorStop(1,'#1f2f6b');g.globalAlpha=clamp(m*2);g.fillStyle=l;g.beginPath();g.ellipse(W*.5,b-r.height*.16+W*.9+Math.min(0,H-b),W*1.5,W*.9,0,0,TAU);g.fill();if(b<H)g.fillRect(0,b+W*.3,W,H);
  g.save();g.translate(x,b-r.height*.02);g.scale(e,e);g.globalAlpha=1;
  l=g.createRadialGradient(0,-h*.45,0,0,-h*.45,h*.62);l.addColorStop(0,'#ffd98a4d');l.addColorStop(1,'#ffd98a00');g.fillStyle=l;g.fillRect(-h,-h*1.2,2*h,h*1.4);
  if(ok(img.tree))g.drawImage(img.tree,-w/2,-h*.925,w,h);
  g.globalCompositeOperation='lighter';LIGHTS.forEach(([a,c],i)=>dot(g,TW[i%4],(a-.5)*w,(c-.925)*h,h*.05,.35+.65*Math.max(0,Math.sin(t*2.2+i*1.7))));
  dot(g,TW[0],0,-h*.765,h*(.40+.05*Math.sin(t*2)),.3);g.globalCompositeOperation='source-over';g.restore()}
function drawSnow(c,arr,t,dt,a){for(const p of arr){p.y+=p.v*dt;if(p.y>H+30){p.y=-30;p.x=rnd(W)}dot(c,flake,p.x+Math.sin(t*.8+p.p)*18,p.y,p.s,a)}}

/* ---------- hearts, gold stars and snowflakes out of the box ---------- */
const star=art(64,64,x=>{x.fillStyle='#ffce54';x.strokeStyle='#fff1c2';x.lineWidth=3;x.lineJoin='round';x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?12:28;x.lineTo(32+Math.cos(a)*r,33+Math.sin(a)*r)}x.closePath();x.fill();x.stroke()});
const ice=art(64,64,x=>{x.strokeStyle='#eaf3ff';x.lineWidth=4;x.lineCap='round';x.translate(32,32);for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-28);x.moveTo(-8,-24);x.lineTo(0,-16);x.lineTo(8,-24);x.stroke()}});
let fly=[];
function release(x,y,n,love){for(let i=0;i<n;i++){const a=-Math.PI/2+rnd(-1.25,1.25),h=love?heart:[heart,star,ice][i%3];fly.push({h,x,y,vx:Math.cos(a)*rnd(90,330),vy:Math.sin(a)*rnd(170,430),s:rnd(20,40),l:0,m:rnd(1.8,2.8),p:rnd(TAU)})}}
function drawFly(t,dt){f.globalAlpha=1;for(let i=fly.length;i--;){const b=fly[i];b.l+=dt;if(b.l>b.m){fly.splice(i,1);continue}const d=Math.exp(-.7*dt);b.vx=b.vx*d+Math.sin(t*3+b.p)*150*dt;b.vy=b.vy*d-60*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const s=b.s*outC(clamp(b.l/.35)),a=1-clamp((b.l-b.m+.5)/.5);
    f.save();f.translate(b.x,b.y);f.rotate(b.h===heart?Math.sin(t*3+b.p)*.3:t*1.5+b.p);dot(f,b.h,0,0,s,a);f.restore()}}

/* ---------- show ---------- */
function plan(){const X=k=>W*k,Y=k=>H*k;todo=[
  [1.55,()=>sparks=digits('2026',ICE,GL[3])],[3.95,()=>{boom()}],
  [4.2,()=>rocket(X(.25),Y(.24),'ball',1)],[4.45,()=>rocket(X(.76),Y(.3),'ball',0)],
  [4.7,()=>sparks.push(...digits('2027',GL[0],GL[5]))],
  [5.5,()=>rocket(X(.5),Y(.15),'heart',1)],[5.9,()=>rocket(X(.2),Y(.68),'ring',3)],[6.1,()=>rocket(X(.8),Y(.66),'paw',2)],[6.6,()=>rocket(X(.28),Y(.16),'paw',0)],[6.8,()=>rocket(X(.74),Y(.15),'ball',4)],
  [7.7,()=>{boom();reveal()}],[8.3,()=>rocket(X(.2),Y(.16),'heart',1)],[8.9,()=>rocket(X(.82),Y(.18),'paw',0)]]}
let cardT=0,nextFire=0;
function reveal(){B.classList.add('gone','intro');B.classList.remove('fly','closed');scrollTo(0,0);shown='';mode='card';cardT=now;nextFire=now+4;$('#card').inert=false;setTimeout(()=>B.classList.remove('intro'),2600)}

/* ---------- cat ---------- */
const cat=$('#cat'),cc=$('canvas',cat),cg=cc.getContext('2d');let shown='',blink=2,happy=0;
function drawCat(t){const N=2*NF-2;let i=calm?0:Math.floor(t*14)%N;if(i>=NF)i=N-i;if(t>blink+.16)blink=t+rnd(1.8,4.6);
  let k=((t<happy||t>blink)?'c':'o')+i;if(!ok(img[k]))k=k[0]+'0';if(k===shown||!ok(img[k]))return;cg.clearRect(0,0,CW,CH_);cg.drawImage(img[k],0,0,CW,CH_);shown=k}

/* ---------- loop ---------- */
let prev=0,now=0,ready=false;size();addEventListener('resize',()=>{if(bg.clientWidth!==W||Math.abs(bg.clientHeight-H)>120)size()});
function frame(ms){requestAnimationFrame(frame);now=ms/1000;const dt=Math.min(.05,now-prev);prev=now;
  for(const c of[g,f]){c.setTransform(D,0,0,D,0,0);c.globalAlpha=1}f.clearRect(0,0,W,H);
  if(mode==='globe'||mode==='wait'){g.drawImage(room,0,0,W,H);drawGlobe(g,now,dt);return}
  if(mode==='show'){const t=now-T0;
    while(todo.length&&todo[0][0]<=t)todo.shift()[1]();if(mode!=='show')return;
    const z=clamp(t/1.35);
    if(z<1){const s=1+15*z**3.2;g.save();g.translate(G.x,G.y-G.r*.35);g.scale(s,s);g.translate(-G.x,-(G.y-G.r*.35));g.drawImage(room,0,0,W,H);drawGlobe(g,now,dt);g.restore();const a=ease(.62,1,z);if(a){g.save();g.globalAlpha=a;g.fillStyle='#0b1a42';g.fillRect(0,0,W,H);g.restore()}
      g.globalAlpha=1}else drawSky(now);
    if(t<2.6){for(let i=0;i<46;i++){const q=((Math.sin(i*91.7)*.5+.5+t*1.15)%1),a=i*2.4,d=q**2.4*Math.max(W,H)*.9;dot(f,flake,W/2+Math.cos(a)*d,H*.45+Math.sin(a)*d,3+q**3*70,clamp(t*2)*(1-ease(1.7,2.6,t))*(.9-q*.5))}}
    if(z>=1)drawSnow(g,snow,now,dt,.7);drawFire(dt);drawSparks(now,dt)}
  else{if(scrollY<H*1.05||fly.length){drawSky(now);
      if(!calm&&!letter.open&&scrollY<H*.5&&now>nextFire){nextFire=now+rnd(2.6,4.5);rocket(pick([rnd(.1,.3),rnd(.7,.9)])*W,rnd(.12,.3)*H)}
      drawFire(dt);drawSparks(now,dt);drawTree(now,calm?1:clamp((now-cardT-.15)/.9));drawSnow(g,snow,now,dt,.8);drawCat(now);drawSnow(f,near,now,dt,.35)}
    drawFly(now,dt)}
  if(flash>.01){g.globalAlpha=flash*.5;g.fillStyle='#fff3da';g.fillRect(0,0,W,H);flash*=Math.exp(-6*dt)}
}
requestAnimationFrame(frame);
first.then(()=>{ready=true;$('.hint').textContent=SAY[0]});

/* ---------- sound: music box plays «В лесу родилась ёлочка» ---------- */
let ac,master,mute=false,timer=0,step=0,nextT=0;const hz=n=>440*2**((n-69)/12);
const TUNE=[67,76,76,74,76,72,67,67, 67,76,76,77,74,79,0,0, 67,69,69,77,77,76,74,72, 67,76,76,74,74,72,0,0],CH=[[48,55,64],[48,55,64],[48,55,64],[43,55,62],[53,57,65],[48,55,64],[43,55,65],[48,55,64]];
function note(fr,t,v,d){for(const[m,a]of[[1,1],[2,.32],[4.02,.1]]){const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=fr*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*a,t+.006);e.gain.exponentialRampToValueAtTime(.0001,t+d/m**.4);o.connect(e).connect(master);o.start(t);o.stop(t+d)}}
function tick(){while(nextT<ac.currentTime+.4){const b=step%32,s=(b+31)%32,c=CH[s>>2];if(TUNE[b])note(hz(TUNE[b]+12),nextT,.13,1.9);note(hz(c[[0,1,2,1][s%4]]+12),nextT,s%4?.04:.08,1.6);step++;nextT+=.36}}
function music(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);master.gain.value=.55}ac.resume();if(!timer){nextT=ac.currentTime+.6;timer=setInterval(tick,120)}$('#snd').hidden=false}catch(e){}}
function noise(d,fn,v,lp){if(!ac||mute)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l+=lp*(rnd(-1,1)-l);q[i]=l*fn(i/ac.sampleRate,i/n)}const s=ac.createBufferSource(),e=ac.createGain();s.buffer=b;e.gain.value=v;s.connect(e).connect(master);s.start()}
const pop=v=>noise(.9,t=>Math.exp(-t*7),v*1.3,.12);
function jingle(){if(ac&&!mute)for(let i=0;i<7;i++)note(rnd(2600,4200),ac.currentTime+i*.045,.03,.35)}
function purr(){noise(1.8,(t,u)=>(.25+.75*Math.max(0,Math.sin(TAU*24*t))**2)*Math.sin(Math.PI*u),1.6,.09)}
$('#snd').onclick=e=>{mute=!mute;e.currentTarget.classList.toggle('mute',mute);e.currentTarget.setAttribute('aria-label',mute?'Включить музыку':'Выключить музыку');master.gain.setTargetAtTime(mute?0:.55,ac.currentTime,.05)};
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){clearInterval(timer);timer=0;ac.suspend()}else{ac.resume();nextT=ac.currentTime+.3;timer=setInterval(tick,120)}});

/* ---------- touch: taps, swipes, and real shaking where the phone allows it ---------- */
const globe=$('#globe');let drag=null;
globe.onclick=()=>shake();
globe.onpointerdown=e=>{drag={x:e.clientX,d:0}};
globe.onpointermove=e=>{if(!drag)return;const v=e.clientX-drag.x;if(Math.abs(v)>45){const d=Math.sign(v);if(d!==drag.d){drag.d=d;shake()}drag.x=e.clientX}};
globe.onpointerup=globe.onpointercancel=()=>drag=null;
if(window.DeviceMotionEvent&&!DeviceMotionEvent.requestPermission)addEventListener('devicemotion',e=>{const a=e.acceleration;if(a&&Math.hypot(a.x||0,a.y||0,a.z||0)>13)shake()});

/* ---------- letter: its text is locked, the key is the part of the link after # ---------- */
const letter=$('#letter'),text=$('.text');
const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
(async()=>{let k=location.hash.slice(1);try{if(k)localStorage.ngKey=k;else k=localStorage.ngKey||''}catch(e){}
  try{const d=new Uint8Array(await(await fetch('letter.bin')).arrayBuffer()),key=await crypto.subtle.importKey('raw',un(k.slice(0,22)),'AES-GCM',false,['decrypt']);text.innerHTML=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},key,d.slice(12)))}
  catch(e){text.innerHTML='<p class="ln">Письмо не открылось. Открой ссылку ещё раз целиком, вместе с буквами после значка #.</p>'}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&letter.open)e.target.classList.add('on')}),{root:$('.paper'),rootMargin:'0px 0px -4% 0px'});$$('.ln').forEach(l=>io.observe(l))})();
const paper=$('.paper');paper.addEventListener('scroll',()=>$('.more').classList.toggle('off',paper.scrollTop>30||paper.scrollHeight-paper.clientHeight<40),{passive:true});
let openT=0;
function openLetter(){if(letter.open||mode!=='card')return;letter.classList.remove('bye');letter.showModal();$('.more').classList.toggle('off',paper.scrollHeight-paper.clientHeight<40);$('.paper').scrollTop=0;$('.paper').focus({preventScroll:true});document.documentElement.style.overflow='hidden'}
function closeLetter(){if(!letter.open||letter.classList.contains('bye'))return;letter.classList.add('bye');setTimeout(()=>letter.close(),calm?0:290)}
letter.addEventListener('close',()=>{letter.classList.remove('bye');$$('.ln').forEach(l=>l.classList.remove('on'));document.documentElement.style.overflow='';$('.gift').textContent='Письмо ещё раз';$('.down').hidden=false});
letter.addEventListener('cancel',e=>{e.preventDefault();closeLetter()});
letter.onclick=e=>{if(e.target.closest('.more')){paper.scrollBy({top:paper.clientHeight*.8,behavior:calm?'auto':'smooth'});return}if(!e.target.closest('.paper')||e.target.closest('.shut'))closeLetter()};
const fresh=()=>{$('.gift').textContent='Открой подарок';$('.gift').classList.add('wait');$('.down').hidden=true;B.classList.remove('opened')};fresh();
cat.onclick=()=>{happy=now+2.2;cat.classList.add('purr');clearTimeout(cat.t);cat.t=setTimeout(()=>cat.classList.remove('purr'),1500);purr();navigator.vibrate?.([30,30,30,30,30]);const r=cat.getBoundingClientRect();if(!calm)release(r.left+r.width*.43,r.top+r.height*.74,20);$('.gift').classList.remove('wait');B.classList.add('opened');clearTimeout(openT);openT=setTimeout(openLetter,calm?0:1300)};
$('.gift').onclick=()=>{if(!$('.down').hidden)openLetter();else cat.click()};
$('.down').onclick=()=>$('.turkey').scrollIntoView({behavior:calm?'auto':'smooth'});
$('.hero').addEventListener('click',e=>{if(!e.target.closest('button'))rocket(e.clientX,e.clientY)});

/* ---------- Turkey ---------- */
[[0,36,205,104],[1,5,190,88],[2,73,180,86],[2,30,168,34],[1,65,300,36],[0,88,96,28]].forEach(([k,x,y,s],i)=>{const m=document.createElement('img');m.alt='';m.src=`img/balloon${k}.webp`;m.style.cssText=`width:${s}px;left:${x}%;top:${y}px;animation-duration:${6+i*1.3}s;animation-delay:-${i*2}s;opacity:${s<50?.85:1}`;$('.air').append(m)});
$('.ticket').onclick=e=>{const b=e.currentTarget;if(b.classList.contains('on'))return;b.classList.add('on');b.setAttribute('aria-pressed',true);$('.act').textContent='Место рядом со мной';navigator.vibrate?.(40);pop(.8);const r=b.getBoundingClientRect();if(!calm)setTimeout(()=>release(r.left+r.width*.75,r.top+r.height*.7,16,true),300)};
$('#again').onclick=()=>{clearTimeout(openT);fresh();$('.ticket').classList.remove('on');$('.ticket').setAttribute('aria-pressed',false);$('.act').textContent='Нажми, чтобы поставить печать';sparks=[];rockets=[];bits=[];fly=[];shakes=0;kick=0;scrollTo(0,0);B.className='closed';$('#card').inert=true;$('.hint').textContent=SAY[0];mode='globe'};
