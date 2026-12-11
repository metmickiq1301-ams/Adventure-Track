import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ADVENTURE TRACK — self-contained procedural 3D world.
// Three.js is loaded from a CDN; the project is hosted as static files by GitHub Pages.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ebdb7);
scene.fog = new THREE.FogExp2(0x9ebdb7, 0.0054);

const camera = new THREE.PerspectiveCamera(66, innerWidth/innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9eff0,0x46553b,1.55));
const sun = new THREE.DirectionalLight(0xffdfad,2.25);
sun.position.set(-95,125,55); sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-150; sun.shadow.camera.right=150;
sun.shadow.camera.top=150; sun.shadow.camera.bottom=-150;
scene.add(sun);

const material=(color,roughness=1,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const mats={
 ground:material(0x526f45), meadow:material(0x6c8952), hill:material(0x526e47),
 hill2:material(0x405f43), trunk:material(0x59402b), leaves:material(0x315c3a),
 leaves2:material(0x477447), rock:material(0x777b70), stone:material(0x8e8c7b),
 stone2:material(0xaaa38b), roof:material(0x584635), wall:material(0xb49b73),
 dark:material(0x211f19), gold:material(0xc3a66c,.55,.25)
};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600,1,1),mats.ground);
ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;scene.add(ground);

let seed=9827;
function random(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
function box(w,h,d,mat,x,y,z,group=scene){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
}
function tree(x,z,s=1){
 const g=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.32*s,.58*s,4.7*s,7),mats.trunk);
 trunk.position.y=2.35*s;trunk.castShadow=true;g.add(trunk);
 for(let i=0;i<3;i++){
  const crown=new THREE.Mesh(new THREE.ConeGeometry((3.15-i*.48)*s,4.8*s,7),i===1?mats.leaves2:mats.leaves);
  crown.position.y=(4.7+i*1.85)*s;crown.castShadow=true;crown.receiveShadow=true;g.add(crown);
 }
 g.position.set(x,0,z);scene.add(g);
}
function hill(x,z,r,h,mat){
 const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat);
 m.scale.y=h/r;m.position.set(x,h*.05-3,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);
}
// Valley ring and distant mountains.
for(let i=0;i<42;i++){
 const a=i/42*Math.PI*2,r=175+(i%4)*15;
 hill(Math.cos(a)*r,Math.sin(a)*r,27+(i%5)*8,26+(i%6)*9,i%3===0?mats.hill2:mats.hill);
}
for(let i=0;i<22;i++){
 const a=i/22*Math.PI*2,r=255;
 const m=new THREE.Mesh(new THREE.ConeGeometry(31+(i%4)*9,95+(i%5)*16,6),material(i%2?0x617a74:0x71877e));
 m.position.set(Math.cos(a)*r,36,Math.sin(a)*r);m.rotation.y=i*.37;m.castShadow=true;scene.add(m);
}

// River winding across the valley.
const waterMat=new THREE.MeshStandardMaterial({color:0x43a3b1,roughness:.18,metalness:.15,transparent:true,opacity:.84});
const riverPts=[[-155,48],[-112,29],[-76,42],[-38,22],[5,35],[48,16],[91,31],[142,3],[185,-14]];
const waterMeshes=[];
for(let i=0;i<riverPts.length-1;i++){
 const [x1,z1]=riverPts[i],[x2,z2]=riverPts[i+1];
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(len+8,15),waterMat);
 m.rotation.x=-Math.PI/2;m.rotation.z=-Math.atan2(dz,dx);
 m.position.set((x1+x2)/2,.08,(z1+z2)/2);scene.add(m);waterMeshes.push(m);
}
// Waterfall cliff, water sheet and pool.
const cliff=box(30,34,18,mats.rock,92,12,-72);
const fall=new THREE.Mesh(new THREE.PlaneGeometry(16,25),new THREE.MeshStandardMaterial({color:0xb8e9e7,transparent:true,opacity:.76,roughness:.2,side:THREE.DoubleSide}));
fall.position.set(92,13,-62);scene.add(fall);
const pool=new THREE.Mesh(new THREE.CircleGeometry(16,36),waterMat);pool.rotation.x=-Math.PI/2;pool.position.set(92,.12,-48);scene.add(pool);
const spray=new THREE.Group();scene.add(spray);
for(let i=0;i<32;i++){
 const p=new THREE.Mesh(new THREE.SphereGeometry(.12+random()*.17,6,5),new THREE.MeshBasicMaterial({color:0xd9ffff,transparent:true,opacity:.35}));
 p.position.set(92+(random()-.5)*13,1+random()*7,-48+(random()-.5)*8);spray.add(p);
}

