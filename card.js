'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=document.body, cv=$('#sky'), g=cv.getContext('2d'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const KINDS=['rose_red','peony_pink','daisy','sunflower','hydrangea','rose_pink','anemone_white','dahlia_gold','cosmos','rose_peach','lily','anemone_violet','dahlia_coral','peony_white'];
const SIZE={daisy:.86,sunflower:1.08,hydrangea:1.12,anemone_white:.9,anemone_violet:.9,cosmos:.9,lily:1.12,peony_pink:1.1};
const TAU=Math.PI*2, GA=Math.PI*(3-Math.sqrt(5)), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const outC=t=>1-(1-t)**3, inOut=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2, back=t=>1+2.2*(t-1)**3+1.2*(t-1)**2;

/* ---------- images ---------- */
const img={};
const load=(k,src)=>new Promise(r=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(r);i.onerror=r;i.src=src;img[k]=i});
const flowersReady=Promise.all([...KINDS,'sprig'].flatMap(k=>[load(k,`img/${k}.webp`),load(k+'-b',`img/${k}-b.webp`)]));
const NF=24, two=n=>String(n).padStart(2,'0');
const firstCat=Promise.all([flowersReady,document.fonts?Promise.race([document.fonts.load('40px Pacifico','К'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):0]).then(()=>load('o0','img/cat/o00.webp'));
const catReady=firstCat.then(()=>Promise.all(Array.from({length:NF},(_,i)=>[load('o'+i,`img/cat/o${two(i)}.webp`),load('c'+i,`img/cat/c${two(i)}.webp`)]).flat()));
const ok=i=>i&&i.complete&&i.naturalWidth;

/* ---------- canvas ---------- */
let W,H,D;
function size(){D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D}
size();addEventListener('resize',()=>{if(cv.clientWidth!==W||Math.abs(cv.clientHeight-H)>120)size()});
function spr(k,x,y,s,r,a=1,blur=false){
  const i=img[blur?k+'-b':k]; if(!ok(i)||a<=0)return; if(blur)s*=128/96;
  const c=Math.cos(r)*D,n=Math.sin(r)*D;g.globalAlpha=a;g.setTransform(c,n,-n,c,x*D,y*D);g.drawImage(i,-s/2,-s/2,s,s)}

/* ---------- the bloom ---------- */
let field=[],T0=0,mode='idle',R=0;
const T={burst:.55,spread:2.5,hold:3.9,fly:3.6};
function plant(){
  const d=clamp(Math.min(W,H)*.30,96,190),c=d*.335;R=Math.hypot(W,H)/2+d*.55;field=[];const n=Math.ceil((R/c)**2);
  for(let i=0;i<n;i++){
    const r=c*Math.sqrt(i+.4),a=i*GA+rnd(-.1,.1),q=r/R;const x=Math.cos(a)*r,y=Math.sin(a)*r,near={};for(const o of field){const e=Math.hypot(o.x-x,o.y-y);near[o.k]=Math.min(near[o.k]??1e4,e)}
    let k=KINDS.map(k=>[Math.min(near[k]??1e4,d*2)*rnd(.8,1),k]).sort((a,b)=>b[0]-a[0])[0][1];
    if(Math.random()<.06)k='sprig';
    field.push({k,x,y,s:d*(SIZE[k]||1)*rnd(.88,1.14),r:rnd(TAU),spin:rnd(-2.6,2.6),t:T.burst+(T.spread-T.burst)*q**.9+rnd(.12),z:rnd(1,2.3),p:rnd(TAU),o:q+rnd(.35)});
  }
  field.sort((a,b)=>b.o-a.o);
}
function drawField(t){
  const f=clamp((t-T.hold)/T.fly),cam=(f<.5?2*f*f:1-2*(1-f)**2)*2.35,cx=W/2,cy=H/2+(1-clamp(t/2))*H*-.0;
  if(f>0)field.sort((a,b)=>b.z-a.z);
  for(const o of field){
    const u=clamp((t-o.t)/1.05);if(u<=0)continue;
    const e=outC(u),w=Math.sin(t*1.5+o.p);
    const dz=o.z-cam;if(dz<.1)continue;
    const p=o.z/dz,push=1+f*.7;
    let s=o.s*Math.max(0,back(clamp(u*1.15)))*p*(1+.02*w);
    const x=cx+o.x*e*p*push+w*1.6,y=cy+(o.y*e*p*push)-Math.sin(Math.PI*u)*24;
    if(x<-s||x>W+s||y<-s||y>H+s)continue;
    const a=clamp((dz-.1)/.45)*(1-clamp((f-.82)/.18));
    const b=clamp((p-1.7)/.9);           // depth of field: cross-fade into the soft copy
    const r=o.r+o.spin*(1-e)+w*.045+f*o.spin*.25;
    if(b<1)spr(o.k,x,y,s,r,a*(b>0?1-b*b:1)); if(b>0)spr(o.k,x,y,s,r,a*b,true);
  }
}

/* ---------- small life: petals, blooms under the finger, hearts ---------- */
const petals=[],bits=[],PC=['#ff9db4','#ffc4d0','#e8405c','#ffd9b5','#fff'];
const petalArt=PC.map(c=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),l=x.createLinearGradient(32,4,32,60);l.addColorStop(0,c);l.addColorStop(1,'#ffffffcc');x.fillStyle=l;x.beginPath();x.moveTo(32,60);x.bezierCurveTo(4,42,8,8,28,8);x.quadraticCurveTo(32,14,36,8);x.bezierCurveTo(56,8,60,42,32,60);x.fill();return k});
const heart=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.fillStyle='#e0334f';x.beginPath();x.moveTo(32,56);x.bezierCurveTo(-8,28,10,2,32,20);x.bezierCurveTo(54,2,72,28,32,56);x.fill();return k})();
const petal=y=>({x:rnd(W),y:y??-30,s:rnd(13,25),v:rnd(24,48),p:rnd(TAU),w:rnd(.7,1.5),c:Math.random()*PC.length|0,r:rnd(TAU)});
function drawPetals(t,dt){
  for(const p of petals){p.y+=p.v*dt;const x=p.x+Math.sin(t*p.w+p.p)*28;if(p.y>H+30)Object.assign(p,petal());
    const fl=Math.cos(t*p.w*1.9+p.p),r=p.r+Math.sin(t*p.w+p.p)*.9,c=Math.cos(r)*D,n=Math.sin(r)*D,q=.28+.72*Math.abs(fl);
    g.globalAlpha=.9;g.setTransform(c,n,-n*q,c*q,x*D,p.y*D);g.drawImage(petalArt[p.c],-p.s/2,-p.s/2,p.s,p.s)}
}
function burst(x,y,n=9,pw=1,hearts=false){
  if(bits.length>90)bits.splice(0,n);
  for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.5),v=rnd(120,330)*pw;bits.push({k:hearts&&i%2?'heart':KINDS[Math.random()*KINDS.length|0],x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-150*pw,s:rnd(30,58),r:rnd(TAU),w:rnd(-4,4),l:0,m:rnd(1.2,1.9)})}
}
function drawBits(dt){
  for(let i=bits.length;i--;){const b=bits[i];b.l+=dt;if(b.l>b.m){bits.splice(i,1);continue}
    b.vy+=420*dt;const d=Math.exp(-1.3*dt);b.vx*=d;b.vy*=d;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt;
    const s=b.s*back(clamp(b.l/.3)),a=1-clamp((b.l-b.m+.4)/.4);
    if(b.k==='heart'){g.globalAlpha=a;g.setTransform(D,0,0,D,b.x*D,b.y*D);g.drawImage(heart,-s*.35,-s*.35,s*.7,s*.7)}else spr(b.k,b.x,b.y,s,b.r,a)}
}

