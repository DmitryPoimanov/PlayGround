import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas=document.querySelector('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x70b8df);scene.fog=new THREE.Fog(0x70b8df,55,180);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,300);
scene.add(new THREE.HemisphereLight(0xbfe4ff,0x557b38,2));
const sun=new THREE.DirectionalLight(0xfff1c4,3);sun.position.set(-40,70,-30);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=sun.shadow.camera.bottom=-70;sun.shadow.camera.right=sun.shadow.camera.top=70;scene.add(sun);

const mat=(c)=>new THREE.MeshLambertMaterial({color:c});
const geo=new THREE.BoxGeometry(1,1,1);
function block(x,y,z,c,group=scene){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
function ground(){for(let x=-42;x<=42;x+=2)for(let z=-42;z<=42;z+=2){let n=Math.sin(x*.12)*2+Math.cos(z*.11)*2+Math.sin((x+z)*.07)*1.5;let h=Math.max(0,Math.floor(n+1));let c=h>2?0x7aa94e:(h>0?0x73a84a:0x6c9e46);block(x,h,z,c);if(h>0)block(x,h-1,z,0x72513a);if(h>0&&Math.random()<.025)block(x,h+1,z,0x5e9a37)}}
ground();
// Trees
for(let i=0;i<30;i++){let x=(Math.random()-.5)*70,z=(Math.random()-.5)*70;if(Math.abs(x)<8&&Math.abs(z)<8)continue;let y=3;for(let y1=-1;y1<5;y1++){if(y1<4)block(x,y+y1,z,0x79502b)}for(let yy=3;yy<7;yy++){for(let xx=-2;xx<=2;xx++)for(let zz=-2;zz<=2;zz++)if(Math.abs(xx)+Math.abs(zz)<4+(yy===6?0:1))block(x+xx,y+yy,z+zz,0x3f8f3f)}}
// Clear a safe, readable spawn area.
for(let i=scene.children.length-1;i>=0;i--){let o=scene.children[i];if(o.isMesh&&o.position.y>3&&Math.hypot(o.position.x-(-2),o.position.z-12)<11){scene.remove(o)}}
// Mountain castle
for(let x=-27;x<-18;x+=2)for(let z=-27;z<-18;z+=2){block(x,2,z,0x777b78);block(x,3,z,0x777b78);if((x+z)%4===0)block(x,4,z,0x90958f)}
for(let i=-1;i<3;i++){block(-22+i*2,5,-22,0x8d948d);block(-22+i*2,6,-22,0x777b78)}
// Clouds
const clouds=new THREE.Group();scene.add(clouds);for(let i=0;i<10;i++){let g=new THREE.Group();for(let j=0;j<5;j++){let m=new THREE.Mesh(new THREE.BoxGeometry(5,2,4),mat(0xffffff));m.position.set(j*3,0,Math.random()*2);g.add(m)}g.position.set((Math.random()-.5)*180,45+Math.random()*20,(Math.random()-.5)*180);clouds.add(g)}

function dragon(color){const g=new THREE.Group();const dark=new THREE.Color(color).multiplyScalar(.72);const skin=mat(color),wingmat=mat(dark.getHex());
function part(sz,pos,ma=skin){let m=new THREE.Mesh(new THREE.BoxGeometry(...sz),ma);m.position.set(...pos);m.castShadow=true;g.add(m);return m}
part([3,2.5,5],[0,3,0]);let head=part([2.8,2.2,3],[0,3.5,4]);part([1,.6,1],[ -1,2.8,5.8]);part([1,.6,1],[1,2.8,5.8]);let eyeL=part([.35,.35,.15],[-.85,4,5.45],mat(0xffeb3b));let eyeR=part([.35,.35,.15],[.85,4,5.45],mat(0xffeb3b));
for(let s of [-1,1]){let leg=part([1,3,1],[s*1.5,1,-1]);let leg2=part([1,3,1],[s*1.5,1,2]);let w=new THREE.Mesh(new THREE.BufferGeometry(),wingmat);}
// wings as simple tapered triangles
for(let s of [-1,1]){let shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(s*9,5);shape.lineTo(s*7,-2);shape.lineTo(0,-1);let wm=new THREE.Mesh(new THREE.ShapeGeometry(shape),wingmat);wm.position.set(s*1.4,4,-1);wm.rotation.y=s*.15;wm.castShadow=true;g.add(wm);g.userData['wing'+(s<0?'L':'R')]=wm}
let tail=part([1,1,7],[0,3,-5]);tail.rotation.x=-.1;g.scale.setScalar(.7);g.userData.parts={head};return g}

const dragons=[];
for(let i=0;i<5;i++){let d=dragon(i===0?0xdc4b32:i===1?0x343741:i===2?0x12a89a:i===3?0xf1b544:0x7c4dbe);d.position.set(i===0?-18: i===1?20:i===2?-28:i===3?30:-8,5,i===0?8:i===1?-12:i===2?-20:i===3?18:-24);d.userData.tamed=false;d.userData.name=['Рыжий','Ночной','Морской','Золотой','Аметистовый'][i];d.userData.health=100;scene.add(d);dragons.push(d)}
const egg=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat(0xff7aa8));egg.scale.y=1.35;egg.position.set(-12,4,-12);egg.castShadow=true;scene.add(egg);

let player={x:-2,y:3,z:12,yaw:0,pitch:-.15,vy:0,onGround:false,health:100,stamina:100};let mounted=null;let keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='KeyF')toggleFly();if(e.code==='Space')e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('click',()=>{if(!('ontouchstart'in window))canvas.requestPointerLock()});document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){player.yaw-=e.movementX*.002;player.pitch-=e.movementY*.0018;player.pitch=Math.max(-1.25,Math.min(.9,player.pitch))}});

