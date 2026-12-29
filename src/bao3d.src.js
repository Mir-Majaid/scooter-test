import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,SphereGeometry,LatheGeometry,TorusGeometry,CylinderGeometry,CapsuleGeometry,ShapeGeometry,ExtrudeGeometry,PlaneGeometry,BufferGeometry,BufferAttribute,Shape,Path,Vector2,Vector3,Quaternion,Color,MeshPhysicalMaterial,MeshStandardMaterial,MeshBasicMaterial,DirectionalLight,HemisphereLight,PMREMGenerator,CanvasTexture,SRGBColorSpace,NeutralToneMapping,PCFShadowMap,DoubleSide,BackSide,BoxGeometry,ShadowMaterial,ShaderChunk} from 'three';

const ASP=.86,SC=.7;
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
/* easing */
const E={io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,o:t=>1-Math.pow(1-t,3),i:t=>t*t*t,l:t=>t,s:t=>t*t*(3-2*t),
  back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  spring:t=>t>=1?1:1-Math.exp(-6*t)*Math.cos(13*t)};
/* track: [[time,value,ease-into-this-key]...]; value is a number or an array */
function K(t,k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i],u=(E[b[2]||'io'])((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?a[1].map((v,j)=>mix(v,b[1][j],u)):mix(a[1],b[1],u)}return k[k.length-1][1]}

const A=1.0,BY=1.0,C=.95;                       // body half-sizes
const front=(x,y,o=0)=>{const z=C*Math.sqrt(Math.max(0,1-x*x/(A*A)-y*y/(BY*BY)));const n=V(x/(A*A),y/(BY*BY),z/(C*C)).normalize();return V(x,y,z).addScaledVector(n,o)};
function onBody(shape,ox,oy,off,seg=18){const g=new ShapeGeometry(shape,seg),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=front(p.getX(i)+ox,p.getY(i)+oy,off);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
/* filled patch with interior points so that it follows the curve of the body */
function patch(rx,ry,ox,oy,off,n=20){const pos=[],uv=[],ix=[];for(let r=0;r<=6;r++)for(let a=0;a<=n;a++){const q=r/6,t=a/n*2*PI,v=front(ox+Math.cos(t)*rx*q,oy+Math.sin(t)*ry*q,off);pos.push(v.x,v.y,v.z);uv.push(.5+Math.cos(t)*q/2,.5+Math.sin(t)*q/2)}
  for(let r=0;r<6;r++)for(let a=0;a<n;a++){const i=r*(n+1)+a,j=i+n+1;ix.push(i,j,i+1,i+1,j,j+1)}
  const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3));g.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2));g.setIndex(ix);g.computeVertexNormals();return g}
function radial(stops,s=128){const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);stops.forEach(([o,k])=>g.addColorStop(o,k));x.fillStyle=g;x.fillRect(0,0,s,s);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
const phys=(color,o={})=>new MeshPhysicalMaterial(Object.assign({color,roughness:.4,metalness:0,envMapIntensity:1},o));

