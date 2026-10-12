import * as T from './vendor/three.module.js';
import { createProgress } from './progress-v2.29d1a5570c.mjs';
import { createCameraRig } from './camera-v2.0bca179f36.js';
import { enrichNeighborhood, batchStatic } from './details-v2.1fdc105c5b.js';
import { createBloom } from './bloom-v2.f9617150f6.js';
import { detailCharacters, createMiso } from './characters-v3.a3670b5833.js';
import { createInterior } from './interior-v3.70efe9d672.js';
import { createRace, canReachSnack } from './race-v4.c851f3f9a9.mjs';
import { createResults } from './share-v4.a7135f668f.js';
const canvas=document.querySelector('#scene'),scene=new T.Scene();scene.background=new T.Color('#263b40');scene.fog=new T.FogExp2('#263b40',.008);
let renderer;try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});}catch{document.querySelector('.intro p').textContent='This little world needs WebGL. Please try a browser with hardware acceleration enabled.';throw Error('WebGL unavailable');}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
const camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,.1,180);const focus=new T.Vector3(0,0,0);camera.position.set(27,28,33);camera.lookAt(focus);
scene.add(new T.HemisphereLight('#bddde7','#557c70',1.1));const sun=new T.DirectionalLight('#ffe3d0',2.3);sun.position.set(-10,25,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:.1,far:70});sun.shadow.bias=-.001;scene.add(sun);
const matCache=new Map();function mat(c,glow=0){let k=c+glow;if(!matCache.has(k))matCache.set(k,new T.MeshStandardMaterial({color:c,roughness:.8,emissive:c,emissiveIntensity:glow}));return matCache.get(k);}
function box(p,x,y,z,w,h,d,c,glow=0){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,glow));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;}
function sphere(p,x,y,z,r,c,s=[1,1,1],glow=0){const m=new T.Mesh(new T.SphereGeometry(r,10,8),mat(c,glow));m.position.set(x,y,z);m.scale.set(...s);m.castShadow=true;p.add(m);return m;}
function cyl(p,x,y,z,r,h,c,r2=r){const m=new T.Mesh(new T.CylinderGeometry(r2,r,h,12),mat(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;}
function line(points,c,r=.022){const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));const mesh=new T.Mesh(new T.TubeGeometry(curve,20,r,5,false),mat(c));scene.add(mesh);return mesh;}
function label(p,text,x,y,z,w,h,bg='#203f43',color='#8cffe3'){let cv=document.createElement('canvas');cv.width=512;cv.height=256;let ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);ctx.strokeStyle=color;ctx.lineWidth=6;ctx.strokeRect(12,12,488,232);ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 80px sans-serif';ctx.fillText(text,256,133);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:color,emissiveIntensity:.65,side:T.DoubleSide}));mesh.position.set(x,y,z);p.add(mesh);return mesh;}
const world=new T.Group();scene.add(world);box(world,0,-.6,0,26,1.15,23,'#64857c');box(world,0,-.05,0,26,.15,23,'#71928a');box(world,0,.04,1,26,.07,4.2,'#344c54');box(world,1,.045,0,3.4,.08,23,'#344c54');
for(let x=-12;x<=12;x+=2)box(world,x,.09,1,.8,.012,.08,'#9db5aa');for(let z=-10;z<11;z+=2)box(world,1,.09,z,.08,.012,.65,'#9db5aa');
for(let i=0;i<7;i++){box(world,4+i*.3,.095,1,.16,.012,3.6,'#c1d1bf');box(world,1,.095,4+i*.3,2.8,.012,.16,'#c1d1bf');}
for(let z of [-1.3,3.3])box(world,0,.13,z,26,.2,.18,'#a3b7a4');
const obstacles=[],bins=[],doors=[],lanterns=[],buildings=[];function building(x,z,w,d,h,c,roof,sign){const g=new T.Group();g.position.set(x,0,z);world.add(g);buildings.push({group:g,x,z,w,d,h,opacity:1});box(g,0,h/2,0,w,h,d,c);box(g,0,.2,0,w+.2,.35,d+.2,'#55716e');obstacles.push({x,z,w:w/2+.35,d:d/2+.35});
for(let y=1;y<h-.3;y+=1.25)for(let xx=-w/2+.5;xx<w/2-.25;xx+=.8){box(g,xx,y,d/2+.018,.51,.74,.05,'#374f50');box(g,xx,y,d/2+.052,.37,.58,.03,(Math.floor((xx+y)*8)%3?'#ffc69c':'#75d9ca'),.65);box(g,xx,y,d/2+.09,.03,.65,.03,'#3d6160');box(g,xx,y,d/2+.09,.48,.03,.03,'#3d6160');}
for(let y=1.4;y<h;y+=1.3){box(g,w/2+.02,y,0,.06,.68,d*.55,'#446b69');for(let zz=-d*.2;zz<=d*.2;zz+=.7)box(g,w/2+.06,y,zz,.03,.5,.38,'#c5e4b9',.25);}
for(let side of [-1,1]){let r=box(g,side*w*.25,h+.2,0,w*.61,.17,d+.75,roof);r.rotation.z=side*-.3;for(let zz=-d/2-.25;zz<d/2+.3;zz+=.19){let tile=box(g,side*w*.25,h+.3,zz,w*.62,.04,.06,roof);tile.rotation.z=side*-.3;}}
box(g,0,h+.55,0,.15,.15,d+.85,roof);box(g,0,h*.53,d/2+.13,w+.2,.15,.2,'#4d6461');if(sign){label(g,sign,0,h*.58,d/2+.26,w*.87,.65);let aw=box(g,0,.98,d/2+.52,w+.2,.12,1,'#e58b83');aw.rotation.x=.15;for(let i=0;i<w;i+=.4)box(g,-w/2+i,1,d/2+.52,.14,.035,1,'#f4bc9b');}
box(g,-.25,.66,d/2+.06,.65,1.25,.08,'#355654');box(g,-.25,.8,d/2+.12,.46,.78,.025,'#eebd91',.35);doors.push({x:x-.25,z:z+d/2+.75,used:false});for(let s of [-1,1]){const l=sphere(g,s*(w/2-.25),1.7,d/2+.5,.22,'#fa8175',[.8,1.25,.8],.6);lanterns.push(l);cyl(g,s*(w/2-.25),1.99,d/2+.5,.06,.12,'#415a54');}
box(g,w/2-.5,h+.5,-d/2+.5,.6,.55,.7,'#b4bab0');return g;}
building(-7,-5,4,3.3,3.7,'#ecafa1','#537f7a','RAMEN');building(-2.6,-5.7,3.2,3,5.1,'#adc9bc','#507774','BITES');building(5.7,-5.5,4.2,3.5,4.1,'#c9b9c7','#5f7783','CORNER SHOP');building(10,-5.7,3.3,3.2,6.1,'#8aadb2','#456969','MOON');building(-8.7,7.6,4,3.2,3,'#c4c3a6','#497571','TEA');building(-4.2,7.8,3.2,3,2.5,'#deb0a2','#698c83','');building(6.5,8,4.3,3,3.3,'#d6b4a1','#546e76','NIGHT SHOP');
// A rooftop neon billboard and its fine steel supports.
for(let x of [4.6,6.8])box(world,x,5.25,-5.4,.06,2,.06,'#456062');label(world,'NEON NOOK',5.7,5.8,-5.35,3.7,1.2,'#35575b','#90ffe0');label(world,'★',9.9,4.2,-3.99,.75,1.7,'#e88983','#ffe1bc');
// A small torii garden, stone path, lanterns, and flowering cherry trees.
for(let x of [-10.6,-7.8]){cyl(world,x,1.5,-.1,.12,3,'#bb6864');box(world,x,.2,-.1,.32,.35,.32,'#3b5857');}box(world,-9.2,2.8,-.1,3.6,.19,.35,'#e88c79');box(world,-9.2,3.16,-.1,4,.2,.48,'#496d68');box(world,-9.2,2.3,-.1,3,.13,.18,'#ca7870');
let seed=19;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
function tree(x,z,size=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(size);world.add(g);cyl(g,0,1,0,.14,2.1,'#806d68',.08);for(let i=0;i<6;i++){const a=i*2.4;const b=cyl(g,Math.cos(a)*.28,1.65,Math.sin(a)*.28,.055,1,'#806d68');b.rotation.z=Math.sin(a)*.7;b.rotation.x=Math.cos(a)*.7;}for(let i=0;i<17;i++){let a=rand()*6.28,r=rand()*1.15;sphere(g,Math.cos(a)*r,2.4+rand()*.75,Math.sin(a)*r,.6,['#e9b1bb','#f2c2c3','#cda2b8'][i%3],[1,.7,1]);}cyl(g,0,.14,0,.75,.25,'#678f80');}
tree(-11,-8,1.2);tree(-11.3,4.6);tree(10.9,7.7,1.2);tree(5,4.5,.8);tree(-4,-9,1.15);tree(10.8,-.4,.9);
for(let i=0;i<70;i++){let x=rand()*25-12.5,z=rand()*21-10.5;if(Math.abs(z-1)<2||Math.abs(x-1)<2)continue;box(world,x,.13,z,.1,.02,.14,'#e5b9bc');}
for(let x of [-11.8,-5,4.4,11.5]){cyl(world,x,1.75,3.4,.045,3.5,'#385355');box(world,x+.28,3.5,3.4,.6,.06,.09,'#385355');sphere(world,x+.5,3.4,3.4,.13,'#e2ffca',[1,.5,1],2);const l=new T.PointLight('#aaffd7',3,5);l.position.set(x+.5,2.6,3.4);world.add(l);}
for(let x of [-11,3,11])cyl(world,x,3,-8,.06,6,'#557673');line([[-11,6,-8],[-4,5,-8],[3,6,-8],[7,5.5,-8],[11,6,-8]],'#496466');line([[-11,5.8,-8],[-4,4.8,-8],[3,5.8,-8],[7,5.3,-8],[11,5.8,-8]],'#496466');
for(let i=0;i<13;i++){let x=-10+i*1.6,y=4.3+Math.pow((x)/10,2)*.7;sphere(world,x,y,-1.5,.14,i%2?'#83dfcd':'#f8a294',[1,1.3,1],.9);}line([[-10,5,-1.5],[0,4.4,-1.5],[10,5,-1.5]],'#5d7871');
// Three distinct finds: street bin, hidden rear alley, and a jumping porch snack.
for(const config of [{x:-5.5,z:-2.4,kind:'bin'},{x:8.9,z:-9.15,kind:'hidden'},{x:-8.7,z:10.02,kind:'porch'}]){
  const {x,z,kind}=config,g=new T.Group();g.position.set(x,0,z);world.add(g);
  if(kind!=='porch'){
    cyl(g,0,.4,0,.34,.75,'#4ea495');cyl(g,0,.8,0,.39,.09,'#8fc7ad');
    for(let i=0;i<10;i++){const a=i*.628;box(g,Math.cos(a)*.34,.4,Math.sin(a)*.34,.028,.6,.028,'#7eb4a5');}
    sphere(g,.42,.2,.05,.23,'#4b5c63',[.8,1,1]);
  }else{
    // The bowl sits on a raised engawa, just out of reach from street level.
    for(let i=0;i<10;i++)box(g,-1.27+i*.28,.72,0,.26,.14,.86,'#ac8b76');
    for(const xx of[-1.15,1.15])for(const zz of[-.32,.32])box(g,xx,.33,zz,.12,.65,.12,'#82675f');
    const snack=new T.Group();g.add(snack);cyl(snack,0,.85,0,.22,.06,'#d5d3b2');sphere(snack,0,1.03,0,.17,'#f1d299',[1,.65,1]);box(snack,0,1.06,.13,.11,.1,.02,'#506a4b');g.userData.snack=snack;
    label(g,'SNACKS',.87,.94,-.32,.58,.22,'#5b8579','#ecddb6');
    obstacles.push({x,z,w:1.48,d:.5,porch:true});
  }
  bins.push({id:bins.length,x,z,g,kind,used:false});
}
// Quiet service alley behind the final row, with a discoverable snack stash.
for(let i=0;i<10;i++)box(world,3.2+i*.63,.11,-9.15,.58,.035,.62,'#8aa797');
for(const x of[8.2,9.8]){box(world,x,.25,-9.75,.56,.5,.5,'#a18d77');sphere(world,x,.57,-9.75,.2,'#8fbc9e',[1,.6,1]);}
label(world,'ALLEY',11,1.1,-8.8,.75,.44,'#476f68','#d4eac8').rotation.y=Math.PI;
// Vending machines, crates, AC units, pavement details.
for(let x of [-4.4,8]){box(world,x,.7,-3.7,.65,1.4,.55,'#d7777b');box(world,x,.85,-3.4,.5,.8,.04,'#b7f3dd',.8);for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(world,x-.15+i*.15,.58+j*.22,-3.36,.08,.13,.025,['#dd8e84','#71aba6','#d9b77f'][i]);box(world,x,.18,-3.35,.35,.12,.04,'#3b5660');}
for(let i=0;i<7;i++){let x=-12+i*.32;box(world,x,.2,7,.24,.4,.5,'#a79279');}for(let z=-10;z<11;z+=1.3)box(world,2.85,.1,z,.3,.02,.08,'#89a798');
// Distant city, softened into the blue-hour haze.
for(let i=0;i<28;i++){let x=(i-14)*2.6,h=3+rand()*10;box(scene,x,h/2-1,-22-rand()*5,1.7,h,2,'#456269');for(let j=0;j<4;j++)box(scene,x+.87,j*1.5+1,-22,.02,.5,.35,'#90b3af',.2);}
function animal(cat=false){const g=new T.Group();const fur=cat?'#e0b08a':'#9ca8a6',dark=cat?'#ad7d61':'#3e5158';sphere(g,0,.54,0,.42,fur,[.83,.85,1.25]);sphere(g,0,.79,.4,.34,fur,[1,1,.85]);sphere(g,0,.64,.65,.2,cat?'#f1d4b0':'#e2e4d3',[1,.6,.75]);for(let s of [-1,1]){sphere(g,s*.25,1.02,.39,.15,dark,[.8,1.3,.6]);sphere(g,s*.25,1.035,.43,.08,'#deaca7',[.8,1,.5]);sphere(g,s*.15,.82,.63,.135,dark,[1.15,.65,.3]);sphere(g,s*.14,.845,.67,.037,'#e7eee0');sphere(g,s*.14,.84,.69,.023,'#20363c');}sphere(g,0,.69,.8,.055,'#2b3e46');const legs=[];for(let x of[-.22,.22])for(let z of[-.26,.27]){const l=sphere(g,x,.2,z,.13,dark,[.65,1.4,1]);legs.push(l);}const tail=new T.Group();tail.position.set(0,.5,-.4);tail.rotation.x=-.5;g.add(tail);for(let i=0;i<6;i++)sphere(tail,0,i*.035,-i*.15,.16,i%2?dark:fur,[1,1,1.1]);if(!cat){box(g,0,.45,.33,.59,.12,.3,'#d9877e');}g.userData={legs,tail};return g;}
const raccoon=animal();raccoon.position.set(-2,0,3.8);world.add(raccoon);const cat=createMiso({sphere,cyl,mat});cat.scale.setScalar(.83);cat.position.set(-.45,0,8.8);cat.rotation.y=-1;world.add(cat);
let catStage=0,catTime=0;const effects=[];function burst(x,z,color,heart=false){for(let i=0;i<12;i++){const m=sphere(world,x,.8,z,.065,color);effects.push({m,v:new T.Vector3((rand()-.5)*2,1+rand(),(rand()-.5)*2),life:1.2});}if(heart){const l=label(world,'♥',x,1.6,z,.7,.5,'#41645c','#ffb4aa');l.userData.billboard=true;effects.push({m:l,v:new T.Vector3(0,.7,0),life:2});}}
const cars=[];for(const [x,z,c,speed]of[[-10,.05,'#d9a7b3',2.5],[7,2,'#7dc3b5',-3]]){const g=new T.Group();g.position.set(x,0,z);world.add(g);box(g,0,.43,0,1.7,.55,.8,c);box(g,-.1,.84,0,.9,.5,.7,c);box(g,-.1,.88,.36,.7,.28,.025,'#43656b');box(g,.76,.48,.3,.04,.16,.18,'#fff0b4',2);box(g,.76,.48,-.3,.04,.16,.18,'#fff0b4',2);for(let xx of[-.5,.5])for(let zz of[-.44,.44]){const w=cyl(g,xx,.25,zz,.21,.09,'#2f454b');w.rotation.x=Math.PI/2;}if(speed<0)g.rotation.y=Math.PI;cars.push({g,speed});}

