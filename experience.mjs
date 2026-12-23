const root=document.documentElement;
const reduced=()=>root.classList.contains('motion-reduced')||(!root.classList.contains('motion-enabled')&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const scene=document.querySelector('.scene-window'),tilt=document.querySelector('.scene-tilt');
const reveal=document.querySelector('#night-reveal'), burst=document.querySelector('#pixel-transition');
const ctx=reveal.getContext('2d'), px=burst.getContext('2d');reveal.width=burst.width=960;reveal.height=burst.height=540;
const night=new Image();night.src='assets/night.webp';
let pos={x:480,y:270},follow={...pos},trail={...pos},second={...pos},inside=false,amount=0,raf=0,phase=0,demoFrame=0,demoActive=false;
const eligible=()=>!reduced()&&!scene.classList.contains('night')&&!scene.classList.contains('is-diorama')&&night.complete&&night.naturalWidth>0;
function blob(c,x,y,r,phase){if(r<1)return; const points=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2,d=r*(1+.11*Math.sin(a*3+phase)+.055*Math.cos(a*5-phase));points.push([x+Math.cos(a)*d,y+Math.sin(a)*d])} const last=points.at(-1),first=points[0];c.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);for(let i=0;i<points.length;i++){const p=points[i],n=points[(i+1)%points.length];c.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2)}c.closePath()}
function animate(){raf=0;if(!eligible()){amount=0;ctx.clearRect(0,0,960,540);return}amount+=(Number(inside)-amount)*.085;follow.x+=(pos.x-follow.x)*.145;follow.y+=(pos.y-follow.y)*.145;trail.x+=(follow.x-trail.x)*.075;trail.y+=(follow.y-trail.y)*.075;second.x+=(trail.x-second.x)*.075;second.y+=(trail.y-second.y)*.075;phase+=.028;
 ctx.clearRect(0,0,960,540);if(amount>.008){ctx.save();ctx.beginPath();blob(ctx,follow.x,follow.y,259*amount,phase);blob(ctx,trail.x,trail.y,146*amount,phase+.6);blob(ctx,second.x,second.y,59*amount,phase+1.2);const speed=Math.hypot(follow.x-trail.x,follow.y-trail.y);if(speed>35){blob(ctx,trail.x+(second.x-trail.x)*.72,trail.y+(second.y-trail.y)*.72,13*amount,phase)}ctx.clip();ctx.drawImage(night,0,0,960,540);ctx.restore();raf=requestAnimationFrame(animate)}}
function stopDemo(){cancelAnimationFrame(demoFrame);demoActive=false;}
function track(e){stopDemo();if(!eligible())return;const r=tilt.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width)*960,y=clamp((e.clientY-r.top)/r.height)*540;if(!inside){pos={x,y};follow={x,y};trail={x,y};second={x,y}}pos={x,y};inside=true;if(!raf)raf=requestAnimationFrame(animate)}
tilt.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')track(e)});tilt.addEventListener('pointerleave',()=>{if(!demoActive)inside=false});
tilt.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){track(e);setTimeout(()=>inside=false,800)}});
document.querySelectorAll('[data-time],#show-diorama').forEach(b=>b.addEventListener('click',()=>{stopDemo();inside=false;amount=0;ctx.clearRect(0,0,960,540)}));
async function showLiquidDemo(){try{await night.decode()}catch{return}if(!eligible())return;stopDemo();demoActive=true;pos={x:205,y:260};follow={...pos};trail={...pos};second={...pos};inside=true;const start=performance.now();if(!raf)raf=requestAnimationFrame(animate);function move(now){if(!demoActive||!eligible()){inside=false;stopDemo();return}const t=clamp((now-start)/5200);const smooth=t*t*(3-2*t);pos={x:205+570*smooth,y:260+85*Math.sin(t*Math.PI*1.5)};if(t<1)demoFrame=requestAnimationFrame(move);else{inside=false;stopDemo()}}demoFrame=requestAnimationFrame(move)}
let tick=0,lastTime='day';const day=new Image();day.src='assets/hero.webp';
function pixels(previous){const source=previous==='day'?day:night;if(!source.complete||!source.naturalWidth)return;cancelAnimationFrame(tick);px.clearRect(0,0,960,540);const start=performance.now();
 if(reduced()){function fade(n){const t=clamp((n-start)/950);px.clearRect(0,0,960,540);if(t<1){px.globalAlpha=1-t;px.drawImage(source,0,0,960,540);px.globalAlpha=1;tick=requestAnimationFrame(fade)}}tick=requestAnimationFrame(fade);return}
 const step=24,tiles=[];
 for(let y=0;y<540;y+=step)for(let x=0;x<960;x+=step){const delay=(x/960)*.34+Math.random()*.20;tiles.push({x,y,w:Math.min(step,960-x),h:Math.min(step,540-y),delay,dx:(Math.random()-.5)*105,dy:-40-Math.random()*100})}
 function frame(n){const t=(n-start)/1230;px.clearRect(0,0,960,540);for(const p of tiles){const q=clamp((t-p.delay)/.52);if(q>=1)continue;const size=1-q*.93;px.globalAlpha=1-q*.9;px.drawImage(source,p.x,p.y,p.w,p.h,p.x+p.dx*q,p.y+p.dy*q+50*q*q,p.w*size,p.h*size)}px.globalAlpha=1;if(t<1.1)tick=requestAnimationFrame(frame)}tick=requestAnimationFrame(frame)}
