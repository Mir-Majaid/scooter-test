/* Bao's pictures (baov-*.webp): the same 3D Bao as on the scooter, standing in ten poses. src/bao-stills.py builds and saves them */
import {Bao} from './bao3d.src.js';
import {Vector3,Group,Mesh,SphereGeometry,CylinderGeometry,CapsuleGeometry,LatheGeometry,TorusGeometry,ExtrudeGeometry,BoxGeometry,Shape,Path,Vector2,MeshPhysicalMaterial,Color} from 'three';
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z),PI=Math.PI,phys=(color,o={})=>new MeshPhysicalMaterial(Object.assign({color,roughness:.4,metalness:0},o));
const cv=document.createElement('canvas');const b=new Bao(false,cv,2);b.r.setPixelRatio(1);
const add=(p,g,m)=>{const o=new Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
b.floor.visible=false;
b.lightG.visible=false;const scooter=[...b.chas.children.filter(o=>o!==b.root&&!b.boxes.includes(o)),b.wr.G,b.wf.G],T=b.turn,B=b.body;
/* things to hold */
const gold=phys('#ffb81c',{metalness:.7,roughness:.2,clearcoat:.8}),wood=phys('#6b3a22',{roughness:.5,clearcoat:.4}),steel=phys('#aebac2',{metalness:.85,roughness:.32});
const cup=new Group();{const p=[[.001,.0],[.1,.02],[.2,.1],[.3,.3],[.34,.56],[.36,.6],[.33,.6],[.3,.5],[.001,.45]].map(q=>new Vector2(...q));add(cup,new LatheGeometry(p,60),gold);const st=add(cup,new CylinderGeometry(.045,.07,.16,30),gold);st.position.y=-.07;const f=add(cup,new CylinderGeometry(.14,.17,.05,36),gold);f.position.y=-.17;const w=add(cup,new CylinderGeometry(.2,.22,.13,40),wood);w.position.y=-.26;
  [-1,1].forEach(k=>{const h=add(cup,new TorusGeometry(.13,.028,14,40),gold);h.position.set(.39*k,.36,0);h.scale.y=1.15});const s=new Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,q=i%2?.05:.115;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();const t=add(cup,new ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.008}),phys('#fffdf5',{roughness:.25}));t.position.set(0,.34,.31);t.rotation.x=.16}
const wrench=new Group();{const s=new Shape();s.moveTo(-.075,-.85);s.quadraticCurveTo(0,-.93,.075,-.85);s.lineTo(.085,.1);s.bezierCurveTo(.3,.18,.32,.5,.17,.66);s.lineTo(.09,.62);s.lineTo(.09,.38);s.lineTo(0,.31);s.lineTo(-.09,.38);s.lineTo(-.09,.62);s.lineTo(-.17,.66);s.bezierCurveTo(-.32,.5,-.3,.18,-.085,.1);s.closePath();const h=new Path();h.absarc(0,-.78,.03,0,2*PI);s.holes.push(h);const g=new ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:4,curveSegments:24});g.translate(0,0,-.045);add(wrench,g,steel)}
const thumb=add(new Group(),new CapsuleGeometry(.07,.16,10,20),b.bunMat).parent;thumb.children[0].position.y=.2;
const ink=phys('#2a1a14',{roughness:.2,clearcoat:1}),brows=[-1,1].map(k=>{const q=add(B,new CapsuleGeometry(.02,.13,8,14),ink);const z=.955*Math.sqrt(1-.09-.03);q.position.set(.3*k,.125,z+.0);q.rotation.set(0,.3*k,PI/2-.34*k);return q});
const frown=add(B,new TorusGeometry(.075,.018,12,28,PI*.86),ink);frown.position.set(0,-.27,.925);frown.rotation.set(.32,0,PI*.07);
const oh=add(B,new SphereGeometry(.062,24,18),phys('#8d1f1b',{roughness:.3}));oh.position.set(0,-.23,.93);oh.scale.z=.35;
const drop=add(B,new SphereGeometry(.085,28,22),phys('#49b6f2',{roughness:.05,clearcoat:1,transparent:true,opacity:.92}));{const p=drop.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>0){const k=1-Math.pow(y/.085,1.3)*.92;p.setXYZ(i,p.getX(i)*k,y*2.1,p.getZ(i)*k)}}drop.geometry.computeVertexNormals()}drop.position.set(.66,.0,.79);
[cup,wrench,thumb].forEach(o=>T.add(o));
const hip=[V(-1.18,.52,.42),V(1.18,.52,.42)];
const POSE={
  hi:{L:[-1.5,1.95,.2],R:[1.34,.5,.42],lean:-.03},
  ok:{L:[-1.24,.52,.5],R:[1.34,.98,.45],eR:1,thumb:1,yaw:.12,lean:.03},
  yes:{L:[-1.46,2.02,.15],R:[1.46,2.02,.15],eL:1,eR:1,hop:.12,mh:1.2,yaw:.05,lean:-.03},
  cup:{L:[-1.5,1.9,.2],R:[1.5,1.15,.45],eL:1,eR:1,cup:1,mh:1.1},
  fix:{L:[-1.2,1.02,.62],R:[1.32,.45,.42],wrench:1},
  think:{L:[-1.1,.5,.7],R:[.62,.62,1.32],oh:1,look:.02,yaw:.16,lean:.06,nod:-.04,bend:.6},
  no2:{L:[-1.18,.42,.55],R:[1.16,1.42,.7],sad:1,yaw:.16,lean:.05,nod:-.03,hy:.1},
  ride:{ride:1,yaw:.78,by:-.62},
  /* from the side, for the films: three moments of the turning wheels (five holes in a wheel, so 1/5 turn is one round) */
  side0:{ride:1,yaw:PI/2,by:-.72,side:1,roll:0},side1:{ride:1,yaw:PI/2,by:-.72,side:1,roll:2*PI/15},side2:{ride:1,yaw:PI/2,by:-.72,side:1,roll:4*PI/15},
  go:{ride:1,yaw:1.0,by:-.8,eL:1,eR:1,mh:1.15},
  win:{ride:1,beside:1,yaw:.86,by:-.8,eL:1,eR:1,L:[-1.42,1.95,.2],R:[1.42,1.95,.2],mh:1.2}};
