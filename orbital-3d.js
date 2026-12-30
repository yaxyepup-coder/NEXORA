(()=>{'use strict';
if(window.__nexoraOrbital3D)return;window.__nexoraOrbital3D=true;
const hero=document.querySelector('.hero');if(!hero)return;
const stage=document.createElement('div');stage.className='nx-3d-stage';stage.setAttribute('aria-label','Interactive 3D emerald energy sphere');
const veil=document.createElement('div');veil.className='nx-hero-vignette';veil.setAttribute('aria-hidden','true');
hero.prepend(stage);
const deck=document.createElement('div');deck.className='nx-float-deck';deck.setAttribute('aria-hidden','true');
deck.innerHTML='<div class="nx-float-nav"><span>OVERVIEW</span><span>EXPLORE</span><span>LIVE</span></div><div class="nx-float-panel nx-float-top"><i class="nx-float-icon">✧</i><div><strong>ORBITAL CORE</strong><small><b class="nx-float-live"></b>ENERGY FIELD ACTIVE</small></div></div><div class="nx-float-panel nx-float-mid"><i class="nx-float-icon">◈</i><div><strong>WORLD NETWORK</strong><small>CONNECTED • REAL TIME</small></div></div><div class="nx-float-panel nx-float-low"><i class="nx-float-icon">⌁</i><div><strong>DEPTH SYSTEM</strong><small>3D SPATIAL INTERFACE</small></div></div>';
hero.appendChild(deck);hero.appendChild(veil);
document.querySelectorAll('.post,.widget,.creator-card,.community-card,.video-card').forEach((el,i)=>{if(i<10){el.classList.add('nx-float-card');el.style.animationDelay=(-i*.63)+'s'}});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=matchMedia('(max-width: 700px)').matches;
const low=navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4;
const quality=small||low?0.85:1.35;
const pointer={x:0,y:0,tx:0,ty:0};
const move=e=>{const r=hero.getBoundingClientRect();pointer.tx=((e.clientX-r.left)/r.width-.5)*2;pointer.ty=((e.clientY-r.top)/r.height-.5)*2;deck.style.setProperty('--nx-pointer-x',pointer.tx.toFixed(2));deck.style.setProperty('--nx-pointer-y',pointer.ty.toFixed(2))};
hero.addEventListener('pointermove',move,{passive:true});
hero.addEventListener('pointerleave',()=>{pointer.tx=0;pointer.ty=0},{passive:true});
const fallback=()=>{stage.classList.add('nx-3d-fallback');const orb=document.createElement('div');orb.className='nx-fallback-orb';stage.appendChild(orb)};
const boot=async()=>{
 try{
  const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x030b07,.055);
  const camera=new THREE.PerspectiveCamera(38,1,.1,80);camera.position.set(0,.1,8.8);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:!small,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,quality));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  renderer.setClearColor(0x000000,0);stage.appendChild(renderer.domElement);
  scene.add(new THREE.AmbientLight(0x9affd0,.72));
  const key=new THREE.PointLight(0x00ff9d,95,18);key.position.set(2.8,2.2,3);scene.add(key);
  const rim=new THREE.PointLight(0x168dff,38,15);rim.position.set(-3,-1,1);scene.add(rim);
  const core=new THREE.Group();scene.add(core);
  const shell=new THREE.Mesh(new THREE.SphereGeometry(1.42,64,48),new THREE.MeshPhysicalMaterial({color:0x9effd2,metalness:.05,roughness:.08,transmission:.94,thickness:.55,ior:1.28,transparent:true,opacity:.22,clearcoat:1,clearcoatRoughness:.05}));
  core.add(shell);
  const energy=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,5),new THREE.MeshPhysicalMaterial({color:0x00f0a0,emissive:0x00a96d,emissiveIntensity:1.25,metalness:.38,roughness:.24,wireframe:true,transparent:true,opacity:.78}));
  core.add(energy);
  const inner=new THREE.Mesh(new THREE.SphereGeometry(.67,48,32),new THREE.MeshStandardMaterial({color:0x062d20,emissive:0x00d987,emissiveIntensity:1.7,metalness:.7,roughness:.2}));
  core.add(inner);
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.85+i*.18,.012,8,180),new THREE.MeshStandardMaterial({color:i===1?0xc7ffe8:0x00e994,emissive:0x00b875,emissiveIntensity:1.5,metalness:.8,roughness:.18}));ring.rotation.set(.45+i*.55,.3+i*.7,.2);core.add(ring)}
  const geo=[new THREE.OctahedronGeometry(.23),new THREE.IcosahedronGeometry(.19,1),new THREE.TetrahedronGeometry(.25)];
  const shards=[];for(let i=0;i<(small?9:17);i++){const m=new THREE.Mesh(geo[i%3],new THREE.MeshPhysicalMaterial({color:i%2?0x9effd5:0x13b77a,metalness:.78,roughness:.17,clearcoat:1,emissive:0x003d26,emissiveIntensity:.6}));const a=i*2.399,r=2.1+(i%4)*.37;m.position.set(Math.cos(a)*r,Math.sin(a*1.7)*1.45,Math.sin(a)*1.2);m.rotation.set(a,a*.7,0);m.userData={a,r,phase:i*.8};core.add(m);shards.push(m)}
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:0x04120c,metalness:.82,roughness:.3}));floor.rotation.x=-Math.PI/2;floor.position.y=-2.55;scene.add(floor);
  const grid=new THREE.GridHelper(24,48,0x08784d,0x073b29);grid.position.y=-2.53;grid.material.transparent=true;grid.material.opacity=.27;scene.add(grid);
  const stars=new THREE.BufferGeometry(),count=small?180:420,positions=new Float32Array(count*3);for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*15;positions[i*3+1]=(Math.random()-.5)*8;positions[i*3+2]=-2-Math.random()*12}stars.setAttribute('position',new THREE.BufferAttribute(positions,3));scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0x8effc9,size:.025,transparent:true,opacity:.75})));
  const resize=()=>{const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};new ResizeObserver(resize).observe(stage);resize();
  let frame=0;const clock=new THREE.Clock();
  const render=()=>{if(document.hidden){requestAnimationFrame(render);return}const t=clock.getElapsedTime();if(!reduce){pointer.x+=(pointer.tx-pointer.x)*.035;pointer.y+=(pointer.ty-pointer.y)*.035;core.rotation.y=t*.12+pointer.x*.24;core.rotation.x=Math.sin(t*.22)*.09+pointer.y*.12;camera.position.x=pointer.x*.32;camera.position.y=.1-pointer.y*.18;camera.lookAt(0,0,0);energy.rotation.set(t*.19,t*.27,t*.12);inner.scale.setScalar(1+Math.sin(t*1.8)*.035);shards.forEach(m=>{m.rotation.x+=.003;m.rotation.y+=.005;m.position.y=Math.sin(t*.7+m.userData.phase)*.12+Math.sin(m.userData.a*1.7)*1.45});key.intensity=86+Math.sin(t*1.2)*12}renderer.render(scene,camera);frame=requestAnimationFrame(render)};
  render();window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);renderer.dispose()},{once:true});
 }catch(err){console.warn('NEXORA 3D renderer unavailable; using visual fallback.',err);fallback()}
};
if(!reduce)boot();else fallback();
})();