document.querySelectorAll('[data-time]').forEach(b=>b.addEventListener('click',()=>{const current=b.dataset.time;if(lastTime&&current!==lastTime)pixels(lastTime);lastTime=current}));document.querySelector('#show-diorama').addEventListener('click',()=>{lastTime=null;cancelAnimationFrame(tick);px.clearRect(0,0,960,540)});

// Four real-life scenes orbit on an imaginary curved surface.
const gallery=document.querySelector('.features'),cards=[...gallery.querySelectorAll('.feature')],count=cards.length,counter=document.querySelector('#gallery-counter');let current=0,swipeX=0,swipeY=0,lastShift=-Infinity;
function renderGallery(){if(!count)return;if(reduced()){gallery.classList.remove('gallery-active');cards.forEach(card=>{card.removeAttribute('aria-hidden');card.dataset.focused=String(cards.indexOf(card)===current);card.removeAttribute('data-neighbor');card.querySelectorAll('button,a').forEach(x=>x.removeAttribute('tabindex'))});return}
 gallery.classList.add('gallery-active');const w=gallery.clientWidth,mobile=w<560;cards.forEach((card,i)=>{card.classList.remove('reveal');const raw=(i-current+count)%count;const d=raw>count/2?raw-count:raw,abs=Math.abs(d);
  card.style.setProperty('--gallery-x',(d*w*(mobile?.43:.38))+'px');card.style.setProperty('--gallery-angle',(-d*36)+'deg');card.style.setProperty('--gallery-z',(-abs*(mobile?95:155))+'px');card.style.setProperty('--gallery-scale',abs===0?'1':'.88');card.style.setProperty('--gallery-opacity',abs===0?'1':abs===1?'.80':'0');card.style.setProperty('--gallery-index',String(5-abs));card.dataset.focused=String(abs===0);card.dataset.neighbor=String(abs===1);card.setAttribute('aria-hidden',String(abs!==0));card.querySelectorAll('button,a').forEach(x=>x.tabIndex=abs===0?0:-1)});
 counter.textContent=String(current+1).padStart(2,'0')+' / '+String(count).padStart(2,'0')}
function shift(d){const now=performance.now();if(!reduced()&&now-lastShift<750)return;lastShift=now;current=(current+d+count)%count;renderGallery();if(reduced())cards[current].querySelector('.feature-media img')?.animate([{opacity:.55},{opacity:1}],{duration:850,easing:'ease-out'})}
document.querySelectorAll('[data-gallery]').forEach(b=>b.addEventListener('click',()=>shift(Number(b.dataset.gallery))));
cards.forEach((card,i)=>card.addEventListener('click',e=>{if(!reduced()&&i!==current){e.preventDefault();e.stopImmediatePropagation();const now=performance.now();if(now-lastShift<750)return;lastShift=now;current=i;renderGallery()}},true));
gallery.addEventListener('touchstart',e=>{swipeX=e.changedTouches[0].clientX;swipeY=e.changedTouches[0].clientY},{passive:true});gallery.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-swipeX,dy=e.changedTouches[0].clientY-swipeY;if(!reduced()&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4)shift(dx<0?1:-1)},{passive:true});
document.querySelector('.gallery-nav').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}});
new ResizeObserver(renderGallery).observe(gallery);renderGallery();

