import * as T from './vendor/three.module.js';
export function enrichNeighborhood({world, scene, buildings, box, sphere, cyl, label, mat, rand, halo}) {
  const decor = new T.Group(); world.add(decor);
  const steam = [], koi = [], lanterns = [];
  const stone = '#7e9d94', wood = '#795f61', jade = '#527e75', coral = '#e86c72';
  // Every storefront gets its own small story: ramen counter, balconies, plants, and pipes.
  buildings.forEach(({group:g,w,d,h}, n) => {
    for(let x of [-w/2+.16,w/2-.16]) box(g,x,h/2,d/2+.09,.10,h,.08,wood);
    box(g,0,.46,d/2+.12,w,.075,.08,wood);
    for(let x=-w/2+.15;x<w/2;x+=.19) box(g,x,.46,d/2+.16,.035,.67,.03,wood);
    const gutter=cyl(g,w/2+.08,h/2,d/2-.13,.045,h,'#6d8f8a');
    box(g,w/2+.13,.2,d/2-.13,.14,.12,.3,'#7eb0a3');
    if(h>3.5){
      box(g,0,2.1,d/2+.39,w*.72,.12,.65,'#647e7a');
      for(let x=-w*.35;x<=w*.35;x+=.22)box(g,x,2.42,d/2+.71,.035,.58,.035,'#587570');
      box(g,0,2.7,d/2+.71,w*.74,.04,.04,'#587570');
      box(g,w/2+.13,2.3,-.45,.26,.63,.9,'#b1bdb0');
      for(let z=-.8;z<-.1;z+=.1) box(g,w/2+.28,2.3,z,.025,.43,.027,'#6c827d');
    }
    // Warm doorsteps and carefully spaced stepping stones.
    for(let i=0;i<2;i++)box(g,-.25,.10+i*.075,d/2+.24-i*.1,.85-i*.1,.1,.55,'#bab7a5');
    for(const x of [-w/2+.24,w/2-.24]){
      cyl(g,x,.19,d/2+.47,.15,.31,n%2?'#ca8e80':'#83a999',.2);
      for(let i=0;i<6;i++){const a=i*1.05;const leaf=sphere(g,x+Math.cos(a)*.14,.47+rand()*.14,d/2+.47+Math.sin(a)*.12,.13,['#7ab393','#619e83','#aad3a6'][i%3],[.5,1.6,.7]);leaf.rotation.z=Math.cos(a)*.55;}
    }
    // Little rooftop tanks, aerials, and fan housings.
    if(n%2===1){cyl(g,-w*.26,h+.8,-.35,.32,.9,'#8fada2');cyl(g,-w*.26,h+1.29,-.35,.35,.09,'#6d8984');}
    cyl(g,w*.27,h+1.15,-d*.23,.021,1.45,'#6d8f89');
    box(g,w*.27,h+1.6,-d*.23,.75,.025,.025,'#6d8f89');
    box(g,w*.27,h+1.36,-d*.23,.5,.025,.025,'#6d8f89');
    // A back facade also rewards orbiting around the block.
    for(let y=1;y<h-.4;y+=1.3)for(let x=-w/2+.6;x<w/2-.2;x+=.85){box(g,x,y,-d/2-.025,.5,.6,.04,'#577a75');box(g,x,y,-d/2-.049,.36,.46,.025,'#d2cba8',.35);}
  });
  // Ramen shop: stools, bowls, chopsticks, hanging noren curtain, curling steam.
  const ramen=buildings[0].group;
  box(ramen,0,.58,2.38,2.6,.13,.55,'#9d7669');
  for(let x of [-.9,0,.9]){
    cyl(ramen,x,.25,2.85,.17,.48,wood);cyl(ramen,x,.5,2.85,.23,.09,coral);
    cyl(ramen,x,.73,2.35,.13,.16,'#d8c9b5',.2);cyl(ramen,x,.815,2.35,.17,.012,'#d79761');
    for(let i=0;i<2;i++){const stick=box(ramen,x+.03*i,.85,2.34,.025,.025,.42,'#efd1a2');stick.rotation.y=.3;}
    for(let i=0;i<3;i++){const s=sphere(ramen,x,.9+i*.23,2.35,.09,'#c9dad1',[1,1.2,1]);s.material=s.material.clone();s.material.transparent=true;s.material.opacity=.14;s.material.depthWrite=false;steam.push({m:s,x,y:.9+i*.23,z:2.35,phase:rand()*6});}
  }
  for(let x of [-.7,0,.7]){box(ramen,x,1.3,2.12,.66,.52,.025,'#798fa0');label(ramen,'麺',x,1.28,2.14,.3,.27,'#798fa0','#e7d9b9');}
  // Delicate paper lantern ribs.
  for(const {group:g,w,d} of buildings)for(let s of [-1,1]){
    for(let j=0;j<5;j++){
      const r=.18*Math.sin((j+1)/6*Math.PI);
      const ring=new T.Mesh(new T.TorusGeometry(r,.009,4,20),mat('#dc796e'));ring.rotation.x=Math.PI/2;ring.position.set(s*(w/2-.25),1.47+j*.115,d/2+.5);g.add(ring);
    }
    box(g,s*(w/2-.25),1.31,d/2+.5,.03,.18,.03,'#d79b85');
  }
  // A bicycle leaning beside the tea house.
  const bike=new T.Group();bike.position.set(-6.15,.05,5.62);decor.add(bike);
  for(let x of [-.43,.43]){const wheel=new T.Mesh(new T.TorusGeometry(.28,.032,5,24),mat('#48635f'));wheel.position.set(x,.32,0);bike.add(wheel);const hub=cyl(bike,x,.32,0,.05,.09,'#b9c5b0');hub.rotation.x=Math.PI/2;}
  function rod(p,a,b,c,r=.025){const va=new T.Vector3(...a),vb=new T.Vector3(...b),v=vb.clone().sub(va);const m=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),mat(c));m.position.copy(va.add(vb).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());p.add(m);return m;}
  for(const [a,b]of[[[-.43,.32,0],[-.1,.7,0]],[[-.1,.7,0],[.17,.32,0]],[[.17,.32,0],[-.43,.32,0]],[[-.1,.7,0],[.35,.72,0]],[[.35,.72,0],[.17,.32,0]],[[.43,.32,0],[.3,.91,0]]])rod(bike,a,b,'#eaa8a2');
  box(bike,-.1,.75,0,.24,.05,.15,wood);box(bike,.29,.92,0,.08,.04,.32,'#b9c5b0');box(bike,.5,.77,0,.29,.22,.27,'#b8ab89');
  // Layered paving, recessed drains, and painted utility covers.
  for(let z of [-1.66,3.7])for(let x=-12.6;x<12.7;x+=.58)box(decor,x,.125,z,.54,.025,.48,'#93a79a');
  for(let x of [-8,-1.6,7.8]){cyl(decor,x,.099,1,.33,.025,'#4b666b');for(let j=-2;j<=2;j++)box(decor,x,.118,1+j*.085,.4,.012,.018,'#74918c');}
  for(let x of [-10,0,9])for(let j=0;j<7;j++)box(decor,x+j*.055,.25,3.28,.025,.015,.14,'#456667');
  // Irregular rain puddles catch turquoise and coral signs in their surface.
  const puddleMat=new T.MeshPhysicalMaterial({color:'#496b72',metalness:.45,roughness:.12,transparent:true,opacity:.72,clearcoat:1});
  for(const [x,z,sx,sz]of[[-7,-.4,1.2,.28],[5.5,-.7,1.5,.26],[-1.5,2.7,.8,.21],[8.5,2.7,1.1,.17]]){
    const p=new T.Mesh(new T.CircleGeometry(1,40),puddleMat);p.rotation.x=-Math.PI/2;p.position.set(x,.10,z);p.scale.set(sx,sz,1);decor.add(p);
    for(let i=0;i<6;i++)box(decor,x+(rand()-.5)*sx,.106,z+(rand()-.5)*sz,.05+rand()*.12,.007,.015,i%2?'#a9dcca':'#d69b9d',.4);
  }
  // Pocket garden at the end of the lane: an open stage for a small friendship.
  box(decor,.65,.13,8.75,5.3,.22,4.9,'#809f92');
  for(let x=-1.8;x<=3.1;x+=.53)for(let z=6.6;z<=10.9;z+=.52)box(decor,x,.253,z,.49,.026,.48,(Math.floor((x+z)*10)%3)?'#98ad9d':'#9eb3a6');
  for(let x of [-1.95,3.3]){box(decor,x,.3,8.5,.14,.25,4.8,'#78968a');}
  // Koi pond placed beside, rather than between, the animals and the viewer.
  const pond=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshPhysicalMaterial({color:'#377f7c',metalness:.25,roughness:.16,clearcoat:1}));pond.rotation.x=-Math.PI/2;pond.position.set(2.15,.28,9.3);pond.scale.set(.74,1.08,1);decor.add(pond);
  for(let i=0;i<22;i++){let a=i/22*Math.PI*2;sphere(decor,2.15+Math.cos(a)*.82,.29,9.3+Math.sin(a)*1.14,.17,'#a7b5a4',[1,.52,1]);}
  for(let i=0;i<3;i++){const fish=new T.Group();sphere(fish,0,0,0,.12,i%2?'#f9d3aa':'#f18a74',[.55,.25,1.6]);sphere(fish,0,0,-.2,.06,'#e7c7a9',[1.2,.2,1]);fish.position.y=.303;world.add(fish);koi.push({g:fish,phase:i*2.1});}
  for(let i=0;i<4;i++){const leaf=new T.Mesh(new T.CircleGeometry(.14,16),mat('#a2bd88'));leaf.rotation.x=-Math.PI/2;leaf.position.set(2.4+rand()*.1,.31,8.75+i*.2);decor.add(leaf);}
  // Miso's hiding place is low enough to see the entire scratch-and-cuddle sequence.
  box(decor,-1.12,.45,9.75,.75,.4,.56,'#b3997b');box(decor,-1.12,.68,9.75,.82,.06,.62,'#d0b191');
  label(decor,'みそ',-1.12,.46,10.04,.48,.22,'#b3997b','#5d6960');
  cyl(decor,.5,.31,9.25,.2,.09,'#d98f8c');cyl(decor,.5,.365,9.25,.16,.02,'#b8d9cd');
  for(let i=0;i<8;i++){let x=-.3+Math.sin(i*.8)*.15,z=5.7+i*.34;for(let s of [-1,1]){const paw=sphere(decor,x+s*.13,.274,z,.045,'#567e73',[1,.12,1.4]);for(let j=0;j<3;j++)sphere(decor,x+s*.13+(j-1)*.04,.274,z-.07,.022,'#567e73',[1,.15,1]);}}
  // Small bamboo screen, moss, red maple, and garden lanterns frame the courtyard.
  for(let x=-1.8;x<3.3;x+=.17)cyl(decor,x,.65,11,.028,.8,'#8e9c7e');box(decor,.65,.55,11,5.3,.04,.04,'#70866f');box(decor,.65,.93,11,5.3,.04,.04,'#70866f');
  for(const [x,z]of[[-1.55,7],[2.9,7.1],[-1.55,10.65]]){
    box(decor,x,.35,z,.36,.18,.36,'#718e80');box(decor,x,.59,z,.16,.4,.16,'#879b86');box(decor,x,.83,z,.27,.24,.27,'#ffe0a3',1.5);box(decor,x,1,z,.46,.11,.46,'#5f7f70');halo(x,.85,z,'#ffb99a',1.8);
  }
  const maple=new T.Group();maple.position.set(3.1,.22,10.6);decor.add(maple);cyl(maple,0,.7,0,.055,1.4,'#8d7069');for(let i=0;i<12;i++){let a=i*2.4,r=rand()*.55;sphere(maple,Math.cos(a)*r,1.4+rand()*.5,Math.sin(a)*r,.3,['#c76e79','#e19a92','#c8828e'][i%3],[1,.5,1]);}
  // Food crates, paper menus, little bottles, and laundry in the back lane.
  for(let i=0;i<3;i++){box(decor,-9.6+i*.5,.35,-2.5,.42,.5,.42,'#ac8a6e');for(let j=0;j<4;j++)sphere(decor,-9.75+i*.5+(j%2)*.2,.66,-2.6+Math.floor(j/2)*.2,.09,j%2?'#e5c18b':'#d2937c');}
  for(let i=0;i<5;i++){const cloth=box(decor,-1.6+i*.4,3.5,-7.5,.3,.5,.025,['#b4c9bb','#e1aaa8','#c4b2cc'][i%3]);cloth.rotation.z=(rand()-.5)*.1;}
  // Blooming cherry clusters: many small petal faces, one instanced draw call.
  const blossoms=new T.InstancedMesh(new T.SphereGeometry(.10,5,4),mat('#f3bcc8'),600);const dummy=new T.Object3D();
  const treeSites=[[-11,-8,1.2],[-11.3,4.6,1],[10.9,7.7,1.2],[5,4.5,.8],[-4,-9,1.15],[10.8,-.4,.9]];
  for(let i=0;i<600;i++){let [x,z,s]=treeSites[i%6],a=rand()*6.28,r=Math.sqrt(rand())*1.42*s;dummy.position.set(x+Math.cos(a)*r,2.8*s+rand()*.7*s,z+Math.sin(a)*r);dummy.scale.set(1,.35,1);dummy.rotation.set(rand(),rand(),rand());dummy.updateMatrix();blossoms.setMatrixAt(i,dummy.matrix);blossoms.setColorAt(i,new T.Color(['#f1bbc9','#ed9eaf','#f9c8c5'][i%3]));}world.add(blossoms);
  // Colored light gives the neighborhood depth while keeping its pastel palette.
  const teal=new T.PointLight('#55e6d1',25,12,2);teal.position.set(6,3,-2);scene.add(teal);
  const rose=new T.PointLight('#ff8d83',20,10,2);rose.position.set(-7,2.5,-2);scene.add(rose);
  const rim=new T.DirectionalLight('#a8c4f6',1.1);rim.position.set(8,14,-15);scene.add(rim);
  return {decor, update(t){for(const s of steam){s.m.position.y=s.y+((t*.18+s.phase)% .8);s.m.position.x=s.x+Math.sin(t+s.phase)*.04;s.m.material.opacity=.12*(1-((t*.18+s.phase)%.8)/.8);}for(const f of koi){let a=t*.23+f.phase;f.g.position.set(2.15+Math.cos(a)*.45,.305,9.3+Math.sin(a)*.72);f.g.rotation.y=-a+Math.PI/2;}}};
}

// Bake fixed parts by material, keeping every building independently fadeable.
export function batchStatic(group) {
  group.updateMatrixWorld(true);
  const inverse=new T.Matrix4().copy(group.matrixWorld).invert(), batches=new Map(), originals=[];
  group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return;const key=o.material.uuid;if(!batches.has(key))batches.set(key,{material:o.material,meshes:[]});batches.get(key).meshes.push(o);originals.push(o);});
  for(const {material,meshes}of batches.values()){
    const parts=meshes.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));return g;});
    const g=new T.BufferGeometry();
    for(const name of ['position','normal','uv']){const first=parts[0].getAttribute(name);if(!first)continue;const total=parts.reduce((sum,p)=>sum+p.getAttribute(name).array.length,0),array=new Float32Array(total);let offset=0;for(const p of parts){array.set(p.getAttribute(name).array,offset);offset+=p.getAttribute(name).array.length;}g.setAttribute(name,new T.BufferAttribute(array,first.itemSize));}
    const mesh=new T.Mesh(g,material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);parts.forEach(p=>p.dispose());
  }
  originals.forEach(m=>{m.removeFromParent();m.geometry.dispose();});
}