class Bao{
  constructor(slow,cv,dpr){
    const r=this.r=new WebGLRenderer({canvas:cv||undefined,antialias:true,alpha:true,powerPreference:'high-performance'});
    r.setPixelRatio(Math.min(2.5,Math.max(2,dpr||self.devicePixelRatio||1)));r.setClearColor(0,0);r.toneMapping=NeutralToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;
    this.cv=r.domElement;if(!cv){this.cv.className='bao3d';this.cv.setAttribute('aria-hidden','true')}this.cv.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(this.raf);if(one===this)one=null});
    this.scene=new Scene();this.cam=new PerspectiveCamera(24,1,.1,60);
    this.v='brake';if(slow)return;this.lights();this.build();this.hairNow();this.size(320,350);
  }
  size(w,h){if(this.w===w&&this.h===h)return;this.w=w;this.h=h;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.position.set(0,2.95,12.6);this.cam.lookAt(0,1.98,0);this.cam.updateProjectionMatrix()}
  lights(){
    /* soft-box studio for the reflections */
    const s=new Scene(),box=(c,i,x,y,z,w,h)=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:new Color(c).multiplyScalar(i),side:DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
    s.add(new Mesh(new SphereGeometry(20,24,16),new MeshBasicMaterial({color:new Color('#cfd9e2').multiplyScalar(.62),side:BackSide})));
    box('#ffffff',6.5,-5,7,6,5,3.4);box('#fff1dc',3,7,3,4,2.4,6);box('#dbeeff',3.4,-8,1,-3,3,7);box('#ffffff',2.6,3,8,-6,8,2);box('#f3e3cf',.9,0,-8,2,14,10);
    const p=new PMREMGenerator(this.r);this.scene.environment=p.fromScene(s,.025).texture;this.scene.environmentIntensity=.78;p.dispose();
    const k=new DirectionalLight('#fff6e8',2.5);k.position.set(-3.4,7.2,5.6);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-3.6,right:3.6,top:4,bottom:-3.6,near:1,far:22});k.shadow.radius=5;k.shadow.bias=-.0006;k.shadow.normalBias=.03;k.target.position.set(0,1.2,0);this.scene.add(k,k.target);
    const rim=new DirectionalLight('#cfe8ff',1.5);rim.position.set(4.5,4,-5);this.scene.add(rim);
    this.scene.add(new HemisphereLight('#ffffff','#ffcf98',.5));
  }
  build(){
    const add=(p,g,m,sh=true)=>{const o=new Mesh(g,m);o.castShadow=sh;o.receiveShadow=sh;p.add(o);return o};
    this.ride=new Group();this.scene.add(this.ride);this.tilt=new Group();this.ride.add(this.tilt);this.chas=new Group();this.tilt.add(this.chas);
    this.root=new Group();this.chas.add(this.root);this.root.scale.setScalar(SC);
    this.jump=new Group();this.root.add(this.jump);              // height, squash and lean
    this.turn=new Group();this.jump.add(this.turn);              // the real turn
    const T=this.turn,bun='#fff0da';
    /* body: a steamed bun with folded pleats on top */
    const g=new SphereGeometry(1,96,72),p=g.attributes.position;
    for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const th=Math.atan2(z,x),h=cl((y-.45)/.55),q=E.s(h);
      const pl=Math.pow(Math.abs(Math.sin(4.5*th+h*2.6)),.8);let rr=1-.17*q*(1-pl)*(h<.97?1:0);const pin=E.s(cl((h-.8)/.2));
      let yy=y*BY+.055*pin-.05*q*(1-pl);if(y<-.62)yy=-.62*BY+(y+.62)*BY*.55;
      p.setXYZ(i,x*A*rr,yy,z*C*rr)}
    g.computeVertexNormals();
    this.bunMat=phys(bun,{roughness:.42,clearcoat:.35,clearcoatRoughness:.32,sheen:.35,sheenColor:new Color('#ffd9ab'),sheenRoughness:.5,emissive:new Color('#ff9d4a'),emissiveIntensity:.045});
    this.body=new Group();T.add(this.body);this.body.position.y=1.0;add(this.body,g,this.bunMat);
    const B=this.body;
    /* face */
    const ink=phys('#2a1a14',{roughness:.12,clearcoat:1,clearcoatRoughness:.05});
    this.eyes=[-1,1].map(s=>{const G=new Group(),c=front(.3*s,-.03,0);G.position.copy(c);G.lookAt(c.clone().multiplyScalar(2).setY(-.06));B.add(G);
      const open=new Group();G.add(open);const e=add(open,new SphereGeometry(.112,28,22),ink,false);e.scale.set(.86,1.12,.42);
      const w=new MeshBasicMaterial({color:'#fff'}),a=add(open,new SphereGeometry(.036,14,12),w,false);a.position.set(-.028,.05,.043);a.scale.z=.4;const b=add(open,new SphereGeometry(.016,10,8),w,false);b.position.set(.033,-.045,.045);b.scale.z=.4;
      const arc=new Mesh(new TorusGeometry(.1,.0235,12,28,PI*.94),ink);arc.rotation.z=PI*.03;arc.position.set(0,-.05,.022);G.add(arc);
      return{G,open,arc}});
    const blush=new MeshBasicMaterial({map:radial([[0,'rgba(255,120,110,.62)'],[.55,'rgba(255,130,115,.36)'],[1,'rgba(255,140,120,0)']]),transparent:true,depthWrite:false});
    [-1,1].forEach(s=>add(B,patch(.17,.115,.53*s,-.2,.012),blush,false));
    const ms=new Shape();ms.moveTo(-.135,0);ms.quadraticCurveTo(0,-.03,.135,0);ms.bezierCurveTo(.13,-.12,.07,-.175,0,-.175);ms.bezierCurveTo(-.07,-.175,-.13,-.12,-.135,0);
    this.mouth=new Group();this.mouth.position.copy(front(0,-.17,0));B.add(this.mouth);
    const mk=(sh,off,m)=>{const q=onBody(sh,0,-.17,off);q.translate(-this.mouth.position.x,-this.mouth.position.y,-this.mouth.position.z);return add(this.mouth,q,m,false)};
    mk(ms,.012,phys('#8d1f1b',{roughness:.35}));
    const tg=new Shape();tg.moveTo(-.082,-.115);tg.bezierCurveTo(-.05,-.075,.05,-.075,.082,-.115);tg.bezierCurveTo(.05,-.17,-.05,-.17,-.082,-.115);mk(tg,.018,phys('#ff7d78',{roughness:.3,clearcoat:.6}));
    /* scarf */
    const red=this.red=phys('#f0382f',{roughness:.72,sheen:1,sheenColor:new Color('#ff9a86'),sheenRoughness:.4,side:DoubleSide});
    const pr=[];for(let i=0;i<=24;i++){const a=i/24*2*PI;pr.push(new Vector2(.905+Math.cos(a)*.1,Math.sin(a)*.135))}
    const sc=new LatheGeometry(pr,72),sp=sc.attributes.position;for(let i=0;i<sp.count;i++){const a=Math.atan2(sp.getZ(i),sp.getX(i)),k=1+.014*Math.sin(a*7+sp.getY(i)*14);sp.setXYZ(i,sp.getX(i)*k,sp.getY(i)+.022*Math.sin(a*2+.6),sp.getZ(i)*k*.96)}sc.computeVertexNormals();
    this.scarf=add(B,sc,red);this.scarf.position.y=-.5;
    const kn=add(B,new SphereGeometry(.15,24,18),red);kn.position.set(-.8,-.5,.5);kn.scale.set(1,.95,.8);this.anchor=kn;
    this.tails=[this.ribbon(7,.15,.15),this.ribbon(6,.145,.125)];
    /* feet */
    this.feet=[-1,1].map(s=>{const f=add(T,new SphereGeometry(.25,32,24),this.bunMat);f.scale.set(1,.62,1.2);f.position.set(.36*s,.14,.16);return f});
    /* arms: soft bending tubes with a round hand */
    this.arms=[-1,1].map(s=>this.arm(s));
    this.hairNow=()=>this.buildHair(add);this.buildHelmet(add);this.buildScooter(add);
    /* soft contact shadow */
    this.shadowMat=new MeshBasicMaterial({map:radial([[0,'rgba(30,38,48,.42)'],[.3,'rgba(30,38,48,.27)'],[.6,'rgba(30,38,48,.08)'],[.85,'rgba(30,38,48,.015)'],[1,'rgba(30,38,48,0)']],256),transparent:true,depthWrite:false});
    this.sh=new Mesh(new PlaneGeometry(2.3,4.3),this.shadowMat);this.sh.rotation.x=-PI/2;this.shG=new Group();this.shG.add(this.sh);this.scene.add(this.shG);
    const fl=new Mesh(new PlaneGeometry(40,60),new ShadowMaterial({color:'#2a3440',opacity:.13,depthWrite:false}));fl.rotation.x=-PI/2;fl.position.y=-.012;fl.receiveShadow=true;this.scene.add(fl);
    const pfT=radial([[0,'rgba(158,170,182,.75)'],[.45,'rgba(158,170,182,.42)'],[.8,'rgba(158,170,182,.07)'],[1,'rgba(158,170,182,0)']]);this.puffs=[...Array(22)].map(()=>{const m=new Mesh(new PlaneGeometry(.62,.62),new MeshBasicMaterial({map:pfT,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));m.visible=false;this.scene.add(m);return{m,a:9,v:V()}});
  }
  ribbon(n,w,seg){const M=(n-1)*5+1,g=new BufferGeometry(),C=8;g.setAttribute('position',new BufferAttribute(new Float32Array(M*C*3),3));const ix=[];for(let i=0;i<M-1;i++)for(let j=0;j<C;j++){const a=i*C+j,b=i*C+(j+1)%C;ix.push(a,b,a+C,a+C,b,b+C)}const e=(M-1)*C;for(let j=1;j<C-1;j++)ix.push(e,e+j,e+j+1);g.setIndex(ix);
    const m=new Mesh(g,this.red);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.scene.add(m);return{n,w,seg,m,M,C,p:[...Array(n)].map(()=>V()),q:[...Array(n)].map(()=>V())}}
  arm(s){const R=16,L=14,g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array((L+1)*(R+1)*3),3));const ix=[];for(let i=0;i<L;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+R+1;ix.push(a,a+1,b,b,a+1,b+1)}g.setIndex(ix);
    const m=new Mesh(g,this.bunMat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.turn.add(m);const h=new Mesh(new SphereGeometry(.185,32,24),this.bunMat);h.castShadow=h.receiveShadow=true;this.turn.add(h);
    return{s,g,m,h,R,L,hand:V(1.3*s,.7,.2)}}
  setArm(a,hand,bend=.25){const s=a.s,o=V(.8*s,.8,.1),d=hand.clone().sub(o),mid=o.clone().addScaledVector(d,.5).add(V(.55*s*bend,-.55*bend,.25*bend)),p=a.g.attributes.position,{R,L}=a,c=V(),t=V(),n=V(),b=V(),up=V(0,0,1);
    for(let i=0;i<=L;i++){const u=i/L,w=1-u;c.set(0,0,0).addScaledVector(o,w*w).addScaledVector(mid,2*w*u).addScaledVector(hand,u*u);t.set(0,0,0).addScaledVector(mid.clone().sub(o),2*w).addScaledVector(hand.clone().sub(mid),2*u).normalize();n.crossVectors(up,t).normalize();b.crossVectors(t,n);const r=mix(.165,.128,E.s(u));
      for(let j=0;j<=R;j++){const q=j/R*2*PI;p.setXYZ(i*(R+1)+j,c.x+(n.x*Math.cos(q)+b.x*Math.sin(q))*r,c.y+(n.y*Math.cos(q)+b.y*Math.sin(q))*r,c.z+(n.z*Math.cos(q)+b.z*Math.sin(q))*r)}}
    p.needsUpdate=true;a.g.computeVertexNormals();a.h.position.copy(hand);a.h.quaternion.setFromUnitVectors(V(0,1,0),t);a.hand.copy(hand)}
  /* hair: a dark close cap and about 5000 fine strands in clumps, swept to one side. The strands at the crown lie flat under the helmet
     and spring up when it comes off. Everything ends above the rim, so with the helmet on nothing shows */
  buildHair(add){
    const H=this.hair=new Group();this.body.add(H);let sd=20261;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*rnd(),gs=()=>(rnd()+rnd()+rnd())/1.5-1;
    const at=(th,ph,o=0)=>{const x=Math.sin(th)*Math.cos(ph),y=Math.sin(ph),z=Math.cos(th)*Math.cos(ph),n=V(x/A,y/BY,z/C).normalize();return V(x*A,y*BY,z*C).addScaledVector(n,o)};
    /* cap: the dark depth between the strands */
    const R=20,N=120,pos=[],ix=[];for(let r=0;r<=R;r++)for(let i=0;i<=N;i++){const q=r/R,th=i/N*2*PI,f=E.s(cl((Math.cos(th)+.15)/1.0)),lo=mix(.25,.47,f)+.035*Math.sin(th*11+1),v=at(th,mix(PI/2,lo,q),.062*(1-Math.pow(q,6))-.02*Math.pow(q,6));pos.push(v.x,v.y,v.z)}
    for(let r=0;r<R;r++)for(let i=0;i<N;i++){const a=r*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}
    const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3));g.setIndex(ix);g.computeVertexNormals();add(H,g,phys('#1d0f08',{roughness:.85}));
    const m=this.hairMat=phys('#ffffff',{vertexColors:true,roughness:.4,anisotropy:.8,side:DoubleSide,envMapIntensity:.7,specularIntensity:.62,specularColor:new Color('#e0ac80')});
    /* flat strands seen from behind keep their own light, otherwise they sparkle */
    m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>',ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
    const cols=['#1f130d','#2e1c13','#40291c','#523626','#684735'].map(c=>new Color(c)),c0=new Color();
    const set=()=>({p:[],n:[],t:[],c:[],i:[]});
    /* one strand: a thin ribbon that lies on the hair, a little rounded, darker at the root */
    const strand=(o,P,w,tone,L,out)=>{const b0=o.p.length/3,up=V(),t=V(),b=V();c0.copy(cols[Math.min(4,Math.floor(tone))]).lerp(cols[Math.min(4,Math.floor(tone)+1)],tone%1);
      for(let i=0;i<=L;i++){const u=i/L,q=P(u);t.copy(P(Math.min(1,u+.05))).sub(P(Math.max(0,u-.05))).normalize();up.copy(out(q));b.crossVectors(t,up).normalize();up.crossVectors(b,t).normalize();const k=w*(u<.12?.55+u*3.75:Math.pow(1-(u-.12)/.88,.55)+.04),sh=mix(.62,1.12,E.s(cl(u*1.5)));
        for(const e of[-1,1]){o.p.push(q.x+b.x*k*e,q.y+b.y*k*e,q.z+b.z*k*e);const nx=up.x+b.x*.4*e,ny=up.y+b.y*.4*e,nz=up.z+b.z*.4*e,l=Math.hypot(nx,ny,nz);o.n.push(nx/l,ny/l,nz/l);o.t.push(b.x,b.y,b.z,1);o.c.push(c0.r*sh,c0.g*sh,c0.b*sh)}
        if(i<L){const a=b0+i*2;o.i.push(a,a+2,a+1,a+1,a+2,a+3)}}};
    const mesh=(o,par,sh)=>{const g=new BufferGeometry(),f=(k,n)=>new BufferAttribute(new Float32Array(o[k]),n);g.setAttribute('position',f('p',3));g.setAttribute('normal',f('n',3));g.setAttribute('tangent',f('t',4));g.setAttribute('color',f('c',3));g.setIndex(o.i);const q=add(par,g,m);q.castShadow=sh;return q};
    const outB=q=>V(q.x,q.y*1.02,q.z).normalize();
    /* where a strand with its tip at angle b starts: in front it comes over from a side parting, at the back straight from the crown */
    const root=b=>{const f=E.s(cl((Math.cos(b)+.35)/1.2));return[mix(b,-.52+.36*b,f),mix(1.3,1.2,f)]};
    const low=b=>{const f=E.s(cl((Math.cos(b)+.1)/1.0));return mix(.19,.215,f)};
    const hs=set();
    for(let lay=0;lay<3;lay++){const nc=[52,46,34][lay];
      for(let k=0;k<nc;k++){const bc=-PI+2*PI*(k+rr(-.55,.55)+lay*.37)/nc,tone=cl(1.6+lay*.45+gs()*.85,0,3.9),len=low(bc)+[.0,.04,.15][lay]+Math.pow(rnd(),1.6)*.19-.025,curl=rr(-.16,.16),lift=rr(-.012,.026),ns=[30,30,26][lay],wd=2*PI/nc;
        for(let j=0;j<ns;j++){const off=gs()*.95,b=bc+off*wd,[a0,h0]=root(b),stray=rnd()<.05,u0=lay<2?rr(0,.42):rr(.0,.25),tip=len+Math.abs(off)*.07+rr(-.02,.045),bt=mix(b,bc,stray?.1:.72)+curl*.6,o1=.066+lay*.017+lift+rr(-.005,.007)+(stray?.02:0),wv=rr(-.02,.02),ph=rr(0,6);
          strand(hs,u=>{const v=mix(u0,1,u),e=Math.pow(v,1.2),th=mix(mix(a0,b,e),mix(a0,bt,e),Math.pow(v,2.5))+wv*Math.sin(v*5+ph)*v,h=mix(h0,tip,v);return at(th,h,mix(.05,o1,E.s(cl(u*4)))+[.05,.075,.095][lay]*Math.sin(PI*Math.pow(v,.85))-(.03-.01*lay)*Math.pow(v,5))},rr(.0085,.0145),cl(tone+gs()*.7+(stray?.5:0),0,3.99),lay?9:10,outB)}}}
    mesh(hs,H,false);
    /* crown: longer clumps that rise and fall over to the side and to the front */
    const T=this.tuft=new Group();H.add(T);T.position.set(-.2,.97,-.04);const ts=set();
    for(let k=0;k<40;k++){const a=k*2.4,ra=.02+.34*Math.sqrt(k/40),x0=Math.cos(a)*ra,z0=Math.sin(a)*ra,dir=.35+Math.sin(a)*.55+Math.cos(a)*-.25+gs()*.45,far=rr(.34,.6)*(1-ra*.6),up=rr(.2,.36)*(1-ra*1.0),tone=cl(1.7+gs()*1,0,3.9),bend=rr(1.9,2.6);
      for(let j=0;j<26;j++){const ox=gs()*.06,oz=gs()*.06,fly=rnd()<.06,l=rr(.75,1.1),d=dir+gs()*(fly?.6:.14),y0=.0-.5*ra*ra,uu=up*rr(.8,1.15)*(fly?1.35:1);
        strand(ts,u=>{const q=1.25-.95*u,f=far*l*Math.pow(u,1.15);return V(x0+ox*q+Math.cos(d)*f,y0-.03+uu*Math.sin(u*bend)/.95-.12*f*f*2,z0+oz*q+Math.sin(d)*f)},rr(.0085,.014),cl(tone+gs()*.7,0,3.99),10,q=>V(q.x*.6,1,q.z*.6+.35).normalize())}}
    mesh(ts,T,false);
    this.setTuft(0)}
  setTuft(k){this.tuft.scale.set(mix(.8,1,k),Math.max(.2,mix(.26,1,k)),mix(.8,1,k));this.tuft.rotation.z=.12*(1-k)}
  buildHelmet(add){
    const H=this.helmet=new Group();this.turn.add(H);
    const pts=[];for(let i=0;i<=40;i++){const a=i/40*PI/2;pts.push(new Vector2(Math.max(.0001,Math.sin(a)*1.13),Math.cos(a)*1.06))}pts.push(new Vector2(1.125,-.1));pts.reverse();
    const paint=phys('#35b002',{roughness:.2,clearcoat:1,clearcoatRoughness:.04});
    /* painted racing stripe, sharp at any size */
    paint.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>','#include <color_fragment>\nfloat ax=abs(vP.x),fw=fwidth(vP.x)*.9;vec3 wh=vec3(.98),rd=vec3(.78,.02,.015);diffuseColor.rgb=mix(diffuseColor.rgb,wh,1.-smoothstep(.235-fw,.235+fw,ax));diffuseColor.rgb=mix(diffuseColor.rgb,rd,1.-smoothstep(.135-fw,.135+fw,ax));')};
    const dome=add(H,new LatheGeometry(pts,96),paint);dome.scale.z=.97;
    const inn=new Mesh(new LatheGeometry(pts.map(v=>new Vector2(v.x*.955,v.y*.955)),64),phys('#2c3238',{roughness:.95,side:BackSide}));H.add(inn);inn.scale.z=.97;
    const pad=add(H,new TorusGeometry(1.06,.065,18,90),phys('#23282d',{roughness:.8}));pad.rotation.x=PI/2;pad.position.y=-.1;pad.scale.set(1,.97,1);
    const rim=add(H,new TorusGeometry(1.135,.062,20,110),phys('#2c8f04',{roughness:.25,clearcoat:1,clearcoatRoughness:.08}));rim.rotation.x=PI/2;rim.position.y=-.06;rim.scale.set(1,.97,1);
    /* goggles, strap and star */
    const dk=phys('#1f252b',{roughness:.35,clearcoat:.7}),chrome=phys('#e9eef2',{metalness:1,roughness:.14});
    const st=[];for(let i=0;i<=12;i++){const y=-.06+i/12*.12;st.push(new Vector2(1.135-Math.abs(y)*.12+(i%12?0:-.03),y))}
    const GG=this.gog=new Group();H.add(GG);const strap=add(GG,new LatheGeometry(st,96),phys('#2a3138',{roughness:.7,side:DoubleSide}));
    this.strap=strap;const gl=this.gl=new Group();GG.add(gl);gl.position.set(0,.31,1.02);gl.rotation.x=-.2;
    [-1,1].forEach(s=>{const q=new Group();q.position.set(.262*s,0,0);q.rotation.y=.2*s;gl.add(q);const cup=add(q,new CylinderGeometry(.232,.262,.17,48),dk);cup.rotation.x=PI/2;cup.position.z=.03;add(q,new TorusGeometry(.222,.034,18,56),chrome).position.z=.118;
      const l=add(q,new SphereGeometry(.21,40,28),this.lens=this.lens||phys('#0a86e0',{roughness:.06,metalness:.35,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.5,emissive:new Color('#0a66b0'),emissiveIntensity:.25}));l.scale.z=.36;l.position.z=.112});
    const br=add(gl,new CapsuleGeometry(.036,.09,8,16),chrome);br.rotation.z=PI/2;br.position.set(0,.02,.09);
    const ss=new Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,q=i%2?.09:.2;ss[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}ss.closePath();
    const star=add(H,new ExtrudeGeometry(ss,{depth:.03,bevelEnabled:true,bevelSize:.02,bevelThickness:.022,bevelSegments:4}),phys('#ffc21a',{metalness:.55,roughness:.22,clearcoat:.8}));const sd=V(.76,.62,.62).normalize(),sv=V(sd.x*1.12,sd.y*1.05,sd.z*1.09);star.position.copy(sv);star.lookAt(sv.clone().multiplyScalar(2));star.scale.setScalar(.92);
  }
  /* a small Taiwan-style scooter. z is forward, y is up, the ground is y=0 */
  buildScooter(add){
    const S=this.chas,Y=phys('#ffc814',{roughness:.22,clearcoat:1,clearcoatRoughness:.04}),W=phys('#fffaf0',{roughness:.28,clearcoat:1,clearcoatRoughness:.08}),D=phys('#23282e',{roughness:.6,clearcoat:.25}),ch=phys('#eef2f5',{metalness:1,roughness:.15}),ST=phys('#5a3524',{roughness:.5,clearcoat:.35,sheen:.6,sheenColor:new Color('#c98a62')});
    const side=(pts,w,bev,m,par=S)=>{const h=new Shape();h.moveTo(...pts[0]);pts.slice(1).forEach(p=>p.length==2?h.lineTo(...p):h.bezierCurveTo(...p));h.closePath();const g=new ExtrudeGeometry(h,{depth:w,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:10,curveSegments:28});g.translate(0,0,-w/2);g.rotateY(-PI/2);return add(par,g,m)};
    /* rear body, floor, seat */
    side([[-.12,.52],[-.5,.42,-.62,.8,-.88,.8],[-1.12,.8,-1.2,.62,-1.26,.62],[-1.42,.7,-1.46,.86,-1.36,.93],[-1.1,1.0,-.4,.98,-.1,.9],[-.02,.8,-.04,.62,-.12,.52]],.4,.15,Y);
    side([[-.3,.4],[.62,.4],[.72,.42,.72,.46,.62,.47],[-.3,.47]],.62,.045,D);side([[-.36,.34],[.6,.34],[.6,.36],[-.36,.36]],.68,.04,W);
    side([[-1.3,1.08],[-1.32,1.14,-1.2,1.2,-1.0,1.17],[-.7,1.1,-.4,1.12,-.16,1.15],[-.04,1.15,-.04,1.08,-.14,1.06]],.4,.1,ST);
    /* front shield */
    const sh=new Shape();sh.moveTo(-.2,0);sh.bezierCurveTo(-.4,.08,-.44,.3,-.42,.5);sh.bezierCurveTo(-.4,.72,-.3,.86,-.14,.9);sh.lineTo(.14,.9);sh.bezierCurveTo(.3,.86,.4,.72,.42,.5);sh.bezierCurveTo(.44,.3,.4,.08,.2,0);sh.closePath();
    const sg=new ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.05,bevelThickness:.045,bevelSegments:8,curveSegments:24}),sp=sg.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,sp.getZ(i)-sp.getX(i)*sp.getX(i)*.75);sg.computeVertexNormals();
    const shield=add(S,sg,Y);shield.position.set(0,.4,.72);shield.rotation.x=-.2;const inn=add(S,sg.clone(),W);inn.scale.set(.86,.88,.7);inn.position.set(0,.46,.665);inn.rotation.x=-.2;
    const nose=add(S,new CapsuleGeometry(.115,.6,12,28),W);nose.position.set(0,.86,.79);nose.rotation.x=-.2;nose.scale.z=.8;
    [-1,1].forEach(k=>{const q=add(S,new SphereGeometry(.06,20,16),phys('#ff8a00',{roughness:.15,clearcoat:1,emissive:new Color('#ff6a00'),emissiveIntensity:.25}));q.position.set(.3*k,1.02,.72);q.scale.set(1.2,.8,.7)});
    /* tail: light, number plate, exhaust */
    this.tail=phys('#e5140c',{roughness:.12,clearcoat:1,emissive:new Color('#ff1208'),emissiveIntensity:.35});const tl=add(S,new CapsuleGeometry(.055,.2,10,20),this.tail);tl.rotation.z=PI/2;tl.position.set(0,.86,-1.55);
    const pc=document.createElement('canvas');pc.width=256;pc.height=128;const x=pc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);x.strokeStyle='#1d2329';x.lineWidth=8;x.strokeRect(8,8,240,112);x.fillStyle='#1d2329';x.font='900 58px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('BAO·88',128,68);const pt=new CanvasTexture(pc);pt.colorSpace=SRGBColorSpace;const pl=add(S,new BoxGeometry(.34,.17,.015),[D,D,D,D,D,new MeshStandardMaterial({map:pt,roughness:.4})]);pl.position.set(0,.66,-1.5);pl.rotation.x=.25;
    const ex=add(S,new CapsuleGeometry(.085,.5,12,24),ch);ex.rotation.x=PI/2-.12;ex.position.set(-.4,.36,-.95);const et=add(S,new CylinderGeometry(.05,.05,.06,20),D);et.rotation.x=PI/2-.12;et.position.set(-.4,.4,-1.29);
    /* wheels */
    const wheel=(z)=>{const G=new Group();G.position.set(0,.4,z);this.tilt.add(G);const r=new Group();G.add(r);const T=add(r,new TorusGeometry(.285,.118,22,60),phys('#1c2024',{roughness:.82}));T.rotation.y=PI/2;const d=add(r,new CylinderGeometry(.2,.2,.1,48),W);d.rotation.z=PI/2;const rr=add(r,new TorusGeometry(.2,.026,14,52),ch);rr.rotation.y=PI/2;rr.scale.z=2.6;
      for(let i=0;i<5;i++)[-1,1].forEach(k=>{const h=add(r,new CylinderGeometry(.036,.036,.012,18),D);h.rotation.z=PI/2;const a=i/5*2*PI;h.position.set(.052*k,Math.cos(a)*.115,Math.sin(a)*.115)});const hb=add(r,new CylinderGeometry(.05,.05,.17,24),ch);hb.rotation.z=PI/2;return{G,r}};
    this.wr=wheel(-.88);this.wf=wheel(1.0);
    const fg=new TorusGeometry(.36,.16,18,40,PI*.86),fen=add(this.wf.G,fg,Y);fen.rotation.set(0,-PI/2,0);fen.rotation.x=0;fg.rotateZ(PI*.1);fen.scale.set(1,1,.95);
    [-1,1].forEach(k=>{const f=add(this.wf.G,new CapsuleGeometry(.036,.42,8,16),ch);f.position.set(.17*k,.2,-.06);f.rotation.x=-.28});
    /* handlebar */
    const H=this.bar=new Group();S.add(H);H.position.set(0,1.3,.62);H.rotation.x=-.2;const pod=add(H,new SphereGeometry(.2,40,28),Y);pod.scale.set(1.25,.8,1);
    const hr=add(H,new TorusGeometry(.135,.026,16,48),ch);hr.position.set(0,.01,.165);this.lampM=phys('#fff7d8',{roughness:.05,clearcoat:1,emissive:new Color('#ffe9a0'),emissiveIntensity:.55});const lp=add(H,new SphereGeometry(.128,32,24),this.lampM);lp.position.set(0,.01,.15);lp.scale.z=.55;
    this.halo=new Mesh(new PlaneGeometry(1.7,1.7),new MeshBasicMaterial({map:radial([[0,'rgba(255,226,120,.95)'],[.18,'rgba(255,214,90,.55)'],[.5,'rgba(255,205,70,.14)'],[1,'rgba(255,200,60,0)']],256),transparent:true,depthWrite:false,toneMapped:false}));this.scene.add(this.halo);this.halo.visible=false;
    this.mir=[];this.grip=[-1,1].map(k=>{const mm=new Group();H.add(mm);this.mir.push(mm);const b=add(H,new CylinderGeometry(.032,.032,.4,18),ch);b.rotation.z=PI/2+.16*k;b.position.set(.36*k,.06,-.03);const g=add(H,new CapsuleGeometry(.062,.17,10,20),D);g.rotation.z=PI/2+.16*k;g.position.set(.6*k,.1,-.05);const st=add(mm,new CylinderGeometry(.015,.015,.2,12),ch);st.position.set(.72*k,.17,.04);st.rotation.z=-.5*k;const m=add(mm,new SphereGeometry(.095,28,20),D);m.scale.set(1,.8,.35);m.position.set(.77*k,.27,.05);const mg=add(mm,new SphereGeometry(.08,24,18),ch);mg.scale.set(1,.78,.2);mg.position.set(.77*k,.27,.012);return V(.62*k,.1,-.05)});
  }
  spring(n,target,k,c,dt){const s=this.sp[n]||(this.sp[n]={x:0,v:0});s.v+=(k*(target-s.x)-c*s.v)*dt;s.x+=s.v*dt;return s.x}
  hit(n,v){(this.sp[n]||(this.sp[n]={x:0,v:0})).v+=v}
  reset(v){this.v=v;this.t={brake:.2,wheelie:.22,jump:.04}[v];this.sp={};this.pv=null;this.roll=0;this.seed=7;this.fired=0;this.puffs.forEach(p=>{p.a=9;p.m.visible=false});this.pose(this.t,0);this.scene.updateMatrixWorld(true);const a=this.anchor.getWorldPosition(V());this.tails.forEach((r,k)=>r.p.forEach((p,i)=>{p.copy(a).add(V(-.08*i-.03*k,-.03*i,-.02));r.q[i].copy(p)}));for(let i=0;i<30;i++)this.cloth(1/120);this.skin()}
  goggles(g){if(this.gg===g)return;this.gg=g;const dom=y=>y>-.0?1.13*Math.sqrt(Math.max(0,1-y*y/1.13)):1.13,rad=y=>{const rim=Math.exp(-Math.pow((y+.07)/.11,4));return mix(mix(1.02,dom(y),E.s(cl((y+.3)/.26))),1.215,rim)+.014};
    const at=c=>.3-.6*g*Math.pow(cl((c+1)/2),1.5)+.05*g*(1-c)/2,p=this.strap.geometry.attributes.position,N=13;for(let i=0;i<=96;i++){const a=i/96*2*PI,x=Math.sin(a),z=Math.cos(a),y0=at(z);for(let j=0;j<N;j++){const e=(j/(N-1)-.5)*.13,y=y0+e,r=rad(y)+(j&&j<N-1?.012:-.03);p.setXYZ(i*N+j,x*r,y,z*r*.97)}}p.needsUpdate=true;this.strap.geometry.computeVertexNormals();
    const y=at(1)+.01;this.gl.position.set(0,y,(rad(y)-.014)*.97-.04+.02*g);this.gl.rotation.x=-.2+.16*g}
  eye(blinkL,blinkR,wide=1){[blinkL,blinkR].forEach((b,i)=>{const e=this.eyes[i];e.open.visible=b<.6;e.arc.visible=b>=.6;e.open.scale.set(wide,wide*(1-cl(b/.6)*.85),1)})}
  rnd(){this.seed=(this.seed*16807)%2147483647;return this.seed/2147483647}
  puff(p,dir){const q=this.puffs.reduce((a,b)=>b.a>a.a?b:a);q.a=0;q.m.visible=true;q.m.position.copy(p);q.v.set(dir.x+(this.rnd()-.5)*.8,.45+this.rnd()*.6,dir.z+(this.rnd()-.5)*.8);q.s=.55+this.rnd()*.7}
  pose(t,dt){
    const f=this['ride_'+this.v](t),fw=V(Math.sin(f.yaw),0,Math.cos(f.yaw)),pos=V(f.x,f.y||0,f.z||0);
    /* weight: braking and speeding up push the scooter and Bao around on springs */
    let ac=0,ay=0;if(dt&&this.pv){const v=pos.clone().sub(this.pv.p).divideScalar(dt),a=v.clone().sub(this.pv.v).divideScalar(dt);if(this.pv.n>1){ac=cl(a.dot(fw),-26,26);ay=cl(a.y,-30,30)}this.roll+=v.dot(fw)*dt/.4;this.pv={p:pos,v,n:this.pv.n+1}}else if(dt||!this.pv)this.pv={p:pos,v:V(),n:0};
    const h=dt||1/120,sus=this.spring('sus',0,520,17,h),dive=this.spring('dive',-ac*.0042,240,15,h),lean=this.spring('lean',-ac*.012+(f.lean||0),150,13,h),sq=this.spring('sq',(f.crouch||0),420,17,h),hop=Math.max(0,this.spring('hop',f.up||0,170,14,h)),nod=this.spring('nod',-ac*.009+(f.nod||0),190,11,h),sway=this.spring('sway',f.sway||0,120,11,h);
    this.ride.position.copy(pos);this.ride.rotation.set(0,f.yaw,0);
    const P=f.pitch||0,pz=P>0?1.0:-.88,c=Math.cos(P),s=Math.sin(P);this.tilt.rotation.set(P,0,f.rollz||0);this.tilt.position.set(0,s*pz,pz-c*pz);
    this.chas.position.y=cl(sus,-.2,.16);this.chas.rotation.x=dive;this.wr.r.rotation.x=this.wf.r.rotation.x=this.roll;const mk=1-E.s(cl((f.yaw-.25)/.35));this.mir[0].visible=mk>.02;this.mir[0].scale.setScalar(Math.max(.02,mk));const str=f.steer||0;this.bar.rotation.y=str;this.wf.G.rotation.y=str;
    /* rider */
    this.root.position.set(0,1.0,-.56);this.jump.position.set(0,hop/SC,0);this.jump.scale.set(1+sq*.5,1-sq,1+sq*.5);this.jump.rotation.set(lean,0,sway);this.turn.rotation.y=f.by||0;
    const hh=E.s(cl(hop/.28));this.feet.forEach((o,i)=>{const k=i?1:-1;o.position.set(mix(.36,.34,hh)*k,mix(-.42,.02,hh),mix(.86,.22,hh));o.rotation.x=mix(-.05,.5,hh)});
    this.helmet.position.set(0+(f.hx||0),1.29+(f.hy||0)-sq*.05,(f.hz||0));this.helmet.rotation.set(nod*.35+(f.hrx||0),0,f.hrz||0);this.goggles(f.gog||0);
    this.hair.visible=this.warming||(f.hy||0)>.003;   /* under the helmet it need not be drawn */
    this.setTuft(Math.max(0,this.spring('tuft',cl((f.hy||0)/.34),260,11,h)));
    this.body.rotation.set(nod*.12,0,0);this.mouth.scale.set(f.mw||1,f.mh||1,1);this.eye(f.eL??0,f.eR??0,f.wide||1.04);
    this.scene.updateMatrixWorld(true);
    /* hands: on the grips, or free (mix 0..1) */
    this.grip.forEach((g,i)=>{const q=this.turn.worldToLocal(this.bar.localToWorld(g.clone()));const k=i?f.R:f.L;let hd=q;if(k){let to=V(...k[1]);if(k[2])to=this.helmet.localToWorld(V(...k[2])),to=this.turn.worldToLocal(to);hd=q.lerp(to,E.s(cl(k[0])))}this.setArm(this.arms[i],hd,.34)});
    const lt=f.lamp||0;this.lampM.emissiveIntensity=.5+2.2*lt;this.tail.emissiveIntensity=.35+(ac<-4?1.6:0);const lw=this.bar.localToWorld(V(0,.01,.34)),face=cl(fw.z*1.3+.15);this.halo.visible=lt*face>.02;this.halo.position.copy(lw);this.halo.quaternion.copy(this.cam.quaternion);this.halo.scale.setScalar(.7+.5*lt);this.halo.material.opacity=lt*face;
    const up=cl((f.y||0)/1.4);this.shG.position.set(pos.x,-.008,pos.z+.02);this.shG.rotation.y=f.yaw;this.sh.scale.setScalar(1-.28*up);this.shadowMat.opacity=(1-.6*up)*.95;
    /* camera: small push-in and a bump on landings */
    const bump=this.spring('cam',0,300,14,h),k=f.cam||0;this.cam.position.set(mix(0,.25,k),mix(3.05,2.7,k)+bump,mix(12.6,10.9,k));this.cam.lookAt(0,mix(2.02,1.74,k)+bump*.6,0);
    if(dt&&f.smoke)for(const w of f.smoke){this.sm=(this.sm||0)+dt;if(this.sm>.028){this.sm=0;const p=this.tilt.localToWorld(V((this.rnd()-.5)*.2,.08,w));this.puff(p,fw.clone().multiplyScalar(-1.1).add(V(...(f.sd||[0,0,0]))))}}
    if(dt)this.puffs.forEach(q=>{if(!q.m.visible)return;q.a+=dt;const u=q.a/.75;if(u>=1){q.m.visible=false;return}q.v.multiplyScalar(1-2.6*dt);q.m.position.addScaledVector(q.v,dt);q.m.quaternion.copy(this.cam.quaternion);q.m.scale.setScalar(q.s*(.45+1.5*E.o(u)));q.m.material.opacity=.7*(1-u)*(1-u)*cl(u*8)});
    const ev=f.ev||[];while(this.fired<ev.length&&t>=ev[this.fired][0]){const e=ev[this.fired++][1];for(const n in e)this.hit(n,e[n])}
  }
  /* 3 in a row: rides in fast, brakes so hard that the back wheel lifts, drops, then tips his helmet */
  ride_brake(t){
    const v=8.6,tb=.46,d=.62,xe=0,q=cl((t-tb)/d),x=t<tb?xe-v*d/2-v*(tb-t):xe-v*d/2+v*d*(q-q*q/2);
    const tip=E.s(cl((t-2.12)/.2))*(1-E.s(cl((t-3.02)/.2))),reach=E.s(cl((t-1.9)/.2))*(1-E.s(cl((t-3.2)/.22)));
    const li=K(t,[[2.12,0],[2.4,1,'back'],[2.98,1],[3.2,0,'i']]),nd=t>2.45&&t<2.95?Math.sin((t-2.45)/.5*PI):0;
    const air=t>.7&&t<1.68;
    return{x,yaw:K(t,[[.5,1.3],[1.08,1.08,'s'],[1.68,1.05],[2.1,.72,'s']]),pitch:K(t,[[.56,0],[1.06,.6,'o'],[1.2,.67,'s'],[1.36,.63,'s'],[1.66,0,'i']]),steer:K(t,[[1.7,0],[2.1,-.32,'s']]),
      by:K(t,[[.6,-.5],[1.3,-.62,'s'],[1.75,-.6],[2.15,-.7,'s']]),lean:K(t,[[.3,.14],[.6,-.08,'s'],[1.1,-.34,'s'],[1.66,-.05,'i'],[1.9,0,'s']])+nd*.1,sway:K(t,[[2.1,0],[2.4,-.07,'s'],[3,-.07],[3.25,.02,'s']]),
      L:[reach,[0,0,0],[-1.02,-.12,.42]],hx:-.44*li,hy:.84*li,hz:.05*li,hrz:.42*li,hrx:-.1*li+.22*nd*li,
      eL:t<.62?0:t<1.68?0:t<2.2?(t<1.82?1:0):t<3.22?1:0,eR:t<1.68?0:t<1.82?1:t<2.2?0:t<3.02?1:t>3.24?1:0,wide:air?1.2:1.04,mw:air?.8:1.05,mh:air?1.35:1+.25*tip,
      lamp:t<1.05?.55:Math.max(0,.55-(t-1.05)*3)+(t>3.28&&t<3.4||t>3.5&&t<3.64?1:0),smoke:t>tb+.02&&t<1.02?[1.0]:0,cam:E.s(cl((t-1.0)/1.4)),
      ev:[[1.66,{sus:-3.4,sq:5.4,hop:3.6,nod:5,cam:-1.5}],[3.2,{sq:2.6,sus:-.8}]]}
  }
  /* 5 in a row: long wheelie with one hand in the air, drops it, then slides his goggles down */
  ride_wheelie(t){
    const x=K(t,[[0,-5.3],[.68,-1.55,'l'],[1.7,.05,'o']]),wob=t<1.5?Math.sin(t*9)*.035:0;
    const pitch=-(K(t,[[0,.55],[.45,.74,'s'],[1.0,.66,'s'],[1.32,.76,'s'],[1.62,0,'i']])+wob*cl((1.45-t)*5))-(t>1.98&&t<2.32?.24*Math.sin((t-1.98)/.34*PI):0);
    const wave=1-E.s(cl((t-1.36)/.24)),g=E.s(cl((t-2.4)/.2))*(1-E.s(cl((t-2.98)/.2))),pt=E.s(cl((t-3.0)/.24)),down=K(t,[[2.62,0],[2.86,1.08,'io'],[2.98,1,'s']]);
    const L=t<2.2?[wave,[-1.45,1.75+Math.sin(t*15)*.16,.4+Math.cos(t*15)*.1]]:t<3.0?[g,[0,0,0],[-.6,.31-.6*down,1.12]]:[1,[mix(-.75,-1.5,pt),mix(.95,1.62,pt)+.1*Math.sin(pt*PI),mix(1.0,.55,pt)]];
    return{x,yaw:K(t,[[0,1.22],[1.6,1.1,'s'],[2.3,.66,'s']]),pitch,steer:K(t,[[1.7,0],[2.2,-.3,'s']]),by:K(t,[[0,-1.0],[1.35,-1.0],[1.75,-.75,'s'],[2.3,-.62,'s']]),lean:K(t,[[0,.3],[1.35,.34],[1.62,0,'i']]),sway:K(t,[[2.5,0],[2.8,.05,'s'],[3.05,.03],[3.3,-.09,'back']]),nod:K(t,[[2.55,0],[2.85,.32,'s'],[3.05,-.1,'s'],[3.3,0,'s']]),
      L,gog:down,eL:t<1.5?1:0,eR:t<1.5?1:0,wide:t<1.9?1.1:1.02,mw:1.12,mh:t<1.6?1.35:1.1+.2*pt,
      lamp:t>2.02&&t<2.14||t>2.22&&t<2.36?1:0,cam:E.s(cl((t-1.4)/1.4)),smoke:t<.5?[-.88]:0,
      ev:[[1.62,{sus:-3.8,sq:5.8,hop:3.2,nod:5.5,cam:-1.6}],[2.32,{sus:-1.7,sq:2.6,nod:2}],[3.0,{sq:-1.6}]]}
  }
  /* 8 and more: comes from far away, big jump at the camera, drift stop, then stands up and cheers */
  ride_jump(t){
    const t0=.62,t1=1.38,u=cl((t-t0)/(t1-t0)),y=1.42*4*u*(1-u);
    const z=K(t,[[0,-19],[t0,-7.4,'l'],[t1,-.75,'l'],[1.98,0,'o']]),x=K(t,[[0,-.5],[t0,-.45,'l'],[t1,-.55,'l'],[2.0,.05,'o']]);
    const fly=E.s(cl((t-t0-.04)/.2))*(1-E.s(cl((t-1.16)/.2))),win=E.s(cl((t-2.16)/.22)),b=t>2.3?Math.abs(Math.sin((t-2.3)*7.2))*Math.exp(-(t-2.3)*.9):0;
    const arms=k=>{const w=Math.sin(t*14+k)*.1*win;return[Math.max(fly,win),[k*(1.42+w),1.78+.12*b+.14*(1-win)*fly,.3]]};
    return{x,y,z,yaw:K(t,[[t0,.12],[1.05,.5,'s'],[t1,.18,'s'],[1.86,1.34,'o'],[2.2,1.0,'s']]),pitch:K(t,[[t0-.06,0],[t0+.1,-.42,'o'],[1.05,-.1,'s'],[t1,.0,'s']]),rollz:K(t,[[t0,0],[1.0,.26,'s'],[t1,-.02,'s'],[1.6,-.3,'o'],[1.9,-.2,'s'],[2.1,.06,'s'],[2.28,0,'s']]),steer:K(t,[[t1,0],[1.55,-.62,'o'],[1.95,-.5],[2.25,-.22,'s']]),
      by:K(t,[[t1,-.05],[1.86,-.75,'s'],[2.2,-.86,'s']]),up:.52*fly+win*(.3+.26*b),lean:K(t,[[t0,.05],[.9,-.2,'s'],[t1,.12,'s'],[1.9,.05,'s'],[2.3,0]]),sway:K(t,[[t1,0],[1.6,.2,'s'],[2.05,-.1,'s'],[2.3,0,'s']])+win*.05*Math.sin((t-2.3)*7.2),
      L:arms(-1),R:[arms(1)[0],[1.42+Math.sin(t*14)*.1*win,arms(1)[1][1],.3]],eL:t<t0?0:fly>.4?0:t<1.6?1:t<2.16?0:1,eR:t<t0?0:fly>.4?0:t<1.6?1:t<2.16?0:t>3.25?0:1,wide:fly>.4?1.24:1.05,mw:1.1,mh:1.1+.45*fly+.3*win,
      lamp:t<t1?.9:Math.max(0,.9-(t-t1)*4)+(t>2.5&&t<2.62||t>2.74&&t<2.88?1:0),smoke:t>t1&&t<1.86?[-.88,1.0]:0,sd:[-1.2,0,.3],cam:E.s(cl((t-1.5)/1.3)),
      ev:[[t0,{sus:2.2}],[t1,{sus:-5,sq:7.4,nod:7,cam:-3}],[2.1,{sus:-1.4}]]}
  }
  cloth(dt){const a=this.anchor.getWorldPosition(V()),B=this.body.getWorldPosition(V()),s=SC;
    this.tails.forEach((r,k)=>{const seg=r.seg*s;for(let i=1;i<r.n;i++){const p=r.p[i],q=r.q[i],v=p.clone().sub(q).multiplyScalar(.972);if(v.length()>.3)v.setLength(.3);q.copy(p);p.add(v);p.y-=5.4*dt*dt;p.y+=Math.sin(this.t*23+i*1.1+k)*cl(v.length()*22)*.0022;p.x-=(.5+.3*k)*dt*dt}
      r.p[0].copy(a);for(let it=0;it<9;it++){for(let i=1;i<r.n;i++){const d=r.p[i].clone().sub(r.p[i-1]),l=d.length()||1e-6,e=(l-seg)/l;if(i==1)r.p[i].addScaledVector(d,-e);else{r.p[i].addScaledVector(d,-e*.5);r.p[i-1].addScaledVector(d,e*.5)}}
        for(let i=1;i<r.n;i++){const p=r.p[i],dy=(p.y-B.y)/(1.08*s),R=Math.sqrt(Math.max(0,1-dy*dy))*1.12*s,x=p.x-B.x,z=p.z-B.z,l=Math.hypot(x,z);if(l<R&&l>1e-4){p.x=B.x+x/l*R;p.z=B.z+z/l*R}if(p.y<.08)p.y=.08}
        for(let i=2;i<r.n;i++){const d=r.p[i].clone().sub(r.p[i-2]),l=d.length()||1e-6,m=seg*1.72;if(l<m){d.multiplyScalar((m-l)/l*.3);r.p[i].add(d);if(i>2)r.p[i-2].sub(d)}}r.p[0].copy(a)}})}
  skin(){const s=SC,W=this.body.getWorldPosition(V());this.tails.forEach(r=>{const g=r.m.geometry.attributes.position,P=r.p,at=u=>{const k=Math.min(r.n-2,Math.floor(u)),f=u-k,a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(r.n-1,k+2)],h=(x,y,z,w)=>.5*(2*y+(z-x)*f+(2*x-5*y+4*z-w)*f*f+(3*y-x-3*z+w)*f*f*f);return V(h(a.x,b.x,c.x,d.x),h(a.y,b.y,c.y,d.y),h(a.z,b.z,c.z,d.z))};
      const pts=[];for(let i=0;i<r.M;i++)pts.push(at(i/(r.M-1)*(r.n-1)));let b=null;
      for(let i=0;i<r.M;i++){const c=pts[i],t=pts[Math.min(r.M-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
        if(!b){const o=V(c.x-W.x,0,c.z-W.z).normalize();b=V().crossVectors(t,o);if(b.lengthSq()<.02)b.set(0,1,0)}
        b.addScaledVector(t,-b.dot(t)).normalize();const n=V().crossVectors(b,t),u=i/(r.M-1),w=r.w*s*mix(.6,1.12,E.s(u)),h=.032*s*(1+.25*Math.sin(u*9));
        for(let j=0;j<r.C;j++){const q=(j+.5)/r.C*2*PI,x=Math.cos(q),y=Math.sin(q),kx=Math.sign(x)*Math.pow(Math.abs(x),.6)*w,ky=y*h;g.setXYZ(i*r.C+j,c.x+b.x*kx+n.x*ky,c.y+b.y*kx+n.y*ky,c.z+b.z*kx+n.z*ky)}}
      g.needsUpdate=true;r.m.geometry.computeVertexNormals()})}
  step(dt){this.t+=dt;this.pose(this.t,dt);this.scene.updateMatrixWorld(true);this.cloth(dt)}
  draw(){this.skin();this.r.render(this.scene,this.cam)}
  /* put the canvas in `el` and play one trick */
  play(el,v){cancelAnimationFrame(this.raf);el.appendChild(this.cv);const w=el.clientWidth||320;this.size(w,Math.round(w*ASP));this.reset(v);this.draw();let last=0,acc=0;const H=1/120;
    const go=now=>{if(!this.cv.isConnected)return;if(!last)last=now;acc+=Math.min(.05,(now-last)/1000);last=now;while(acc>=H){this.step(H);acc-=H}this.draw();if(this.t<12)this.raf=requestAnimationFrame(go)};this.raf=requestAnimationFrame(go)}
}
let one=null;
/* get him ready in small pieces with pauses between them, so that taps on the page always work. `free()` says when a piece may run */
const parts=function*(b){
  b.lights();yield;b.size(320,350);yield;b.build();yield;b.hairNow();yield;
  b.warming=true;b.reset('brake');b.cv.width=b.cv.height=64;yield;
  const seen=new Set(),A=[];b.scene.traverse(o=>{if(o.isMesh&&!seen.has(o.material)){seen.add(o.material);A.push(o)}});
  for(const o of A){try{b.r.compile(o,b.cam,b.scene)}catch(e){}yield}
  /* first drawing: a few objects more each time */
  const M=[];b.scene.traverse(o=>{if(o.isMesh)M.push(o)});const vis=M.map(o=>o.visible);M.forEach(o=>{o.visible=false});
  for(let k=0;k<M.length;k+=9){for(let q=k;q<Math.min(M.length,k+9);q++)M[q].visible=vis[q];b.draw();yield}
  for(const v of['wheelie','jump']){b.reset(v);b.draw();yield}
  b.warming=false;b.w=0};
let job=null;
export function prep(free){if(one)return Promise.resolve(one);if(job)return job;
  return job=new Promise((ok,no)=>{let b,g;const go=()=>{if(free&&!free())return setTimeout(go,150);try{if(!b)b=new Bao(true);else{g=g||parts(b);if(g.next().done){one=b;job=null;return ok(b)}}}catch(e){job=null;return no(e)}setTimeout(go,40)};go()})}
export function warm(){return one||(one=new Bao())}
export function play(el,v){warm().play(el,v)}
export {Bao,parts,ASP};