// Dense woodland, leaving the centre, river and temple approaches clear.
for(let i=0;i<280;i++){
 const x=(random()-.5)*360,z=(random()-.5)*330;
 const nearRiver=Math.abs(z-(.2*x+25))<19;
 const nearTemple=Math.abs(x)<37&&z>-125&&z<-52;
 const nearVillage=x>48&&x<115&&z>-25&&z<36;
 const nearSpawn=Math.abs(x)<20&&z>-2&&z<35;
 if(!nearRiver&&!nearTemple&&!nearVillage&&!nearSpawn)tree(x,z,.65+random()*.8);
}

// Ancient temple on a raised stone platform.
function makeTemple(){
 const x=0,z=-102;
 box(39,2,34,mats.rock,x,1,z);
 box(29,8,24,mats.stone,x,6,z);
 box(34,1.3,29,mats.stone2,x,10.2,z);
 const tower=new THREE.Mesh(new THREE.ConeGeometry(12,22,8),mats.stone);
 tower.position.set(x,21,z-3);tower.castShadow=true;scene.add(tower);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.35,12,8),mats.gold);
 crown.position.set(x,32.3,z-3);scene.add(crown);
 // Front porch, dark doorway, columns and steps.
 box(9,9,1.3,mats.stone2,x,5,z+12.5);
 box(3.2,6.4,.3,mats.dark,x,4,z+13.25);
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const col=new THREE.Mesh(new THREE.CylinderGeometry(.55,.72,8,10),mats.stone2);
  col.position.set(x+side*(5+j*5),4.5,z+13.2);col.castShadow=true;scene.add(col);
 }
 for(let j=0;j<5;j++)box(16-j*1.2,.42,2,mats.stone2,x,.5+j*.42,z+18+j*1.9);
 // Small carved stone pillars around the courtyard.
 for(let side of [-1,1])for(let j=0;j<3;j++){
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,3.5,8),mats.stone);
  p.position.set(side*(25+j*4),1.75,z+5+j*8);p.castShadow=true;scene.add(p);
 }
}
makeTemple();

// Village with a path-like open area.
function house(x,z,scale=1){
 const g=new THREE.Group();
 box(8*scale,4.8*scale,7*scale,mats.wall,0,2.4*scale,0,g);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(6.7*scale,4*scale,4),mats.roof);
 roof.position.y=6.7*scale;roof.rotation.y=Math.PI/4;roof.castShadow=true;g.add(roof);
 box(1.5*scale,2.8*scale,.18*scale,mats.dark,0,1.4*scale,3.58*scale,g);
 for(let s of [-1,1])box(1.15*scale,1.1*scale,.2*scale,material(0x719b9a),s*2.25*scale,3*scale,3.6*scale,g);
 g.position.set(x,0,z);scene.add(g);
}
for(let i=0;i<8;i++)house(55+(i%4)*16,-15+Math.floor(i/4)*28,.8+random()*.2);
for(let i=0;i<10;i++)tree(45+random()*75, -30+random()*75,.5+random()*.35);

