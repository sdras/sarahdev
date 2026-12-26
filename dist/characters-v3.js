import * as T from './vendor/three.module.js';
export function detailCharacters({raccoon,cat,cars,box,sphere,cyl,mat,label}){
  function rod(p,a,b,color,r=.008){const v1=new T.Vector3(...a),v2=new T.Vector3(...b),dir=v2.clone().sub(v1);const m=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),5),mat(color));m.position.copy(v1.add(v2).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());p.add(m);return m;}
  cars.forEach(({g,speed},index)=>{
    // A miniature kei car: glass, wipers, mirrors, chrome, wheel hubs, and roof luggage.
    box(g,-.12,1.105,0,.72,.035,.65,index?'#a0d6c2':'#e6bec4');
    const front=box(g,.365,.87,0,.035,.29,.57,'#79a7b0');front.rotation.z=.14;
    const rear=box(g,-.565,.87,0,.035,.27,.57,'#527986');rear.rotation.z=-.11;
    for(let s of[-1,1]){
      box(g,-.13,.86,s*.372,.035,.35,.035,index?'#78b4a6':'#cc9aab');
      box(g,-.32,.72,s*.415,.16,.032,.04,'#c3cbc2');
      box(g,.3,.8,s*.49,.16,.09,.12,index?'#8bc5b0':'#d6a4b5');
      box(g,.29,.815,s*.553,.11,.06,.015,'#9abbbf');
      box(g,0,.36,s*.418,1.3,.065,.045,'#697e82');
      box(g,-.83,.49,s*.27,.035,.13,.15,'#f37873',1.6);
      for(let x of[-.5,.5]){
        const hub=cyl(g,x,.25,s*.492,.11,.016,'#b9c4ba');hub.rotation.x=Math.PI/2;
        const cap=cyl(g,x,.25,s*.505,.045,.02,'#6b9291');cap.rotation.x=Math.PI/2;
      }
    }
    box(g,.88,.3,0,.08,.12,.79,'#71878a');box(g,-.87,.3,0,.065,.1,.78,'#71878a');
    box(g,.897,.43,0,.02,.12,.3,'#354e57');
    for(let z=-.11;z<=.11;z+=.055)box(g,.912,.43,z,.013,.08,.013,'#9caca9');
    box(g,-.905,.4,0,.015,.09,.2,'#e1d4b0');
    for(let z of[-.16,.16]){let wiper=box(g,.39,.79,z,.018,.018,.2,'#526c72');wiper.rotation.x=.3;}
    if(index===0){for(let z of[-.24,.24])box(g,-.12,1.16,z,.85,.05,.025,'#71908c');box(g,-.2,1.32,0,.48,.26,.44,'#bfa286');box(g,-.2,1.32,.23,.04,.28,.02,'#6f8e82');box(g,-.2,1.32,-.23,.04,.28,.02,'#6f8e82');}
  });
}

