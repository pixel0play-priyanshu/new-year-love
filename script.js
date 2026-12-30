"use strict";
const slides=[...document.querySelectorAll(".slide")],slugs=slides.map(s=>s.dataset.scene);
const params=new URLSearchParams(location.search);
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const clean=v=>{v=(v||"").trim().slice(0,32);return v||null};
const to=clean(params.get("to")),from=clean(params.get("from")||params.get("sender"));
if(to)document.querySelectorAll(".toName").forEach(e=>e.textContent=to);
if(from)document.querySelectorAll(".fromName").forEach(e=>e.textContent=from);
if(to)document.title=`Happy New Year 2027, ${to} ❤️`;
let cur=Math.max(0,slugs.indexOf(params.get("scene")));
const curEl=document.getElementById("cur"),prev=document.getElementById("prevBtn"),next=document.getElementById("nextBtn"),bar=document.getElementById("progressBar");
function show(i,push=true){cur=Math.min(slides.length-1,Math.max(0,i));
 slides.forEach((s,j)=>s.classList.toggle("active",j===cur));
 curEl.textContent=String(cur+1).padStart(2,"0");prev.disabled=cur===0;next.disabled=cur===slides.length-1;
 bar.style.width=((cur+1)/slides.length*100)+"%";
 if(slugs[cur]==="midnight")celebrate(5);
 if(push){const u=new URL(location.href);cur?u.searchParams.set("scene",slugs[cur]):u.searchParams.delete("scene");history.pushState({scene:slugs[cur]},"",u)}}
document.querySelectorAll(".next").forEach(b=>b.addEventListener("click",()=>show(cur+1)));
prev.onclick=()=>show(cur-1);next.onclick=()=>show(cur+1);
document.getElementById("replayBtn").onclick=()=>show(0);
addEventListener("keydown",e=>{if(e.target.closest&&e.target.closest("textarea,input,form"))return;if(e.key==="ArrowRight")show(cur+1);if(e.key==="ArrowLeft")show(cur-1)});
let tx=0,ty=0;
addEventListener("touchstart",e=>{tx=e.changedTouches[0].clientX;ty=e.changedTouches[0].clientY},{passive:true});
addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.2&&!e.target.closest(".letter,textarea,form"))show(cur+(dx<0?1:-1))},{passive:true});
addEventListener("popstate",()=>{const s=new URLSearchParams(location.search).get("scene");show(Math.max(0,slugs.indexOf(s)),false)});

/* Countdown to local midnight 2027-01-01 */
const target=new Date(2027,0,1,0,0,0);
const pad=n=>String(n).padStart(2,"0");
function tick(){let d=target-Date.now();
 if(d<=0){["cdD","cdH","cdM","cdS"].forEach(id=>document.getElementById(id).textContent="00");
  document.getElementById("countTitle").innerHTML="It's here<em>.</em> Happy 2027 ✨";
  document.getElementById("countMsg").textContent="Another year of us has begun.";
  if(!tick.done){tick.done=true;celebrate(8)}return}
 const days=Math.floor(d/864e5),h=Math.floor(d/36e5)%24,m=Math.floor(d/6e4)%60,s=Math.floor(d/1e3)%60;
 cdD.textContent=pad(days);cdH.textContent=pad(h);cdM.textContent=pad(m);cdS.textContent=pad(s)}
tick();setInterval(tick,1000);

/* Canvas starfield + fireworks (pooled, DPR-capped) */
const cv=document.getElementById("sky"),ctx=cv.getContext("2d");
let W,H,stars=[],parts=[],rockets=[];
function resize(){const dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
 cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 stars=Array.from({length:Math.min(160,W/8)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.3,p:Math.random()*6.28}))}
resize();addEventListener("resize",resize);
const COLORS=["#ffe9b8","#e8c476","#ff9ecb","#ff6b9d","#ffb3c7","#ffffff"];
function burst(x,y){if(reduced)return;const c=COLORS[Math.random()*COLORS.length|0];
 for(let i=0;i<70;i++){const a=Math.random()*6.283,v=1.5+Math.random()*4.5;
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,decay:.008+Math.random()*.012,c,r:1+Math.random()*1.8})}}
function celebrate(n){for(let i=0;i<n;i++)setTimeout(()=>burst(W*(.15+Math.random()*.7),H*(.15+Math.random()*.45)),i*220)}
document.getElementById("burstBtn").onclick=()=>celebrate(6);
document.getElementById("wishForm").addEventListener("submit",e=>{e.preventDefault();
 const wish=document.getElementById("wishText").value.trim();
 celebrate(3);
 document.getElementById("wishNote").textContent="Wish sealed with my heart ✦ Now, something I wrote for you…";
 if(wish){fetch("https://priyanshu-fr.pages.dev/api/comments",{method:"POST",mode:"no-cors",headers:{"content-type":"text/plain"},body:JSON.stringify({page:"home",type:"hi",name:to||"Anonymous",contact:"",message:"💌 New Year LOVE wish from "+(to||"someone")+" (link from "+(from||"Priyanshu")+"): "+wish})}).catch(()=>{})}
 setTimeout(()=>show(cur+1),1600)});