/* ---------- cat ---------- */
const cat=$('#cat'),cc=$('canvas',cat),cg=cc.getContext('2d');let shown='',blink=2,happy=0;
function drawCat(t){
  const N=2*NF-2;let i=calm?0:Math.floor(t*14)%N;if(i>=NF)i=N-i;
  if(t>blink+.16)blink=t+rnd(1.8,4.6);
  let k=((t<happy||t>blink)?'c':'o')+i;if(!ok(img[k]))k='o0';if(k===shown||!ok(img[k]))return;
  cg.clearRect(0,0,640,800);cg.drawImage(img[k],0,0,640,800);shown=k;
}

/* ---------- loop ---------- */
let prev=0,now=0;
function frame(ms){
  requestAnimationFrame(frame);now=ms/1000;const dt=Math.min(.05,now-prev);prev=now;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,cv.width,cv.height);
  if(mode==='idle')return;
  if(mode==='bloom'){
    const t=now-T0,f=clamp((t-T.hold)/T.fly);
    if(t>T.hold-.3&&!B.classList.contains('gone'))reveal();
    if(B.classList.contains('gone')){const h=$('.hero'),q=outC(clamp((f-.12)/.88));h.style.transform=`scale(${.55+.45*q})`;h.style.opacity=clamp((f-.1)/.3)}
    if(f>.72)$('.garland').classList.add('on');
    drawField(t);
    if(f>=1){mode='card';field=[];B.classList.remove('fly');$('#card').inert=false;$('.hero').style.cssText='';$('.garland').classList.add('on');if(!calm)for(let i=0;i<24;i++)petals.push(petal(rnd(-H,0)))}
  }
  if(B.classList.contains('gone'))drawCat(now);
  drawPetals(now,dt);drawBits(dt);
}
requestAnimationFrame(frame);
function reveal(){B.classList.add('gone');shown='';scrollTo(0,0)}