export function createMiso({sphere,cyl,mat}){
  const g=new T.Group(),fur='#d6a782',cream='#f3d8b4';
  sphere(g,0,.52,-.03,.35,fur,[.72,.88,1.22]);
  sphere(g,0,.75,.26,.23,fur,[.82,1.15,.85]);
  sphere(g,0,.88,.44,.27,fur,[1,.9,.83]);
  sphere(g,0,.57,.30,.18,cream,[.85,1.1,.5]);
  for(const side of[-1,1]){
    const ear=new T.Mesh(new T.ConeGeometry(.145,.32,3),mat(fur));ear.position.set(side*.18,1.13,.43);ear.rotation.y=Math.PI;ear.rotation.z=side*-.17;g.add(ear);
    const inner=new T.Mesh(new T.ConeGeometry(.085,.21,3),mat('#e4aaa1'));inner.position.set(side*.18,1.14,.495);inner.rotation.y=Math.PI;inner.rotation.z=side*-.17;g.add(inner);
    sphere(g,side*.12,.902,.647,.081,'#e7cba6',[1.10,.83,.30]);
    sphere(g,side*.12,.902,.669,.062,'#aecb8e',[1,.94,.27]);
    sphere(g,side*.12,.905,.687,.030,'#293e38',[.62,1.38,.30]);
    sphere(g,side*.12-.017,.929,.698,.013,'#fff7e3',[1,1,.48]);
    sphere(g,side*.12+.014,.884,.698,.0055,'#e5f0cd',[1,1,.45]);
    sphere(g,side*.075,.765,.64,.09,cream,[1,.7,.75]);
    for(let i=0;i<3;i++){
      const curve=new T.CatmullRomCurve3([new T.Vector3(side*.12,.775,.66),new T.Vector3(side*.26,.77+i*.026,.67),new T.Vector3(side*.4,.72+i*.052,.65)]);
      g.add(new T.Mesh(new T.TubeGeometry(curve,7,.005,3,false),mat('#e7d9ba')));
    }
  }
  const nose=new T.Mesh(new T.ConeGeometry(.041,.045,3),mat('#c78282'));nose.rotation.z=Math.PI;nose.rotation.x=Math.PI/2;nose.position.set(0,.805,.71);g.add(nose);
  const legs=[];for(const x of[-.22,.22])for(const z of[-.26,.27]){const leg=sphere(g,x,.2,z,.11,fur,[.7,1.5,.85]);sphere(leg,0,-.065,.03,.07,cream,[1,.5,1]);legs.push(leg);}
  const tail=new T.Group();tail.position.set(0,.53,-.36);g.add(tail);
  const curve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.08,.18,-.22),new T.Vector3(.16,.5,-.4),new T.Vector3(.08,.81,-.47),new T.Vector3(-.1,.87,-.4)]);
  const tailMesh=new T.Mesh(new T.TubeGeometry(curve,30,.064,8,false),mat(fur));tailMesh.castShadow=true;tail.add(tailMesh);sphere(tail,-.1,.87,-.4,.064,fur);
  const collar=new T.Mesh(new T.TorusGeometry(.205,.023,5,24),mat('#70bba5'));collar.rotation.x=Math.PI/2;collar.position.set(0,.66,.25);g.add(collar);sphere(g,0,.50,.47,.044,'#e6bd74');
  g.userData={legs,tail};return g;
}