// Soft additive halos keep neon luminous without a heavyweight postprocessing pass.
const glowCanvas=document.createElement('canvas');glowCanvas.width=128;glowCanvas.height=128;const gc=glowCanvas.getContext('2d');const grad=gc.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,255,255,.65)');grad.addColorStop(.2,'rgba(255,255,255,.18)');grad.addColorStop(1,'rgba(255,255,255,0)');gc.fillStyle=grad;gc.fillRect(0,0,128,128);const glowTexture=new T.CanvasTexture(glowCanvas);
function halo(x,y,z,color,size){const m=new T.Sprite(new T.SpriteMaterial({map:glowTexture,color,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(x,y,z);m.scale.set(size,size,1);world.add(m);}
halo(5.7,5.8,-5.2,'#54ffdb',5);halo(9.9,4.2,-3.8,'#ff665c',3);for(let i=0;i<13;i++){let x=-10+i*1.6;halo(x,4.3+Math.pow(x/10,2)*.7,-1.5,i%2?'#54ffdb':'#ff7a69',1.3);}

detailCharacters({raccoon,cat,cars,box,sphere,cyl,mat,label});
const interior=createInterior({world,box,sphere,cyl,label,mat});
const detail=enrichNeighborhood({world,scene,buildings,box,sphere,cyl,label,mat,rand,halo});
for(const b of buildings){batchStatic(b.group);const clones=new Map();b.materials=[];b.group.traverse(m=>{if(m.isMesh&&!m.material.transparent){if(!clones.has(m.material.uuid)){const clone=m.material.clone();clones.set(m.material.uuid,clone);b.materials.push(clone);}m.material=clones.get(m.material.uuid);}});b.bounds=new T.Box3().setFromObject(b.group);}
batchStatic(detail.decor);
const petalCount=140,pa=new Float32Array(petalCount*3);for(let i=0;i<pa.length;i+=3){pa[i]=rand()*28-14;pa[i+1]=rand()*12;pa[i+2]=rand()*24-12;}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pa,3));world.add(new T.Points(pg,new T.PointsMaterial({color:'#f9b8c6',size:.07,transparent:true,opacity:.7})));

const $ = selector => document.querySelector(selector);
const keys = new Set(), keyUntil = new Map(), rig = createCameraRig(camera, canvas), bloom = createBloom(renderer, scene, camera);
let storage; try { storage = localStorage; } catch {}
const progress = createProgress(storage), race = createRace(storage);
let results, interactPending=0;
const death={active:false,time:0,ghost:null,materials:[],halo:null};
const comicPops=[];
let state = progress.snapshot(), started = false, paused = false, sneak = 0, jump = 0, vy = 0;
let inside = false;
let nearest = null, cooldown = 0, toastTimer, completeAnnounced = false, discovered = false;
const encounter = {active:false, time:0, home:new T.Vector3(-1.12,.24,10.55), paw:new T.Vector3(-1.1,.24,8.3),stageCat:new T.Vector3(.65,.24,8.3)};
const ground = (x,z) => x > -1.98 && x < 3.3 && z > 6.28 && z < 11.18 ? .24 : 0;
const blocked = (x,z,r=.0) => obstacles.some(o => Math.abs(x-o.x)<o.w+r && Math.abs(z-o.z)<o.d+r);
cat.position.copy(encounter.home);

function toast(text) {
  $('#toast').textContent = text; $('#toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 4600);
}
function celebrate() {
  if(death.active || state.bins.length!==3 || !state.house || !state.cat)return;
  results.render();
  $('#celebration').hidden=false;
  $('#celebration').classList.remove('pop');void $('#celebration').offsetWidth;$('#celebration').classList.add('pop');
  for(let i=0;i<55;i++){
    const color=['#ffb4b9','#a4f4d2','#ffe0a3'][i%3];
    const star=new T.Shape();for(let j=0;j<10;j++){const a=j/10*Math.PI*2,r=j%2?.034:.09;if(j===0)star.moveTo(Math.cos(a)*r,Math.sin(a)*r);else star.lineTo(Math.cos(a)*r,Math.sin(a)*r);}star.closePath();
    const m=new T.Mesh(new T.ShapeGeometry(star),new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.position.copy(raccoon.position).add(new T.Vector3((rand()-.5)*1.6,.8+rand(),(rand()-.5)*1.6));m.userData.billboard=true;m.userData.sparkle=true;world.add(m);effects.push({m,v:new T.Vector3((rand()-.5)*3,1+rand()*1.6,(rand()-.5)*3),life:2.5+rand()});
  }

}
$('#celebration-close').onclick=()=>{$('#celebration').hidden=true;canvas.focus();};
function paintProgress(next, view) {
  state = next;
  for (const bin of bins) { bin.used = state.bins.includes(bin.id); if(bin.kind==='porch')bin.g.userData.snack.visible=!bin.used;else bin.g.children[1].rotation.z = bin.used ? .55 : 0; }
  $('#mission-count').textContent = `${view.total} / 3`;
  $('#mission-progress').value = view.total;
  $('#journal-summary').textContent = view.total === 3 ? 'A very good night. Keep exploring.' : 'Little adventures, one paw at a time.';
  for (const row of view.rows) {
    const el = $(`#goal-${row.id}`); el.classList.toggle('done',row.done);
    el.querySelector('.check-icon').textContent = row.done ? '✓' : '○';
    el.querySelector('.mission-status').textContent = row.id === 'bin' ? `${view.snacks} / 3` : '';
    el.setAttribute('aria-label', `${el.querySelector('.mission-title').textContent}: ${row.status}${row.done ? ', complete' : ''}`);
  }
  canvas.dataset.progress = JSON.stringify({...state,total:view.total});
  if(view.total===3){race.finish();results?.render();}
  if (view.total === 3 && started && !completeAnnounced) {completeAnnounced=true;setTimeout(celebrate,450);}
}
progress.subscribe(paintProgress);
function start() {
  if (!started) { if(state.bins.length===0&&!state.house&&!state.cat)race.begin();started = true; document.body.classList.add('playing'); rig.start(); toast('One snack in a bin, one behind the buildings, one up on a porch.'); }
  canvas.focus();
}
$('#start').onclick = start;
function respawn() {
  if(death.active)return;
  raccoon.position.set(-2,0,3.8); jump = 0; vy = 0; keys.clear(); keyUntil.clear();interactPending=0; inside=false;
  if(encounter.active){encounter.active=false;cat.position.copy(encounter.home);catTime=0;catStage=0;}
  rig.start(); canvas.focus();
}
$('#reset').onclick = () => { respawn(); toast('Back in your favorite alley. Your adventures are saved.'); };
function togglePause() {
  if(death.active)return;
  paused = !paused; keys.clear();keyUntil.clear();
  $('#pause').setAttribute('aria-pressed',String(paused)); $('#pause').textContent = paused ? '▶  Resume' : 'Ⅱ  Pause';
  $('#action').hidden = paused || !nearest;
}
$('#pause').onclick = () => {togglePause();canvas.focus();};
$('#help').onclick = () => {if(death.active)return;$('#guide').showModal();keys.clear();keyUntil.clear();};
function closeGuide() {$('#guide').close();canvas.focus();}
$('#close').onclick = closeGuide;
$('#go').onclick = () => {closeGuide();start();};
function freshRun(){
  if(death.active)return;
  race.restart();$('#celebration').hidden=true;started=true;document.body.classList.add('playing');paused=false;$('#pause').setAttribute('aria-pressed','false');$('#pause').textContent='Ⅱ Pause';
  progress.reset(); catStage=0; catTime=0; discovered=false; completeAnnounced=false; encounter.active=false;
  cat.position.copy(encounter.home); cat.scale.setScalar(.83); raccoon.rotation.z=0;raccoon.rotation.x=0;cat.rotation.set(0,-1,0); cat.userData.legs.forEach(l=>l.rotation.set(0,0,0));
  closeGuide(); respawn(); results?.render();toast('The clock is running. Find every snack, dinner, and Miso!');
}

results=createResults({race,onReplay:freshRun});
canvas.addEventListener('keydown', e => {
  if(death.active){e.preventDefault();return;}
  if(e.altKey || e.ctrlKey || e.metaKey) return;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyE','Escape'].includes(e.code)) return;
  e.preventDefault();
  if(e.code==='Escape'&&!e.repeat) togglePause();
  else if(!paused) {
    if(!started)start();
    if(e.code==='KeyE'&&!e.repeat) interact();
    else { keys.add(e.code); if(!e.repeat)keyUntil.set(e.code,performance.now()+90); }
    if(!started)start();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();keyUntil.clear();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();keyUntil.clear();}});
document.querySelectorAll('[data-key]').forEach(button=>{
  button.onpointerdown=e=>{e.preventDefault();if(death.active)return;start();if(!paused)keys.add(button.dataset.key);button.setPointerCapture(e.pointerId);};
  const release=()=>keys.delete(button.dataset.key);
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=release;
});
function interact() {
  if(death.active || !nearest || paused || $('#guide').open || encounter.active)return;
  const n=nearest;
  if(n.type==='bin'&&!canReachSnack(n,raccoon.position,jump)){interactPending=.38;toast('Too high! Jump and press E to grab the porch snack.');return;}
  if(n.type==='bin' && progress.collect(n.id)) {
    interactPending=0;burst(n.x,n.z,'#c2f9b9');
    toast(['Onigiri! Still wrapped. A very good night.','A perfectly questionable taiyaki. Delicious.','Three snacks. The finest trash connoisseur in Neon Nook.'][state.bins.length-1]);
  } else if(n.type==='house') {
    inside=true;keys.clear();keyUntil.clear();jump=0;vy=0;raccoon.position.copy(interior.spawn);raccoon.rotation.y=Math.PI;
    rig.room(new T.Vector3(-4.2,.55,7.8));toast('Shoes off. Paws quiet. There’s an onigiri on the low table.');
  } else if(n.type==='food' && progress.complete('house')) {
    burst(n.x,n.z,'#ffe3a9',true);toast('Hooray for midnight rice balls. Dinner borrowed!');
  } else if(n.type==='exit') {
    inside=false;raccoon.position.copy(interior.exit);keys.clear();keyUntil.clear();rig.start();toast('Back into the soft neon night.');
  } else if(n.type==='cat' && !state.cat) {
    keys.clear();keyUntil.clear(); jump=0;vy=0;encounter.active=true;encounter.time=0;catStage=1;
    raccoon.position.copy(encounter.paw);raccoon.rotation.y=Math.PI/2;cat.position.copy(encounter.stageCat);cat.rotation.y=-Math.PI/2;
    rig.encounter(new T.Vector3(-.3,.7,8.25));
    toast('Miso arches up. You puff up. This means tiny trouble.');
  }
  updateNearest();
}
$('#action').onclick=()=>{interact();canvas.focus();};
function updateNearest() {
  if(death.active){nearest=null;$('#action').hidden=true;return;}
  const choices=inside ? [
    {x:interior.spawn.x,z:interior.spawn.z,type:'exit'},
    ...(!state.house?[{x:interior.food.x,z:interior.food.z,type:'food'}]:[])
  ] : [
    ...bins.filter(b=>!b.used).map(b=>({...b,type:'bin'})),
    {...interior.door,type:'house'},
    ...(!state.cat&&!encounter.active?[{x:cat.position.x,z:cat.position.z,type:'cat'}]:[])
  ];
  nearest=choices.sort((a,b)=>Math.hypot(a.x-raccoon.position.x,a.z-raccoon.position.z)-Math.hypot(b.x-raccoon.position.x,b.z-raccoon.position.z)).find(n=>Math.hypot(n.x-raccoon.position.x,n.z-raccoon.position.z)<1.45);
  $('#action').hidden=!nearest||paused||encounter.active;
  if(nearest)$('#action kbd').textContent=nearest.kind==='porch'?'SPACE + E':'E';
  if(nearest)$('#action span').textContent=nearest.kind==='porch'?'Snag the porch snack':{bin:'Rummage for snacks',house:'Enter the little house',food:'Eat the onigiri',exit:'Step back outside',cat:'Say hello to Miso'}[nearest.type];
  const dist=Math.hypot(cat.position.x-raccoon.position.x,cat.position.z-raccoon.position.z);
  if(started&&!discovered&&dist<1.65){discovered=true;toast('A little rustle by the koi pond… you found Miso.');}
  $('#miso-label').hidden=!discovered||dist>2.6;
  if(encounter.active){$('#miso-label').hidden=false;$('#miso-label').classList.toggle('fight-title',encounter.time<4.1);$('#miso-label').textContent=encounter.time<4.1?'FIGHT!':'LOVE! · secretly sweethearts';}
  else {$('#miso-label').classList.remove('fight-title');$('#miso-label').textContent=state.cat?'MISO · your complicated friend':'MISO · neighborhood mystery';}
}
let audio;
$('#sound').onclick=()=>{
  if(!audio){audio=new AudioContext();const gain=audio.createGain();gain.gain.value=.022;gain.connect(audio.destination);[130.81,196,261.63,329.63].forEach(f=>{const osc=audio.createOscillator(),g=audio.createGain();osc.type='sine';osc.frequency.value=f;g.gain.value=.3;osc.connect(g).connect(gain);osc.start();});}
  const on=$('#sound').getAttribute('aria-pressed')!=='true';
  if(on)audio.resume();else audio.suspend();
  $('#sound').setAttribute('aria-pressed',String(on));$('#sound').textContent=on?'Sound on ♫':'Sound off ↗';
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let last=0,t=0,debugTime=0;
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();bloom.resize(innerWidth,innerHeight);}
addEventListener('resize',resize);resize();
function held(key){return keys.has(key)||(keyUntil.get(key)||0)>performance.now();}
function movePlayer(dt){
  let dx=Number(held('ArrowRight'))-Number(held('ArrowLeft'));
  let dz=Number(held('ArrowDown'))-Number(held('ArrowUp'));
  if(encounter.active){dx=0;dz=0;}
  const dir=rig.movement(dx,dz);if(dir.lengthSq()>0)dir.normalize();
  const moving=dir.lengthSq()>0;
  if(moving){
    const nx=T.MathUtils.clamp(raccoon.position.x+dir.x*3.9*dt,-12.5,12.5),nz=T.MathUtils.clamp(raccoon.position.z+dir.z*3.9*dt,-10.8,10.8);
    if(inside){raccoon.position.x=T.MathUtils.clamp(nx,-5.46,-2.94);raccoon.position.z=T.MathUtils.clamp(nz,6.65,9.02);}else{
    if(!blocked(nx,raccoon.position.z))raccoon.position.x=nx;
    if(!blocked(raccoon.position.x,nz))raccoon.position.z=nz;}
    const a=Math.atan2(dir.x,dir.z);raccoon.rotation.y+=Math.atan2(Math.sin(a-raccoon.rotation.y),Math.cos(a-raccoon.rotation.y))*(1-Math.exp(-dt*12));
  }
  if(held('Space')&&jump===0&&!encounter.active){vy=5.5;jump=.001;keys.delete('Space');keyUntil.delete('Space');}
  if(jump>0){vy-=13*dt;jump=Math.max(0,jump+vy*dt);}
  if(!encounter.active){
    raccoon.position.y=(inside?.23:ground(raccoon.position.x,raccoon.position.z))+jump+(moving?Math.abs(Math.sin(t*14))*.04:Math.sin(t*3)*.014);
    raccoon.userData.legs.forEach((leg,i)=>{leg.position.y=.2+(moving?Math.sin(t*18+i*Math.PI)*.07:0);leg.rotation.x=0;});
  }
  raccoon.userData.tail.rotation.y=Math.sin(t*4)*.12;
  sneak=Math.max(0,sneak-dt);raccoon.scale.setScalar(sneak>0?.65+.35*Math.abs(Math.cos(sneak*3.5)):1);
}
function scratchFlash(x,z){
  const pop=document.createElement('span');pop.className='scratch-pop';pop.textContent='scratch!';$('#comic-layer').append(pop);
  comicPops.push({element:pop,position:new T.Vector3(x+(rand()-.5)*1.6,1.3+rand()*.6,z+(rand()-.5)*.8),life:.68});
  for(let i=0;i<3;i++){
    const slash=box(world,x+(i-1)*.085,1.05+i*.04,z,.025,.33,.025,'#fff0c8',1.8);slash.rotation.z=.55;effects.push({m:slash,v:new T.Vector3(.25,.3,0),life:.22});
  }
  for(let i=0;i<4;i++){const puff=sphere(world,x+(rand()-.5)*.5,.4,z+(rand()-.5)*.5,.10,'#d6c3b5',[1,.7,1]);effects.push({m:puff,v:new T.Vector3((rand()-.5)*.8,.35,(rand()-.5)*.8),life:.45});}
}
let lastSwipe=-1;
function updateMiso(dt){
  if(encounter.active){
    encounter.time+=dt;const e=encounter.time;
    const scratching=e>.85&&e<4.1;
    const phase=Math.sin((e-.85)*12),swipe=Math.floor((e-.85)*3);
    if(e<.85){raccoon.scale.set(1.06,1.08,1.06);cat.scale.set(.91,.98,.91);}
    if(scratching){
      raccoon.rotation.x=-.12;cat.rotation.x=-.12;
      raccoon.position.x=encounter.paw.x+.06+phase*.1;cat.position.x=encounter.stageCat.x-.04+phase*.1;
      raccoon.position.z=encounter.paw.z+Math.sin(e*7)*.07;cat.position.z=encounter.stageCat.z-Math.sin(e*7)*.07;
      raccoon.position.y=.24+Math.abs(phase)*.12;cat.position.y=.24+Math.abs(Math.cos((e-.85)*12))*.1;
      raccoon.userData.legs[1].position.set(-.22,.48+phase*.07,.48+phase*.08);raccoon.userData.legs[3].position.set(.22,.48-phase*.07,.48-phase*.08);cat.userData.legs[1].position.set(-.22,.48-phase*.07,.48-phase*.08);cat.userData.legs[3].position.set(.22,.48+phase*.07,.48+phase*.08);
      raccoon.userData.legs[1].rotation.x=1.4+phase*.8;raccoon.userData.legs[3].rotation.x=.7-phase*.9;
      cat.userData.legs[1].rotation.x=1.4-phase*.8;cat.userData.legs[3].rotation.x=.7+phase*.9;
      if(swipe!==lastSwipe){lastSwipe=swipe;scratchFlash(-.45,8.25);if(swipe===0)toast('Swipe! Miso scratches. Swipe! You scratch right back.');}
    }else if(e>=4.1){
      if(catStage===1){catStage=2;comicPops.forEach(p=>p.element.remove());comicPops.length=0;toast('A truce. A little head bump. Suddenly, best friends.');burst(-.3,8.25,'#ffa9b5',true);}
      raccoon.rotation.x=0;cat.rotation.x=0;raccoon.scale.setScalar(1);cat.scale.setScalar(.83);
      raccoon.position.set(encounter.paw.x+Math.min((e-4.1)*.1,.14),.24,8.3);cat.position.set(encounter.stageCat.x-Math.min((e-4.1)*.08,.09),.24,8.3);
      raccoon.rotation.z=Math.sin((e-4.1)*3)*.04;cat.rotation.z=-Math.sin((e-4.1)*3)*.06;
      for(const a of[raccoon,cat])a.userData.legs.forEach((l,i)=>{l.rotation.set(0,0,0);l.position.y=.2;l.position.z=i%2?.27:-.26;});
      if(e>5.8&&e-dt<=5.8)burst(-.45,8.25,'#ffb7c1',true);
    }
    if(e>=7.5){encounter.active=false;lastSwipe=-1;cat.rotation.z=0;raccoon.rotation.z=0;progress.complete('cat');}
  }else if(state.cat&&!inside){
    const v=new T.Vector3().subVectors(raccoon.position,cat.position);v.y=0;const dist=v.length();
    if(dist>1.3&&dist<8){v.normalize();const nx=cat.position.x+v.x*dt*1.8,nz=cat.position.z+v.z*dt*1.8;
      if(!blocked(nx,cat.position.z))cat.position.x=nx;
      if(!blocked(cat.position.x,nz))cat.position.z=nz;
      cat.rotation.y=Math.atan2(v.x,v.z);cat.userData.legs.forEach((l,i)=>l.position.y=.2+Math.sin(t*13+i*3)*.035);
    }
    cat.position.y=ground(cat.position.x,cat.position.z);
  }
  cat.userData.tail.rotation.y=Math.sin(t*2.1)*.16;
}
const ray=new T.Ray(),intersection=new T.Vector3();
function revealActors(dt){
  const actors=started?[raccoon.position.clone().add(new T.Vector3(0,.6,0))]:[];
  if(encounter.active||(discovered&&cat.position.distanceTo(raccoon.position)<6))actors.push(cat.position.clone().add(new T.Vector3(0,.55,0)));
  for(const b of buildings){
    const obscures=actors.some(p=>{ray.set(camera.position,p.clone().sub(camera.position).normalize());return ray.intersectBox(b.bounds,intersection)&&intersection.distanceTo(camera.position)<p.distanceTo(camera.position)-.3;});
    const target=(inside&&b===buildings[5])?.035:obscures?.16:1;b.opacity=T.MathUtils.lerp(b.opacity,target,1-Math.exp(-dt*9));
    if(Math.abs(b.opacity-target)<.01)b.opacity=target;
    for(const m of b.materials){const transparent=b.opacity<1;if(m.transparent!==transparent){m.transparent=transparent;m.depthWrite=!transparent;m.needsUpdate=true;}m.opacity=b.opacity;}
    b.group.traverse(m=>{if(m.isMesh)m.castShadow=b.opacity>.8;});
  }
}
function positionLabel(el,pos,offset=0){
  const v=pos.clone().project(camera);el.style.left=`${T.MathUtils.clamp((v.x*.5+.5)*innerWidth,140,innerWidth-140)}px`;el.style.top=`${T.MathUtils.clamp((-v.y*.5+.5)*innerHeight+offset,100,innerHeight-170)}px`;
}
function beginDeath(){
  if(death.active)return;
  death.active=true;death.time=0;keys.clear();keyUntil.clear();interactPending=0;nearest=null;
  clearTimeout(toastTimer);$('#toast').classList.remove('show');$('#action').hidden=true;$('#miso-label').hidden=true;$('#celebration').hidden=true;
  // Clear persisted progress immediately, so reloading cannot rescue the failed run.
  race.clearCurrent();progress.reset();results.render();completeAnnounced=false;discovered=false;
  encounter.active=false;catStage=0;catTime=0;lastSwipe=-1;
  cat.position.copy(encounter.home);cat.scale.setScalar(.83);cat.rotation.set(0,-1,0);
  cat.userData.legs.forEach((l,i)=>{l.rotation.set(0,0,0);l.position.y=.2;l.position.z=i%2?.27:-.26;});
  comicPops.forEach(p=>p.element.remove());comicPops.length=0;
  const ghost=raccoon.clone(true);ghost.userData={};
  ghost.traverse(o=>{if(!o.isMesh)return;o.castShadow=false;o.receiveShadow=false;
    const tint=m=>{const c=m.clone();c.transparent=true;c.opacity=.64;c.depthWrite=false;c.color.lerp(new T.Color('#d7fff6'),.75);if(c.emissive){c.emissive.set('#a4e9df');c.emissiveIntensity=.7;}death.materials.push(c);return c;};
    o.material=Array.isArray(o.material)?o.material.map(tint):tint(o.material);
  });
  const halo=new T.Mesh(new T.TorusGeometry(.34,.045,10,40),new T.MeshBasicMaterial({color:'#ffe39a',transparent:true,opacity:1,depthWrite:false}));
  halo.rotation.x=Math.PI/2;halo.position.set(0,1.5,.3);ghost.add(halo);death.halo=halo;
  world.add(ghost);death.ghost=ghost;raccoon.visible=false;
  $('#death-notice').hidden=false;$('#pause').disabled=true;$('#help').disabled=true;
}
function updateDeath(dt){
  death.time+=dt;const u=Math.min(death.time/3.4,1);
  death.ghost.position.y+=dt*(reduced?.22:1.4);
  if(!reduced){death.ghost.rotation.y+=dt*.35;death.halo.rotation.z=Math.sin(death.time*3)*.1;}
  const fade=1-Math.max(0,(u-.5)*2);death.materials.forEach(m=>m.opacity=.64*fade);death.halo.material.opacity=fade;
  if(u<1)return;
  world.remove(death.ghost);death.materials.forEach(m=>m.dispose());death.halo.geometry.dispose();death.halo.material.dispose();
  death.materials=[];death.ghost=null;death.halo=null;death.active=false;
  raccoon.visible=true;raccoon.scale.setScalar(1);raccoon.rotation.x=0;raccoon.rotation.z=0;
  $('#death-notice').hidden=true;$('#pause').disabled=false;$('#help').disabled=false;
  respawn();cooldown=2;race.restart();toast('Back from the great dumpster in the sky. New life, empty paws.');
}
function animate(ms){
  requestAnimationFrame(animate);const dt=Math.min((ms-last)/1000,.04);last=ms;
  if(!death.active&&!paused&&!$('#guide').open){
    t+=dt;cooldown=Math.max(0,cooldown-dt);movePlayer(dt);updateMiso(dt);interior.update(t,state.house);
    if(interactPending>0){interactPending=Math.max(0,interactPending-dt);updateNearest();if(nearest?.kind==='porch'&&canReachSnack(nearest,raccoon.position,jump))interact();}
    for(const c of cars){c.g.position.x+=c.speed*dt;if(c.g.position.x>14)c.g.position.x=-14;if(c.g.position.x< -14)c.g.position.x=14;
      if(started&&!inside&&!encounter.active&&cooldown===0&&jump<.65&&Math.abs(raccoon.position.x-c.g.position.x)<1.15&&Math.abs(raccoon.position.z-c.g.position.z)<.65){beginDeath();break;}}
    if(!reduced){detail.update(t);for(let i=0;i<pa.length;i+=3){pa[i]+=.13*dt;pa[i+1]-=.28*dt;if(pa[i+1]<0)pa[i+1]=10;if(pa[i]>14)pa[i]=-14;}pg.attributes.position.needsUpdate=true;}
    for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=dt;e.m.position.addScaledVector(e.v,dt);if(e.m.userData.billboard)e.m.quaternion.copy(camera.quaternion);if(e.life<=0){world.remove(e.m);e.m.geometry.dispose();if(e.m.userData.billboard){if(e.m.material.map)e.m.material.map.dispose();e.m.material.dispose();}effects.splice(i,1);}}
    updateNearest();
  }
  if(death.active)updateDeath(dt);
  results.tick();
  for(let i=comicPops.length-1;i>=0;i--){const p=comicPops[i];if(!paused)p.life-=dt;p.position.y+=dt*.35;positionLabel(p.element,p.position);if(p.life<=0){p.element.remove();comicPops.splice(i,1);}}
  rig.update(dt,raccoon.position,!death.active&&!paused&&!$('#guide').open);revealActors(dt);
  positionLabel($('#miso-label'),cat.position.clone().add(new T.Vector3(0,1.8,0)),-15);
  if(nearest)positionLabel($('#action'),raccoon.position.clone().add(new T.Vector3(0,1.1,0)),-20);
  debugTime+=dt;if(debugTime>.12){debugTime=0;canvas.dataset.death=String(death.active);canvas.dataset.position=JSON.stringify({x:+raccoon.position.x.toFixed(3),z:+raccoon.position.z.toFixed(3),jump:+jump.toFixed(3),inside});canvas.dataset.cat=JSON.stringify({x:+cat.position.x.toFixed(2),z:+cat.position.z.toFixed(2),encounter:encounter.active,phase:catStage});}
  bloom.render();
}
requestAnimationFrame(animate);