/* ---------- sound: a little music box, made on the spot ---------- */
let ac,master,mute=false,timer=0,step=0,nextT=0;
const hz=n=>440*2**((n-69)/12);
const CH=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,67]],TUNE=[79,0,76,0,74,76,0,72, 76,0,72,0,71,72,0,69, 72,0,69,0,67,69,0,65, 74,0,71,0,74,0,79,0];
function note(f,t,v,d){for(const[m,a]of[[1,1],[2,.32],[4.02,.1]]){const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*a,t+.006);e.gain.exponentialRampToValueAtTime(.0001,t+d/m**.4);o.connect(e).connect(master);o.start(t);o.stop(t+d)}}
function tick(){while(nextT<ac.currentTime+.35){const b=step%32,c=CH[b>>3];if(TUNE[b])note(hz(TUNE[b]),nextT,.13,1.9);if(b%2===0)note(hz(c[(b>>1)%4]),nextT,.05,1.5);if(b%8===0)note(hz(c[0]-12),nextT,.09,2.6);step++;nextT+=.27}}
function music(){try{
  if(!ac){ac=new(window.AudioContext||webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);master.gain.value=.55}
  ac.resume();for(let i=0;i<14;i++)note(hz([60,62,64,67,69][i%5]+12*(1+(i/5|0))),ac.currentTime+.45+i*.075,.07,1.4);
  if(!timer){nextT=ac.currentTime+2;timer=setInterval(tick,120)}$('#snd').hidden=false}catch(e){}}
function purr(){if(!ac||mute)return;const n=ac.sampleRate*1.8|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;
  for(let i=0;i<n;i++){const t=i/ac.sampleRate;l+=.09*(rnd(-1,1)-l);d[i]=l*(.25+.75*Math.max(0,Math.sin(TAU*24*t))**2)*Math.sin(Math.PI*i/n)*(1+.3*Math.sin(TAU*.9*t))}
  const s=ac.createBufferSource(),e=ac.createGain();s.buffer=b;e.gain.value=1.6;s.connect(e).connect(master);s.start()}
$('#snd').onclick=e=>{mute=!mute;e.currentTarget.classList.toggle('mute',mute);e.currentTarget.setAttribute('aria-label',mute?'Включить музыку':'Выключить музыку');master.gain.setTargetAtTime(mute?0:.55,ac.currentTime,.05)};
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){clearInterval(timer);timer=0;ac.suspend()}else{ac.resume();nextT=ac.currentTime+.3;timer=setInterval(tick,120)}});

/* ---------- story ---------- */
let busy=false;
$('#env').onclick=async()=>{
  if(busy)return;busy=true;music();navigator.vibrate?.(20);$('.hint').textContent='Секунду…';
  await firstCat;size();
  if(calm){reveal();$('.garland').classList.add('on');mode='card';$('#card').inert=false;B.classList.remove('closed');return}
  B.classList.add('opening','fly');B.classList.remove('closed');plant();T0=now;mode='bloom';
};
cat.onclick=()=>{happy=now+2.2;cat.classList.add('purr');clearTimeout(cat.t);cat.t=setTimeout(()=>cat.classList.remove('purr'),1800);purr();navigator.vibrate?.([30,30,30,30,30,30,30,30,30]);
  const r=cat.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.3,12,1.15,true);$('.pet').textContent='Мур-мур-мур';$('.pet').classList.remove('wait');B.classList.add('petted');clearTimeout(openT);openT=setTimeout(openLetter,calm?0:1300)};