// Sculpted miniature: a soft silhouette with crisp, readable raccoon markings.
export function createRaccoon({mat}){
  const g=new T.Group(),fur='#929d99',cream='#e0dfce',mask='#34464a',silver='#aeb7ac';
  const geometry=new T.SphereGeometry(1,20,14);
  function ell(parent,x,y,z,size,color,scale=[1,1,1]){
    const mesh=new T.Mesh(geometry,mat(color));mesh.position.set(x,y,z);mesh.scale.set(scale[0]*size,scale[1]*size,scale[2]*size);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  function thread(parent,points,color,r=.004){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(curve,10,r,4,false),mat(color));parent.add(m);return m;}
  ell(g,0,.53,-.04,.42,fur,[.84,.88,1.24]);
  ell(g,0,.57,.30,.23,cream,[.86,1.1,.46]);
  ell(g,0,.80,.36,.32,fur,[1.04,.98,.91]);
  // Pale cheek ruffs frame a dark mask without turning the face into a flat stripe.
  for(const side of[-1,1]){
    ell(g,side*.225,.735,.49,.16,silver,[.98,.87,.83]);
    for(let i=0;i<3;i++){const tuft=ell(g,side*(.285+i*.018),.78-i*.047,.45,.072,i%2?cream:silver,[1.12,.42,.8]);tuft.rotation.z=side*(.3+i*.12);}
    ell(g,side*.225,1.045,.34,.145,cream,[.89,1.1,.48]);
    ell(g,side*.225,1.052,.373,.111,mask,[.92,1.02,.43]);
    ell(g,side*.225,1.059,.411,.065,'#b6948d',[.87,.93,.22]);
    const patch=ell(g,side*.156,.825,.606,.146,mask,[1.2,.65,.31]);patch.rotation.z=side*.20;
    const brow=ell(g,side*.14,.914,.583,.13,cream,[1.1,.25,.35]);brow.rotation.z=side*.13;
    ell(g,side*.135,.845,.652,.066,'#192f34',[1,.96,.49]);
    ell(g,side*.135,.844,.680,.045,'#a4875c',[1,.97,.30]);
    ell(g,side*.135,.849,.695,.031,'#172d32',[.94,1,.30]);
    ell(g,side*.135-.016,.869,.709,.013,'#fff6df',[1,1,.48]);
    ell(g,side*.135+.014,.833,.708,.0055,'#e9d9b8',[1,1,.45]);
    ell(g,side*.085,.696,.647,.112,cream,[1,.69,1.07]);
    for(let i=0;i<3;i++)ell(g,side*(.105+i*.024),.709-(i%2)*.019,.735,.008,'#6e7c76');
    for(let i=0;i<3;i++)thread(g,[[side*.14,.704,.718],[side*.30,.70+i*.025,.73],[side*(.41+i*.025),.66+i*.053,.69]],'#d7d5c0');
    thread(g,[[0,.666,.765],[side*.045,.646,.738],[side*.082,.66,.718]],'#5a6660',.005);
  }
  ell(g,0,.90,.603,.08,silver,[.63,1.35,.45]);
  ell(g,0,.714,.753,.08,cream,[.87,.67,.88]);
  const nose=ell(g,0,.735,.809,.047,'#26393d',[1.18,.7,.62]);
  ell(g,-.014,.75,.827,.012,'#9faaa1',[1,.42,.45]);
  // Slight shoulder and haunch layering, rather than scattered fur dots.
  for(const side of[-1,1])for(let i=0;i<3;i++){
    const tuft=ell(g,side*(.28+i*.015),.64-i*.075,-.16,.115,i===1?silver:fur,[.36,.48,1.35]);tuft.rotation.z=side*.24;
  }
  const legs=[];
  for(const x of[-.22,.22])for(const z of[-.26,.27]){
    const leg=new T.Group();leg.position.set(x,.2,z);g.add(leg);
    ell(leg,0,.035,0,.12,mask,[.72,1.15,.84]);
    ell(leg,0,-.065,.045,.105,mask,[.9,.53,1.2]);
    for(let i=0;i<4;i++){
      ell(leg,(i-1.5)*.039,-.075,.116,.029,'#455750',[.64,.63,1.24]);
      ell(leg,(i-1.5)*.039,-.075,.148,.014,'#a7afa0',[.5,.4,1]);
    }
    legs.push(leg);
  }
  // One continuous, tapered tail with curved rings and a rounded tip.
  const tail=new T.Group();tail.position.set(0,.49,-.36);g.add(tail);
  const pos=[],colors=[],indices=[],rings=49,sides=16;
  for(let i=0;i<rings;i++){
    const u=i/(rings-1),radius=.162*Math.pow(Math.sin(Math.PI*(.10+.90*u)),.55)+.004;
    const c=new T.Color(Math.floor(u*7)%2?'#455653':'#aeb5a8');
    for(let j=0;j<=sides;j++){
      const a=j/sides*Math.PI*2;pos.push(Math.cos(a)*radius,.10*u+.22*u*u+Math.sin(a)*radius,-u*.91);
      colors.push(c.r,c.g,c.b);
      if(i<rings-1&&j<sides){const k=i*(sides+1)+j;indices.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1);}
    }
  }
  const tailGeo=new T.BufferGeometry();tailGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));tailGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));tailGeo.setIndex(indices);tailGeo.computeVertexNormals();
  const tailMesh=new T.Mesh(tailGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.96}));tailMesh.castShadow=true;tail.add(tailMesh);
  // A small folded coral neckerchief, with a seam and a softly rounded knot.
  const scarf=new T.Mesh(new T.TorusGeometry(.225,.043,8,32),mat('#bb7770'));scarf.rotation.x=Math.PI/2;scarf.position.set(0,.55,.27);scarf.scale.set(1,.7,1);g.add(scarf);
  const cloth=new T.BufferGeometry();cloth.setAttribute('position',new T.Float32BufferAttribute([-.19,.52,.43,.19,.52,.43,.045,.32,.44],3));cloth.computeVertexNormals();
  const clothMat=mat('#d99386').clone();clothMat.side=T.DoubleSide;const fold=new T.Mesh(cloth,clothMat);g.add(fold);
  thread(g,[[-.16,.50,.444],[.035,.35,.451],[.16,.50,.444]],'#e5b0a0',.004);
  ell(g,.235,.55,.29,.066,'#e1a092',[1,.8,.9]);
  const end=ell(g,.26,.44,.26,.09,'#cb887e',[.6,1.35,.35]);end.rotation.z=-.35;
  g.userData={legs,tail};return g;
}