addEventListener("pointerdown",e=>{if(slugs[cur]==="midnight"&&!e.target.closest("button"))burst(e.clientX,e.clientY)});
let t0=0;
function frame(t){requestAnimationFrame(frame);if(document.hidden)return;
 ctx.clearRect(0,0,W,H);
 for(const s of stars){ctx.globalAlpha=reduced?.8:.45+.4*Math.sin(t/900+s.p);ctx.fillStyle="#fff";
  ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.283);ctx.fill()}
 ctx.globalAlpha=1;
 if(!reduced&&slugs[cur]==="midnight"&&t-t0>1400){t0=t;burst(W*(.1+Math.random()*.8),H*(.12+Math.random()*.4))}
 parts=parts.filter(p=>p.life>0);
 for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.985;p.life-=p.decay;
  ctx.globalAlpha=Math.max(p.life,0);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
 ctx.globalAlpha=1}
requestAnimationFrame(frame);

/* Music: try autoplay, else start on first interaction; manual pause wins */
const music=document.getElementById("bgMusic");music.volume=.4;
const mBtn=document.getElementById("musicToggle"),mLabel=document.getElementById("musicLabel");
let userPaused=false;
const startEvents=["pointerdown","touchstart","click","keydown"];
function stopAutoStart(){startEvents.forEach(t=>removeEventListener(t,autoStart,true))}
async function autoStart(e){
 if(userPaused||!music.paused){stopAutoStart();return}
 if(e&&e.target&&e.target.closest&&e.target.closest("#musicToggle"))return;
 try{await music.play();stopAutoStart()}catch{/* stay armed for next interaction */}}
startEvents.forEach(t=>addEventListener(t,autoStart,true));
music.play().then(stopAutoStart).catch(()=>{/* autoplay blocked: first interaction will start it */});
mBtn.onclick=async()=>{if(!music.paused){userPaused=true;stopAutoStart();music.pause();return}
 userPaused=false;
 try{await music.play();stopAutoStart()}catch{mLabel.textContent="Tap for music"}};
music.addEventListener("play",()=>{mLabel.textContent="Music on";mBtn.setAttribute("aria-label","Pause music")});
music.addEventListener("pause",()=>{mLabel.textContent="Play music";mBtn.setAttribute("aria-label","Play music")});
music.addEventListener("error",()=>{mLabel.textContent="Song unavailable";mBtn.disabled=true},true);

/* Share with personalisation preserved */
document.getElementById("shareBtn").onclick=async()=>{
 const data={title:document.title,text:"I made this for you ❤️ Happy New Year 2027, my love.",url:location.href};
 try{if(navigator.share)await navigator.share(data);
  else{await navigator.clipboard.writeText(location.href);shareBtn.textContent="Link copied ✓";
   setTimeout(()=>shareBtn.textContent="Share ↗",2000)}}catch{}};
show(cur,false);requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add("ready")));

/* Calendar tilt parallax (pointer + device tilt), reduced-motion safe */
const cal=document.getElementById("calendar");
if(cal&&!reduced){
 const tilt=(x,y)=>{cal.style.transform=`rotateY(${x*14}deg) rotateX(${-y*10}deg) translateY(${y*-6}px)`};
 addEventListener("pointermove",e=>{if(slugs[cur]!=="welcome")return;
  tilt(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)},{passive:true});
 addEventListener("deviceorientation",e=>{if(slugs[cur]!=="welcome"||e.gamma==null)return;
  tilt(Math.max(-.5,Math.min(.5,e.gamma/60)),Math.max(-.5,Math.min(.5,(e.beta-45)/60)))},{passive:true});
}

/* No double-tap zoom on the stage/buttons (pinch zoom stays available) */
addEventListener("dblclick",e=>{if(!e.target.closest("textarea,input"))e.preventDefault()});