/* ---------- letter: opens after a stroke, closes with the cross, Esc or a tap outside ---------- */
const letter=$('#letter'),fresh=()=>{$('.pet').textContent='Погладь меня';$('.pet').classList.add('wait');$('.down').hidden=true;B.classList.remove('petted')};fresh();
$('.pet').onclick=()=>{if(B.classList.contains('petted')&&!$('.down').hidden)openLetter();else cat.click()};
$('.down').onclick=()=>$('.recipe').scrollIntoView({behavior:calm?'auto':'smooth'});
let openT=0,lineT=[];
function openLetter(){if(letter.open||mode!=='card')return;
  letter.classList.remove('bye');letter.showModal();letter.scrollTop=0;document.documentElement.style.overflow='hidden';
  $$('.ln').forEach((l,i)=>lineT.push(setTimeout(()=>l.classList.add('on'),calm?0:600+i*900)))}
function closeLetter(){if(!letter.open||letter.classList.contains('bye'))return;
  letter.classList.add('bye');setTimeout(()=>letter.close(),calm?0:290)}
letter.addEventListener('close',()=>{letter.classList.remove('bye');lineT.forEach(clearTimeout);lineT=[];$$('.ln').forEach(l=>l.classList.remove('on'));document.documentElement.style.overflow='';$('.pet').textContent='Письмо ещё раз';$('.down').hidden=false});
letter.addEventListener('cancel',e=>{e.preventDefault();closeLetter()});
letter.onclick=e=>{if(!e.target.closest('.paper')||e.target.closest('.x,.shut'))closeLetter()};
$('#card').addEventListener('click',e=>{if(!e.target.closest('button'))burst(e.clientX,e.clientY,6,.75)});
const pick=['daisy','sunflower','rose_pink','peony_pink'];
$$('.recipe li button').forEach((b,i)=>{b.setAttribute('aria-pressed','false');$('i',b).innerHTML=`<img alt="" src="img/${pick[i]}.webp">`;
  b.onclick=()=>{const on=b.classList.toggle('on');b.setAttribute('aria-pressed',on);const all=$$('.recipe .on').length===4,d=$('.done');d.classList.toggle('all',all);d.textContent=all?'Кошка идёт на поправку!':'';
    const r=$('i',b).getBoundingClientRect();if(on)burst(r.left+25,r.top+25,7,.7);if(all)for(let k=0;k<5;k++)setTimeout(()=>burst(rnd(W*.15,W*.85),rnd(H*.25,H*.7),10,1.2,true),k*170)}});
const bed=$('.bed');for(let i=0;i<34;i++){const m=document.createElement('img'),row=i%3,s=100+rnd(46);m.alt='';m.src=`img/${KINDS[(i*5)%14]}.webp`;m.style.cssText=`width:${s}px;left:${(Math.floor(i/3)+row*.33)*9.6-14}%;top:${96+row*58+rnd(18)}px;animation-delay:${-rnd(5)}s;z-index:${row}`;bed.append(m)}
[['sprig',-6,8,96],['hydrangea',-9,26,104],['sunflower',9,44,92],['peony_pink',27,60,88],['daisy',45,74,66],['rose_red',57,60,86],['anemone_violet',74,40,90],['dahlia_gold',88,18,100]].forEach(([k,x,y,s],i)=>{const m=document.createElement('img');m.alt='';m.src=`img/${k}.webp`;m.style.cssText=`width:${s}px;left:${x}%;top:${y}px;transition-delay:${i*.09}s;animation-delay:-${i*.8}s`;$('.garland').append(m)});
$('#again').onclick=()=>{clearTimeout(openT);fresh();$('.garland').classList.remove('on');petals.length=bits.length=0;scrollTo(0,0);B.className='closed';$('#card').inert=true;$('.hint').textContent='Нажми на лапку';mode='idle';busy=false};