// Stone path markers toward the temple.
for(let i=0;i<18;i++){
 const z=25-i*7;
 const p=new THREE.Mesh(new THREE.CylinderGeometry(1.1,.9,.22,6),mats.stone2);
 p.position.set(Math.sin(i*.3)*2,.02,z);p.rotation.y=random();scene.add(p);
}
// Scattered rocks and flowers.
for(let i=0;i<170;i++){
 const x=(random()-.5)*320,z=(random()-.5)*290;
 if(Math.abs(z-(.2*x+25))<17)continue;
 const r=.45+random()*1.3;
 const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),mats.rock);
 rock.position.set(x,r*.4,z);rock.scale.y=.5+random()*.8;rock.rotation.set(random(),random(),random());rock.castShadow=true;scene.add(rock);
}

// Explorer character: low-poly original placeholder with backpack and articulated limbs.
const player=new THREE.Group();scene.add(player);
const skin=material(0xc58d68),shirt=material(0x9d613a),pants=material(0x35423b),boots=material(0x29231d),bag=material(0x725033);
function playerPart(geo,mat,x,y,z){
 const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;player.add(m);return m;
}
const body=playerPart(new THREE.CapsuleGeometry(.55,.85,5,8),shirt,0,2.05,0);
playerPart(new THREE.SphereGeometry(.39,12,10),skin,0,3.12,0);
playerPart(new THREE.BoxGeometry(.72,.7,.32),bag,0,2.2,-.46);
const arms=[],legs=[];
for(const s of [-1,1]){
 arms.push(playerPart(new THREE.CapsuleGeometry(.16,.72,4,7),shirt,s*.72,2.15,0));
 legs.push(playerPart(new THREE.CapsuleGeometry(.22,.78,4,7),pants,s*.25,.83,0));
 playerPart(new THREE.BoxGeometry(.37,.2,.55),boots,s*.25,.17,.1);
}
player.position.set(0,0,16);

// Soft glowing firefly lights in the village.
for(let i=0;i<14;i++){
 const light=new THREE.PointLight(0xffbd75,.5,14);
 light.position.set(55+random()*55,2+random()*4,-8+random()*35);scene.add(light);
}

const keys={};let started=false,paused=false;
let yaw=0,pitch=.2,cameraDistance=8,verticalSpeed=0,onGround=true;
let dragging=false,lastX=0,lastY=0,runTouch=false;
const clock=new THREE.Clock();
const target=new THREE.Vector3();
function keyChange(e,down){
 keys[e.code]=down;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
}
addEventListener('keydown',e=>keyChange(e,true));
addEventListener('keyup',e=>keyChange(e,false));
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!started||paused)return;dragging=true;lastX=e.clientX;lastY=e.clientY;
});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointercancel',()=>dragging=false);
addEventListener('pointermove',e=>{
 if(!dragging)return;
 yaw-=(e.clientX-lastX)*.005;
 pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.003,-.18,.78);
 lastX=e.clientX;lastY=e.clientY;
});
renderer.domElement.addEventListener('wheel',e=>{
 cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.009,4.8,13);
},{passive:true});

// Mobile joystick.
const joyBase=document.getElementById('joy-base'),joyStick=document.getElementById('joy-stick');
let joyPointer=null,joyX=0,joyY=0;
function resetJoy(){joyX=0;joyY=0;joyPointer=null;joyStick.style.transform='translate(0px,0px)';}
joyBase.addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;joyBase.setPointerCapture(e.pointerId);moveJoy(e);});
joyBase.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)moveJoy(e);});
joyBase.addEventListener('pointerup',resetJoy);
joyBase.addEventListener('pointercancel',resetJoy);
function moveJoy(e){
 const r=joyBase.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy;const max=36,len=Math.hypot(dx,dy);
 if(len>max){dx=dx/len*max;dy=dy/len*max;}
 joyX=dx/max;joyY=dy/max;joyStick.style.transform=`translate(${dx}px,${dy}px)`;
}
document.getElementById('jump-button').addEventListener('pointerdown',e=>{
 e.preventDefault();if(onGround&&started&&!paused){verticalSpeed=8.2;onGround=false;}
});
const runButton=document.getElementById('run-button');
runButton.addEventListener('pointerdown',e=>{e.preventDefault();runTouch=true;});
['pointerup','pointercancel','pointerleave'].forEach(ev=>runButton.addEventListener(ev,()=>runTouch=false));