// Native scrolling, never hijacked: move four frames through depth and a flying Curió.
const story=document.querySelector('.flight-story'),sticky=story.querySelector('.story-sticky'),storyPlanes=[...story.querySelectorAll('.story-plane')],bar=story.querySelector('.story-progress'),status=bar.querySelector('span'),bird=story.querySelector('.story-flight-bird'),storyKicker=story.querySelector('.kicker');const chapters=['O primeiro refúgio','Cultivar e cuidar','Imaginar e criar','Quando anoitece'];let scrollRaf=0,displayProgress=null,previousStoryTime=0;
function drawStory(now=performance.now()){scrollRaf=0; if(reduced()){story.classList.add('static-story');sticky.classList.add('static-story');storyPlanes.forEach(c=>{c.style.transform='none';c.style.opacity='1'});displayProgress=null;return}story.classList.remove('static-story');sticky.classList.remove('static-story');const r=story.getBoundingClientRect(),head=document.querySelector('.topbar').offsetHeight;const distance=Math.max(1,r.height-sticky.clientHeight);const target=clamp((head-r.top)/distance);if(displayProgress===null||r.bottom<0||r.top>innerHeight)displayProgress=target;else{const dt=Math.min(80,Math.max(1,now-previousStoryTime));const blend=1-Math.exp(-dt/240);displayProgress+=(target-displayProgress)*blend;if(Math.abs(target-displayProgress)>.001)scrollRaf=requestAnimationFrame(drawStory);else displayProgress=target}previousStoryTime=now;const p=displayProgress,progress=p*(storyPlanes.length-1),mobile=window.innerWidth<690,index=Math.round(progress);
 for(const [i,c] of storyPlanes.entries()){const d=i-progress,ad=Math.abs(d),x=d*(mobile?34:48),z=-ad*(mobile?230:345),y=d*(mobile?7:10);c.style.transform='translate3d('+x+'%,'+y+'%,'+z+'px) rotateY('+(-d*17)+'deg) rotateX('+(d*5)+'deg)';c.style.opacity=String(clamp(1-ad*.49));c.style.zIndex=String(100-Math.round(ad*20))}
 bar.style.setProperty('--story-progress',(p*85)+'%');status.textContent=String(index+1).padStart(2,'0')+' / 04';storyKicker.textContent=String(index+1).padStart(2,'0')+' / '+chapters[index];bird.style.setProperty('--bird-x',Math.sin(progress*Math.PI*.9)*(mobile?38:125)+'px');bird.style.setProperty('--bird-y',-Math.sin(progress*Math.PI*.56)*49+'px');bird.style.setProperty('--bird-scale',String(.8+Math.sin(progress*.6)*.32))}
function requestStory(){if(!scrollRaf)scrollRaf=requestAnimationFrame(drawStory)}
addEventListener('scroll',requestStory,{passive:true});addEventListener('resize',requestStory,{passive:true});drawStory();
new MutationObserver(()=>{renderGallery();requestStory();if(reduced()){stopDemo();inside=false;ctx.clearRect(0,0,960,540);px.clearRect(0,0,960,540);cancelAnimationFrame(tick)}}).observe(root,{attributes:true,attributeFilter:['class']});
document.querySelectorAll('.stage').forEach(b=>b.addEventListener('click',()=>{const a=document.querySelector('.journey-image');if(reduced()){a.querySelector('img')?.animate([{opacity:.55},{opacity:1}],{duration:900,easing:'ease-out'});return}a.classList.remove('stage-flipping');void a.offsetWidth;a.classList.add('stage-flipping')}));


// Motion belongs to the page itself: no activation button is needed.
// Pause off-screen or during direct interaction; resume after a quiet interval.
function automatic(region,steps,delays,initial=1100){
 let visible=false,next=0,timer=0,until=0,running=false;
 const modal=()=>document.querySelector('#clip-dialog')?.open;
 function clear(){clearTimeout(timer);timer=0}
 function schedule(ms){clear();if(visible&&!document.hidden)timer=setTimeout(run,ms)}
 function run(){timer=0;if(!visible||document.hidden)return;
  const wait=until-performance.now();if(wait>0||modal()||region.contains(document.activeElement)){schedule(Math.max(800,wait));return}
  running=true;try{steps[next]()}finally{running=false}const delay=delays[next];next=(next+1)%steps.length;schedule(delay)}
 const defer=e=>{if(running||!e.isTrusted)return;until=performance.now()+12000;schedule(12000)};
 for(const type of ['pointerdown','keydown','focusin'])region.addEventListener(type,defer,{passive:true});
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule(next===0?initial:1600);else clear()},{threshold:.25});io.observe(region);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else schedule(1500)});
 new MutationObserver(()=>{if(visible&&!timer)schedule(1500)}).observe(root,{attributes:true,attributeFilter:['class']});
}
const selectTime=t=>document.querySelector('[data-time='+t+']').click();
automatic(document.querySelector('.hero-art'),[
 ()=>{if(reduced()){selectTime('night');return}if(scene.classList.contains('night')||scene.classList.contains('is-diorama'))selectTime('day');showLiquidDemo()},
 ()=>selectTime(reduced()?'day':'night'),
 ()=>{if(reduced())document.querySelector('#show-diorama').click();else selectTime('day')},
 ()=>{if(reduced())selectTime('day');else document.querySelector('#show-diorama').click()}
],[9200,8500,8500,13000]);
automatic(document.querySelector('.world-section'),[()=>shift(1)],[9500],8500);
automatic(document.querySelector('.journey'),[()=>{
 const active=document.querySelector('.stage.active');
 document.querySelector('.stage[data-stage="'+(active?.dataset.stage==='0'?'1':'0')+'"]').click()
}],[10000],8500);
