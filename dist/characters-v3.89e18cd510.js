import * as T from './vendor/three.module.js';
export function detailCharacters({raccoon,cat,cars,box,sphere,cyl,mat,label}){
  function rod(p,a,b,color,r=.008){const v1=new T.Vector3(...a),v2=new T.Vector3(...b),dir=v2.clone().sub(v1);const m=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),5),mat(color));m.position.copy(v1.add(v2).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());p.add(m);return m;}
  for(const [animal,isCat]of[[raccoon,false],[cat,true]]){
    // Cream cheeks, tiny whiskers, eye glints, nose, brows, and soft fur markings.
    sphere(animal,0,.55,.34,.22,isCat?'#f5d8b5':'#d8ddcf',[.78,1.45,.4]);
    for(let s of[-1,1]){
      sphere(animal,s*.16,.66,.69,.105,isCat?'#f5d8b5':'#dce1d5',[1,.73,.7]);
      sphere(animal,s*.148,.856,.704,.012,'#ffffff');
      const brow=box(animal,s*.16,.942,.55,.16,.038,.05,isCat?'#b4886e':'#657779');brow.rotation.z=s*.15;
      for(let i=0;i<3;i++)rod(animal,[s*.2,.68,.68],[s*(.37+i*.04),.64+i*.05,.68-i*.015],'#d1d3bc');
      for(let z of[-.26,.27])for(let i=0;i<3;i++)sphere(animal,s*.22+(i-1)*.04,.105,z+.09,.029,isCat?'#d6a884':'#586b6a',[.6,.6,1.1]);
      for(let i=0;i<3;i++){const patch=sphere(animal,s*.3,.58+i*.075,-.17,.10,isCat?'#b9896d':'#81918e',[.35,.24,1.4]);patch.rotation.z=s*.3;}
      rod(animal,[s*.055,.61,.74],[s*.11,.59,.70],'#8e8776',.006);
    }
    sphere(animal,.012,.713,.836,.014,'#b5a59b');
    if(isCat){
      const collar=new T.Mesh(new T.TorusGeometry(.25,.025,5,24),mat('#74bca8'));collar.rotation.x=Math.PI/2;collar.position.set(0,.67,.25);animal.add(collar);
      sphere(animal,0,.52,.52,.055,'#e9bc70');
      for(let i=0;i<3;i++){const stripe=box(animal,(i-1)*.085,.99,.5,.035,.06,.06,'#b18469');stripe.rotation.z=(i-1)*-.18;}
    }else{
      const scarf=box(animal,.3,.45,.2,.12,.28,.1,'#dc8d86');scarf.rotation.z=-.35;
      sphere(animal,.26,.54,.28,.09,'#eea098');
      sphere(animal,0,.91,-.05,.13,'#bbc3b7',[1.3,.35,1.8]);
    }
  }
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