function update(dt){
 if(!started||paused)return;
 const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joyY;
 const s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyX;
 const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
 const right=new THREE.Vector3(forward.z,0,-forward.x);
 const dir=forward.multiplyScalar(f).add(right.multiplyScalar(s));
 const moving=dir.lengthSq()>.015;
 const sprint=runTouch||keys.ShiftLeft||keys.ShiftRight;
 if(moving){
  dir.normalize();player.position.addScaledVector(dir,(sprint?12.5:7.2)*dt);
  player.rotation.y=Math.atan2(dir.x,dir.z);
 }
 if(keys.Space&&onGround){verticalSpeed=8.2;onGround=false;keys.Space=false;}
 verticalSpeed-=19*dt;player.position.y+=verticalSpeed*dt;
 if(player.position.y<0){player.position.y=0;verticalSpeed=0;onGround=true;}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-190,190);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-185,185);
 const stride=moving?Math.sin(clock.elapsedTime*(sprint?13:9))*.55:0;
 legs[0].rotation.x=stride;legs[1].rotation.x=-stride;
 arms[0].rotation.x=-stride*.65;arms[1].rotation.x=stride*.65;
 body.position.y=2.05+(moving?Math.abs(stride)*.07:0);
 target.set(player.position.x,player.position.y+2.35,player.position.z);
 const horiz=Math.cos(pitch)*cameraDistance;
 const desired=new THREE.Vector3(
  player.position.x-Math.sin(yaw)*horiz,
  player.position.y+2.35+Math.sin(pitch)*cameraDistance+1.1,
  player.position.z-Math.cos(yaw)*horiz
 );
 camera.position.lerp(desired,1-Math.pow(.001,dt));
 camera.lookAt(target);
 const place=document.getElementById('place-name');
 if(player.position.z<-65)place.textContent='FORGOTTEN TEMPLE';
 else if(player.position.x>42&&player.position.z<35)place.textContent='RIVERSIDE VILLAGE';
 else if(player.position.z>42)place.textContent='EMERALD VALLEY';
 else place.textContent='WHISPERING FOREST';
}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 update(dt);
 const t=clock.elapsedTime;
 waterMeshes.forEach((m,i)=>{m.position.y=.08+Math.sin(t*1.2+i)*.025;});
 spray.children.forEach((p,i)=>{p.position.y=1+((t*.65+i*.37)%7);p.position.x=92+Math.sin(t+i)*.18;});
 renderer.render(scene,camera);
}
animate();

const welcome=document.getElementById('welcome'),pauseMenu=document.getElementById('pause-menu');
document.getElementById('play-button').addEventListener('click',()=>{
 started=true;welcome.classList.add('hidden');
 document.getElementById('toast').textContent='Move with the joystick. Drag the open screen area to look around.';
});
function setPaused(v){paused=v;pauseMenu.classList.toggle('hidden',!v);}
document.getElementById('pause-button').addEventListener('click',()=>{if(started)setPaused(true);});
document.getElementById('resume-button').addEventListener('click',()=>setPaused(false));
document.getElementById('restart-button').addEventListener('click',()=>{
 paused=false;started=false;player.position.set(0,0,16);yaw=0;pitch=.2;cameraDistance=8;
 pauseMenu.classList.add('hidden');welcome.classList.remove('hidden');
});
addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
});
window.addEventListener('load',()=>setTimeout(()=>{
 const loading=document.getElementById('loading');loading.style.opacity='0';
 setTimeout(()=>loading.remove(),700);
},450));