function toggleFly(){if(mounted){mounted.userData.flying=!mounted.userData.flying;document.querySelector('#status').textContent=mounted.userData.flying?'ПОЛЁТ АКТИВЕН — пробел ↑ / Shift ↓':'Крылья сложены'}}
function interact(){if(mounted){mounted.position.y=5;mounted.position.x=player.x+3;mounted.position.z=player.z+3;mounted.userData.flying=false;mounted=null;document.querySelector('#status').textContent='Вы спешились • Подойдите к дракону и нажмите E';return}let nearest=null,best=8;for(let d of dragons){let dist=Math.hypot(d.position.x-player.x,d.position.z-player.z);if(dist<best){best=dist;nearest=d}}if(nearest){if(!nearest.userData.tamed){nearest.userData.tamed=true;nearest.userData.name+=' • приручён';document.querySelector('#status').textContent='Вы приручили дракона '+nearest.userData.name+'! Нажми E рядом, чтобы сесть'}else{mounted=nearest;mounted.userData.flying=true;document.querySelector('#status').textContent='В седле: '+mounted.userData.name+' • F — крылья • Shift — вниз'}}}

// mobile controls
let moveVec={x:0,y:0};const mp=document.querySelector('#move'),stick=document.querySelector('#stick');let moveTouch=null;
mp.addEventListener('touchstart',e=>{moveTouch=e.changedTouches[0].identifier;e.preventDefault()},{passive:false});mp.addEventListener('touchmove',e=>{let t=[...e.changedTouches].find(t=>t.identifier===moveTouch);if(!t)return;let r=mp.getBoundingClientRect();let x=t.clientX-(r.left+r.width/2),y=t.clientY-(r.top+r.height/2);let len=Math.hypot(x,y)||1,xn=Math.max(-1,Math.min(1,x/55)),yn=Math.max(-1,Math.min(1,y/55));stick.style.transform=`translate(${xn*38}px,${yn*38}px)`;moveVec={x:xn,y:yn};e.preventDefault()},{passive:false});mp.addEventListener('touchend',()=>{moveVec={x:0,y:0};stick.style.transform='';});
let lookTouch=null,lastLX=0,lastLY=0;document.querySelector('#look').addEventListener('touchstart',e=>{lookTouch=e.changedTouches[0].identifier;lastLX=e.changedTouches[0].clientX;lastLY=e.changedTouches[0].clientY},{passive:false});document.querySelector('#look').addEventListener('touchmove',e=>{let t=[...e.changedTouches].find(t=>t.identifier===lookTouch);if(!t)return;player.yaw-= (t.clientX-lastLX)*.005;player.pitch-= (t.clientY-lastLY)*.004;player.pitch=Math.max(-1.25,Math.min(.9,player.pitch));lastLX=t.clientX;lastLY=t.clientY;e.preventDefault?.()},{passive:false});
document.querySelector('#tame').addEventListener('touchstart',e=>{e.preventDefault();interact()},{passive:false});document.querySelector('#fly').addEventListener('touchstart',e=>{e.preventDefault();toggleFly()},{passive:false});document.querySelector('#jump').addEventListener('touchstart',e=>{e.preventDefault();keys.Space=true},{passive:false});document.querySelector('#jump').addEventListener('touchend',()=>keys.Space=false);

let clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
for(let d of dragons){if(d?.position)d.position.y=5+Math.sin(t*1.3+d.position.x)*.35;if(d?.userData?.tamed)d.rotation.y+=.002}
for(let c of clouds.children){if(c?.position){c.position.x+=dt*.5;if(c.position.x>100)c.position.x=-100}}
let forward=(keys.KeyW?-1:0)+(keys.KeyS?1:0)+(moveVec.y? -moveVec.y:0);let side=(keys.KeyD?1:0)+(keys.KeyA?-1:0)+(moveVec.x||0);let len=Math.hypot(forward,side)||1;forward/=len;side/=len;
let speed=mounted?(mounted.userData.flying?18:9):7;
if(keys.ControlLeft)speed*=1.7;
if(player.stamina<100&&! (keys.ShiftLeft&&speed>8))player.stamina=Math.min(100,player.stamina+12*dt);if(keys.ShiftLeft&&speed>8&&player.stamina>0)player.stamina-=18*dt;
let sx=side*Math.cos(player.yaw)+forward*Math.sin(player.yaw),sz=side*-Math.sin(player.yaw)+forward*Math.cos(player.yaw);
if(mounted){mounted.position.x+=sx*speed*dt;mounted.position.z+=sz*speed*dt;mounted.rotation.y=-player.yaw;if(mounted.userData.flying){let vy=(keys.Space||keys.KeyE?1:0)+(keys.ShiftLeft?-1:0);mounted.position.y+=vy*speed*.8*dt;mounted.position.y=Math.max(4,Math.min(55,mounted.position.y));mounted.position.x=Math.max(-42,Math.min(42,mounted.position.x));mounted.position.z=Math.max(-42,Math.min(42,mounted.position.z));for(let s of [-1,1]){let wm=mounted.userData['wing'+(s<0?'L':'R')];if(wm)wm.rotation.z=Math.sin(t*5)*.5*s}}else mounted.position.y=5;player.x=mounted.position.x;player.y=mounted.position.y+3;player.z=mounted.position.z}else{player.x+=sx*speed*dt;player.z+=sz*speed*dt;player.x=Math.max(-41,Math.min(41,player.x));player.z=Math.max(-41,Math.min(41,player.z));if(keys.Space&&player.onGround){player.vy=8;player.onGround=false}player.vy-=18*dt;player.y+=player.vy*dt;if(player.y<3){player.y=3;player.vy=0;player.onGround=true}}
if(!mounted){egg.rotation.y+=dt;egg.position.y=4+Math.sin(t*2)*.25}
let dist=Math.hypot(egg.position.x-player.x,egg.position.z-player.z);if(dist<3&&!egg.userData.collected){egg.userData.collected=true;egg.visible=false;document.querySelector('#status').textContent='Яйцо найдено! Теперь ищи дракона и нажми E, чтобы приручить'}
if(mounted){camera.position.set(player.x-Math.sin(player.yaw)*12,player.y+5-player.pitch*7,player.z-Math.cos(player.yaw)*12)}else{camera.position.set(player.x-Math.sin(player.yaw)*8,player.y+4-player.pitch*5,player.z-Math.cos(player.yaw)*8)}camera.lookAt(player.x,player.y+(mounted?.userData.flying?1:2),player.z);
document.querySelector('#coords').textContent=`X ${Math.floor(player.x)}  Y ${Math.floor(player.y)}  Z ${Math.floor(player.z)}  |  Драконы: ${dragons.filter(d=>d.userData.tamed).length}/5`;document.querySelector('#stam').style.width=player.stamina+'%';renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
