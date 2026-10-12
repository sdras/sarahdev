import * as T from './vendor/three.module.js';
export function createInterior({world,box,sphere,cyl,label,mat}){
  const group=new T.Group();group.position.set(-4.2,0,7.8);world.add(group);
  // This interior remains opaque when the outer shell fades away.
  box(group,0,.12,0,2.95,.17,2.75,'#8b8071');
  for(let x=-1.23;x<1.4;x+=.89)for(let z=-.93;z<1.4;z+=1.28){box(group,x,.216,z,.84,.025,1.2,'#b7b68f');box(group,x-.41,.235,z,.028,.01,1.2,'#647d6d');}
  // A shoji screen and warm low furniture, arranged around a walkable center.
  box(group,0,1.05,-1.39,2.94,1.9,.07,'#c9c5a8');
  for(let x=-1.35;x<1.5;x+=.45)box(group,x,1.04,-1.34,.035,1.83,.03,'#827d67');
  for(let y=.4;y<2;y+=.38)box(group,0,y,-1.33,2.9,.03,.03,'#827d67');
  box(group,.78,.57,-.45,.8,.11,.67,'#a77d66');
  for(let x of[.48,1.07])for(let z of[-.68,-.21])box(group,x,.37,z,.055,.34,.055,'#806857');
  const cushion=sphere(group,.7,.27,.35,.36,'#d28f92',[1,.23,.85]);
  box(group,-1.1,.55,-.83,.48,.68,.62,'#7d7561');
  for(let i=0;i<3;i++)box(group,-1.1,.43+i*.2,-.48,.35,.11,.04,['#d1ac93','#91aaa0','#c6bda0'][i]);
  cyl(group,-1.05,.99,-.8,.09,.22,'#a9bab0',.05);sphere(group,-1.04,1.22,-.8,.12,'#8aad87',[1,.7,1]);
  const lamp=new T.Mesh(new T.SphereGeometry(.22,14,12),new T.MeshStandardMaterial({color:'#ffe8b5',emissive:'#ffd29a',emissiveIntensity:1.6}));lamp.position.set(-1,.77,.88);group.add(lamp);cyl(group,-1,.45,.88,.028,.5,'#9b8b70');
  const light=new T.PointLight('#ffb87c',3,4);light.position.set(-1,1,.8);group.add(light);
  cyl(group,.78,.642,-.45,.23,.035,'#d0ddc3');
  const snack=new T.Group();snack.position.set(.78,.75,-.45);group.add(snack);
  // A rounded triangular onigiri with its little nori wrapper.
  const shape=new T.Shape();shape.moveTo(-.15,-.07);shape.quadraticCurveTo(-.23,-.05,-.14,.1);shape.lineTo(-.04,.24);shape.quadraticCurveTo(0,.3,.07,.2);shape.lineTo(.19,-.02);shape.quadraticCurveTo(.22,-.08,.12,-.09);shape.closePath();
  const rice=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:2,steps:1}),mat('#f2e5c6',.2));snack.add(rice);box(snack,.025,-.005,.145,.15,.16,.025,'#415c48');
  label(group,'いただきます',.76,1.16,-1.28,.85,.24,'#c9c5a8','#6c7767');
  return {group,snack,door:{x:-4.45,z:9.9},spawn:new T.Vector3(-4.45,.23,8.75),food:new T.Vector3(-3.42,.23,7.35),exit:new T.Vector3(-4.45,0,10.1),update(t,eaten){snack.visible=!eaten;snack.position.y=.76+Math.sin(t*2)*.045;snack.rotation.y=Math.sin(t*.7)*.12;}};
}
