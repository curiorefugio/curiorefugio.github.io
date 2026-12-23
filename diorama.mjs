import * as THREE from './vendor/three.module.js';

// A small web-only diorama built with the game's actual original pixel sprites.
// It represents a miniature of the refuge, not a different in-game graphics mode.
export async function mountDiorama(host){
 const scene=new THREE.Scene(), renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;
 host.append(renderer.domElement); renderer.domElement.setAttribute('aria-label','Maquete tridimensional do Refúgio'); renderer.domElement.setAttribute('role','img');
 const lifetime=new AbortController();let stopRuntime=()=>lifetime.abort(), released=false;
 function releaseResources(){if(released)return;released=true;stopRuntime();const geometries=new Set(),materials=new Set(),textures=new Set();
  scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}});
  for(const tex of textures)tex.dispose();for(const mat of materials)mat.dispose();for(const geo of geometries)geo.dispose();
  renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
 }
 try {
 const camera=new THREE.OrthographicCamera(-9,9,6,-6,.1,100), target=new THREE.Vector3(0,.68,0);
 scene.add(new THREE.HemisphereLight(0xfff1ce,0x43503d,2.1)); const sun=new THREE.DirectionalLight(0xffe5b6,2.4); sun.position.set(-5,10,6);scene.add(sun);
 const group=new THREE.Group();scene.add(group);
 const rnd=(()=>{let s=1297;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
 const W=14,D=11,cell=.75, cells=[];
 const used=(i,j)=>!((i===0||i===W-1)&&(j<2||j>D-3))&&!((j===0||j===D-1)&&(i<2||i>W-3));
 const color=['#5c793d','#55763a','#638248','#77944c','#507139','#496735'];
 const grass=document.createElement('canvas');grass.width=grass.height=32;const g=grass.getContext('2d');
 g.fillStyle='#56733b';g.fillRect(0,0,32,32);
 for(let k=0;k<360;k++){g.fillStyle=color[Math.floor(rnd()*color.length)];g.fillRect(Math.floor(rnd()*32),Math.floor(rnd()*32),1+Math.floor(rnd()*3),1+Math.floor(rnd()*2))}
 const tex=new THREE.CanvasTexture(grass);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;
 const topmat=new THREE.MeshStandardMaterial({map:tex,roughness:1,color:0xb4b9a0}),soil=new THREE.MeshStandardMaterial({color:0x795b38,roughness:1}),soil2=new THREE.MeshStandardMaterial({color:0x5e462d,roughness:1});
 const upper=new THREE.BoxGeometry(cell+.006,.19,cell+.006), lower=new THREE.BoxGeometry(cell+.006,.64,cell+.006);
 const matArray=[soil,soil,topmat,soil,soil,soil];
 for(let i=0;i<W;i++)for(let j=0;j<D;j++){if(!used(i,j))continue;cells.push([(i-(W-1)/2)*cell,(j-(D-1)/2)*cell])}
 const topBlocks=new THREE.InstancedMesh(upper,matArray,cells.length), soilBlocks=new THREE.InstancedMesh(lower,soil2,cells.length), pos=new THREE.Matrix4();cells.forEach(([x,z],k)=>{pos.makeTranslation(x,.005,z);topBlocks.setMatrixAt(k,pos);pos.makeTranslation(x,-.405,z);soilBlocks.setMatrixAt(k,pos)});group.add(topBlocks,soilBlocks);
 // Pixel-painted path and pond with actual depth along its faceted outline.
 const ground=document.createElement('canvas');ground.width=420;ground.height=330;const ctx=ground.getContext('2d');ctx.imageSmoothingEnabled=false;
 const road=[[-3.1,-1.0],[-2,-.2],[-.6,.7],[.4,2.4],[2.2,3.1]];
 function pix(x,z){return [(x+W*cell/2)/(W*cell)*ground.width,(z+D*cell/2)/(D*cell)*ground.height]}
 ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();road.forEach(([x,z],i)=>{const[a,b]=pix(x,z);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.strokeStyle='#b69b62';ctx.lineWidth=30;ctx.stroke();ctx.strokeStyle='#c5ac75';ctx.lineWidth=22;ctx.stroke();
 for(let i=0;i<540;i++){let x=rnd()*420,z=rnd()*330;if(ctx.getImageData(x,z,1,1).data[3]>0){ctx.fillStyle=i%3?'#b99d6b':'#ddc18b';ctx.fillRect(Math.floor(x),Math.floor(z),2,1)}}
 const roadtex=new THREE.CanvasTexture(ground);roadtex.colorSpace=THREE.SRGBColorSpace;roadtex.magFilter=THREE.NearestFilter;roadtex.minFilter=THREE.NearestFilter;
 const path=new THREE.Mesh(new THREE.PlaneGeometry(W*cell,D*cell),new THREE.MeshBasicMaterial({map:roadtex,transparent:true,depthWrite:false,alphaTest:.15}));path.rotation.x=-Math.PI/2;path.position.y=.106;group.add(path);
 const water=document.createElement('canvas');water.width=96;water.height=72;const wc=water.getContext('2d');wc.fillStyle='#337c79';wc.fillRect(0,0,96,72);for(let k=0;k<310;k++){let x=Math.floor(rnd()*96),y=Math.floor(rnd()*72);wc.fillStyle=['#3d8d88','#307371','#4d9990','#2b6969'][k%4];wc.fillRect(x,y,2+Math.floor(rnd()*7),1+Math.floor(rnd()*2))}const watertex=new THREE.CanvasTexture(water);watertex.colorSpace=THREE.SRGBColorSpace;watertex.magFilter=THREE.NearestFilter;watertex.minFilter=THREE.NearestFilter;
 const pond=new THREE.Mesh(new THREE.CircleGeometry(1.28,18),new THREE.MeshStandardMaterial({map:watertex,roughness:.7,metalness:.08}));pond.rotation.x=-Math.PI/2;pond.scale.y=.75;pond.position.set(2.75,.12,.45);group.add(pond);
 const rim=new THREE.Mesh(new THREE.RingGeometry(1.23,1.42,18),new THREE.MeshStandardMaterial({color:0x758b66,roughness:1}));rim.rotation.x=-Math.PI/2;rim.scale.y=.75;rim.position.set(2.75,.127,.45);group.add(rim);
 const stone=new THREE.DodecahedronGeometry(.18,0), stonemat=new THREE.MeshStandardMaterial({color:0x8b9580,roughness:1});
 for(let k=0;k<9;k++){let t=k/9*Math.PI*2+.1;const mesh=new THREE.Mesh(stone,stonemat);mesh.position.set(2.75+1.33*Math.cos(t),.17,.45+1.0*Math.sin(t));mesh.scale.set(1+rnd()*.55,.6,1);mesh.rotation.y=rnd()*5;group.add(mesh)}
 const ripples=[];for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.30+.42*rnd(),.022),new THREE.MeshBasicMaterial({color:0xb9d9bc,transparent:true,opacity:.65}));m.rotation.x=-Math.PI/2;m.position.set(2.75+(rnd()-.5)*1.8,.14,.45+(rnd()-.5)*1.15);group.add(m);ripples.push([m,m.position.x,k])}
 // A physical seed bed with wooden sides and real original leaf sprites.
 const dirt=new THREE.Mesh(new THREE.BoxGeometry(2.12,.15,1.14),new THREE.MeshStandardMaterial({color:0x5b3e26,roughness:1}));dirt.position.set(-1.8,.16,2.5);group.add(dirt);
 const wood=new THREE.MeshStandardMaterial({color:0x9b7143,roughness:1});
 for(const [x,z,w,d] of [[-1.8,1.91,2.25,.12],[-1.8,3.09,2.25,.12],[-2.89,2.5,.12,1.18],[-.71,2.5,.12,1.18]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.22,d),wood);b.position.set(x,.23,z);group.add(b)}
 const stamp=document.createElement('canvas');stamp.width=stamp.height=64;const sh=stamp.getContext('2d');const grad=sh.createRadialGradient(32,32,5,32,32,32);grad.addColorStop(0,'rgba(20,31,13,.40)');grad.addColorStop(1,'rgba(20,31,13,0)');sh.fillStyle=grad;sh.fillRect(0,0,64,64);const shadowtex=new THREE.CanvasTexture(stamp);
 function shadow(x,z,w,h){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:shadowtex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.13,z);group.add(m);return m}
 const cache=new Map();
 async function cropped(name){if(cache.has(name))return cache.get(name);const im=new Image();im.src='assets/'+name;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);const a=q.getImageData(0,0,c.width,c.height).data;let l=c.width,r=0,t=c.height,b=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>80){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}const crop=document.createElement('canvas');crop.width=r-l+1;crop.height=b-t+1;crop.getContext('2d').drawImage(im,l,t,crop.width,crop.height,0,0,crop.width,crop.height);const tx=new THREE.CanvasTexture(crop);tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;const result={tx,aspect:crop.width/crop.height};cache.set(name,result);return result}
 async function spr(name,x,z,h,base=.1){const {tx,aspect}=await cropped(name), m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,alphaTest:.3,depthWrite:true,toneMapped:false}));m.center.set(.5,0);m.position.set(x,base,z);m.scale.set(h*aspect,h,1);group.add(m);return m}
 const trees=[[-4,-2.8,2.65,0],[-2.8,-3.4,2.9,1],[-.9,-3.35,2.65,0],[1.1,-3.45,2.35,2],[3.25,-2.8,2.85,0],[4.6,-1.8,2.35,1],[-4.45,-.4,2.2,1],[4.35,2.7,1.7,4]];
 const reactive=[];for(const [x,z,h,k] of trees){shadow(x,z,2.1,1.4);const o=await spr('grove-'+k+'.png',x,z,h);o.userData.kind='tree';reactive.push(o)}
 shadow(-2.55,-1.32,3.2,2.4);await spr('home-basic-sprite.png',-2.55,-1.32,1.68);
 for(const [x,z,h,k] of [[-4.2,1.1,.65,3],[-3.8,3.15,.65,3],[.6,-2.3,.58,4],[3.9,1.83,.52,3],[1.4,3.4,.55,3]])await spr('grove-'+k+'.png',x,z,h);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)await spr('plant-'+((i+j)%3)+'.png',-2.64+.41*i,2.22+.5*j,.32,.24);
 // A few low-lying tufts, meadow flowers and plants interrupt the unbroken lawn.
 const grassGeometry=new THREE.BoxGeometry(.025,.14,.025), colors=[0x7e984e,0xa2ad5c,0x3c663e,0x8da65c], grassMat=new THREE.MeshStandardMaterial({roughness:1}), grassMesh=new THREE.InstancedMesh(grassGeometry,grassMat,360), dummy=new THREE.Object3D();
 let count=0;for(let i=0;i<1100&&count<360;i++){const x=(rnd()-.5)*9.1,z=(rnd()-.5)*6.7;if(Math.abs(x+.2+z*.25)<.75&&z>-.5||Math.hypot(x-2.75,(z-.45)/.75)<1.6||x>-3&&x<-.5&&z>1.8&&z<3.2||x<-1&&z<-1.2)continue;dummy.position.set(x,.15,z);dummy.scale.set(.7+rnd()*.8,.45+rnd()*.85,.7+rnd());dummy.rotation.z=(rnd()-.5)*.5;dummy.updateMatrix();grassMesh.setMatrixAt(count,dummy.matrix);grassMesh.setColorAt(count,new THREE.Color(colors[count%4]));count++}grassMesh.count=count;group.add(grassMesh);
 for(const [x,z,h,k] of [[1.3,-1.65,.38,1],[-.5,-1.9,.5,2],[1.1,1.5,.35,1],[3.9,-.9,.4,2],[-3.45,1.2,.4,0],[-.55,3.5,.31,2],[4.1,1.7,.4,0],[-3.3,-.4,.35,1]])await spr('plant-'+k+'.png',x,z,h);
 const bird=await spr('bird.png',.3,1.25,.46),birdShadow=shadow(.3,1.25,.64,.44);
 const walkImg=new Image();walkImg.src='assets/bird-walk-sheet.png';await walkImg.decode();const walkFrames=[];for(let i=0;i<8;i++){const c=document.createElement('canvas');c.width=48;c.height=40;c.getContext('2d').drawImage(walkImg,i*96+24,38,48,40,0,0,48,40);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;walkFrames.push(tex)}
 const idleTex=bird.material.map;bird.userData.kind='bird';pond.userData.kind='pond';reactive.push(bird,pond);
 const splash=new THREE.Mesh(new THREE.RingGeometry(.14,.17,32),new THREE.MeshBasicMaterial({color:0xc9e4bd,transparent:true,opacity:0,depthWrite:false}));splash.rotation.x=-Math.PI/2;splash.position.y=.17;splash.visible=false;group.add(splash);
 const picker=new THREE.Raycaster(),cursor=new THREE.Vector2(),springs=new Map();let hopAt=-5,splashAt=-5,dragX=0,dragY=0;
 // Small gold journal marker on the wooden base.
 const plaque=document.createElement('canvas');plaque.width=256;plaque.height=64;const pc=plaque.getContext('2d');pc.fillStyle='#d9b474';pc.fillRect(0,0,256,64);pc.strokeStyle='#84683c';pc.lineWidth=4;pc.strokeRect(5,5,246,54);pc.fillStyle='#3a3221';pc.font='bold 24px Georgia';pc.textAlign='center';pc.textBaseline='middle';pc.fillText('REFÚGIO · 01',128,33);const pt=new THREE.CanvasTexture(plaque);pt.colorSpace=THREE.SRGBColorSpace;
 const plate=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.49),new THREE.MeshBasicMaterial({map:pt}));plate.position.set(.5,-.35,D*cell/2+.008);group.add(plate);
 let active=true, frame=0, inViewport=true, lastFrame=0, theta=.59, goal=.59, lastInput=-Infinity, reduced=document.documentElement.classList.contains('motion-reduced')||(!document.documentElement.classList.contains('motion-enabled')&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),aspect=w/h,halfH=8.85/Math.max(1,aspect);camera.left=-halfH*aspect;camera.right=halfH*aspect;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
 const ro=new ResizeObserver(resize);ro.observe(host);resize();const io=new IntersectionObserver(e=>{inViewport=e[0].isIntersecting});io.observe(host);stopRuntime=()=>{active=false;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();lifetime.abort()};
 const draw=(now)=>{if(!active)return;frame=requestAnimationFrame(draw);if(!inViewport||document.hidden||now-lastFrame<30)return;lastFrame=now;reduced=document.documentElement.classList.contains('motion-reduced')||(!document.documentElement.classList.contains('motion-enabled')&&matchMedia('(prefers-reduced-motion: reduce)').matches);if(!reduced&&now-lastInput>6500)goal=.59+Math.sin(now/5700)*.17;theta+=(goal-theta)*.033;camera.position.set(Math.sin(theta)*17,13,Math.cos(theta)*17);camera.lookAt(target);const t=now*.001; if(!reduced){const cycle=t%18,walking=cycle>4&&cycle<10||cycle>12&&cycle<18,phase=cycle<4?0:cycle<10?(cycle-4)/6:cycle<12?1:1-(cycle-12)/6;bird.position.set(.13-.64*phase,.1+(t-hopAt<.8?Math.max(0,Math.sin((t-hopAt)/.8*Math.PI))*.5:0),1.65-.99*phase);birdShadow.position.x=bird.position.x;birdShadow.position.z=bird.position.z;bird.material.map=walking?walkFrames[Math.floor(t*7)%8]:idleTex;bird.scale.set(.49,.46,1);bird.material.rotation=0;for(const[m,x,k] of ripples){m.position.x=x+Math.sin(t*.8+k)*.09;m.material.opacity=.33+.20*Math.sin(t+k)}for(const [o,start] of springs){const dt=t-start;o.material.rotation=Math.sin(dt*9)*Math.exp(-dt*2.5)*.095;if(dt>1.7){o.material.rotation=0;springs.delete(o)}}if(splash.visible){const dt=t-splashAt;splash.scale.setScalar(1+dt*5);splash.material.opacity=Math.max(0,.68-dt*.7);if(dt>1)splash.visible=false}}else{for(const o of springs.keys())o.material.rotation=0;springs.clear();splash.visible=false}renderer.render(scene,camera)};
 host.addEventListener('pointermove',e=>{if(reduced)return;lastInput=performance.now();const r=host.getBoundingClientRect();goal=.59+((e.clientX-r.left)/r.width-.5)*.54},{signal:lifetime.signal});host.addEventListener('pointerleave',()=>goal=.59,{signal:lifetime.signal});host.addEventListener('pointerdown',e=>{dragX=e.clientX;dragY=e.clientY},{signal:lifetime.signal});host.addEventListener('pointerup',e=>{if(reduced||Math.hypot(dragX-e.clientX,dragY-e.clientY)>22)return;const r=host.getBoundingClientRect();cursor.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);picker.setFromCamera(cursor,camera);const hit=picker.intersectObjects(reactive,false)[0];if(!hit)return;const t=performance.now()*.001,k=hit.object.userData.kind;if(k==='tree')springs.set(hit.object,t);if(k==='bird')hopAt=t;if(k==='pond'){splashAt=t;splash.position.set(hit.point.x,.17,hit.point.z);splash.visible=true;splash.scale.setScalar(1);splash.material.opacity=.68}},{signal:lifetime.signal});
 draw(0);
 return {dispose(){releaseResources()},setAngle(a){if(!released){goal=a;lastInput=performance.now()}},show(){if(active||released)return;active=true;resize();draw(performance.now())},hide(){active=false;cancelAnimationFrame(frame)}};
 } catch(error){releaseResources();throw error}
}