window.shot=(name,W=1500,H=1500)=>{const f=POSE[name],on=!!f.ride;b.size(W,H);b.reset('light');
  /* start from the riding pose, then move him by hand */
  const base={x:0,yaw:on?f.yaw:0,by:on?f.by:f.yaw||0,pitch:f.pitch||0,up:0,eL:f.eL||0,eR:f.eR||0,wide:1.04,mw:1.1,mh:f.mh||1.05,nod:0,lamp:0,steer:on&&!f.side?-.18:0,L:f.L?[1,f.L]:0,R:f.R?[1,f.R]:0};b.ride_still=()=>base;b.v='still';b.props();b.sign.visible=b.thumb.visible=false;b.sp={};b.pv=null;b.noLegs=!on||!!f.beside||!!f.up;b.root.scale.setScalar(on?.7:1);for(let i=0;i<4;i++){b.pose(0,0);b.scene.updateMatrixWorld(true)}
  scooter.forEach(o=>{o.visible=on});b.root.scale.setScalar(on?.7:1);if(!on){b.root.position.set(0,0,0);b.jump.position.y=f.hop||0;b.jump.rotation.set(0,0,-(f.lean||0));b.feet.forEach((o,i)=>{o.position.set(.36*(i?1:-1),.14,.16);o.rotation.x=0});b.shG.position.set(0,-.008,0);b.shG.rotation.y=PI/2;b.sh.scale.set(.86,.42,1)}else{if(f.beside){b.root.position.set(-1.25,0,.75);b.feet.forEach((o,i)=>{o.position.set(.36*(i?1:-1),.14,.16);o.rotation.x=0});[f.L,f.R].forEach((h,i)=>b.setArm(b.arms[i],V(...h),.34))}b.jump.position.y=(f.up||0)/.7;if(f.up)b.feet.forEach((o,i)=>{o.position.set(.34*(i?1:-1),.02,.3);o.rotation.x=.4})}
  b.helmet.position.y=1.29+(f.hy||0);b.helmet.rotation.x=(f.nod||0);b.hair.visible=!!f.sad;b.setTuft(0);
  brows.forEach(o=>o.visible=!!f.sad);frown.visible=drop.visible=!!f.sad;oh.visible=!!f.oh;b.mouth.visible=!f.sad&&!f.oh;cup.visible=!!f.cup;wrench.visible=!!f.wrench;thumb.visible=!!f.thumb;
  b.scene.updateMatrixWorld(true);if(!on){[f.L,f.R].forEach((h,i)=>b.setArm(b.arms[i],V(...h),f.bend||.34));if(f.cup){cup.position.set(1.52,1.62,.47);cup.rotation.set(.05,0,-.06)}if(f.wrench){wrench.position.set(-1.24,1.5,.72);wrench.rotation.set(0,.2,.14)}if(f.thumb){thumb.position.set(...f.R);thumb.rotation.set(0,0,-.05)}}
  if(on){b.cam.position.set(0,3.05,12.6);b.cam.lookAt(0,1.75+(f.up?.4:0)+(f.pitch?.35:0),0);b.cam.fov=21+(f.up?4:0)+(f.pitch?4:0)}else{b.cam.position.set(0,1.7,10.4);b.cam.lookAt(0,1.14,0);b.cam.fov=f.cup?25:f.wrench?22:20}b.cam.updateProjectionMatrix();
  if(f.side){b.cam.position.set(0,1.9,30);b.cam.lookAt(0,1.6,0);b.cam.fov=9;b.cam.updateProjectionMatrix();b.wr.r.rotation.x=b.wf.r.rotation.x=f.roll}
  b.scene.updateMatrixWorld(true);const a=b.anchor.getWorldPosition(V());b.tails.forEach((r,k)=>{r.p.forEach((p,i)=>{p.copy(a).add(V(-.05*i-.02*k,-.1*i,.03));r.q[i].copy(p)})});for(let i=0;i<160;i++)b.cloth(1/120);b.draw();return cv.toDataURL('image/png')};
window.READY=1;
/* one moment of the moving 3D scenes, to look at them */
window.scene=(v,t,W=700)=>{b.floor.visible=true;scooter.forEach(o=>{o.visible=true});[...brows,frown,drop,oh,cup,wrench,thumb].forEach(o=>o.visible=false);b.mouth.visible=true;b.root.scale.setScalar(.7);b.cam.fov=24;b.w=0;b.size(W,Math.round(W*.86));b.reset(v);while(b.t<t)b.step(1/120);b.draw();return cv.toDataURL('image/png')};
