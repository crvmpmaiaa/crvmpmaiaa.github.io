import * as T from './lib/three.module.min.js';

// Each profile knot controls the radius, height and depth of a hand-pleated fold.
const profile = new T.CatmullRomCurve3([
 [0,-.68,0],[.50,-.674,.003],[.75,-.625,.011],[.91,-.489,.02],
 [1,-.26,.012],[.994,-.064,.030],[.935,.115,.069],[.806,.294,.09],
 [.64,.414,.11],[.462,.51,.116],[.33,.601,.094],[.248,.696,.065],
 [.182,.726,.049],[.116,.689,.036],[.092,.606,.021],[.084,.49,.012],[0,.47,0]
].map(k=>new T.Vector3(...k)),false,'catmullrom',.48);
const {sin,cos,pow,PI}=Math, TAU=PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
function doughPoint(u,a,open,colour) {
 const {x:r,y:h,z:f}=profile.getPoint(u);
 const top=smooth((u-.24)/.42);
 const twist=a + .56*h + .24*top + .055*sin(5*a+1.5*h)+.065*sin(3*a-3*h);
 const phase=13*twist + .34*sin(7*a+3*h);
 const ridge=sin(phase+.72*sin(phase+1.75));
 const crease=pow((1-ridge)*.5,1.45);
 const crimp=f*(1-.78*open)*(.52-1.64*crease)*(.94+.24*sin(6*a+h));
 const irregular=.028*sin(4*a+2*h)+.026*sin(3*a+.6)+.014*cos(6*a-4*h)+.006*sin(9*a+10*h);
 const tip=smooth((u-.78)/.22);
 const rad=r*(1+irregular)+crimp*(1-.35*sin(top*PI)) + open*(.605*pow(top,2.8)*(1-tip)-.062*sin(u*PI));
 const y=h+crimp*(sin(PI*top)*.69+.23*top)+.045*sin(4*a+2)*top*(1-tip)+.034*sin(a*3+1)*r
  +open*(.055*top-.98*tip-.16*r);
 const p=new T.Vector3(rad*cos(a)+.05*top,y,rad*sin(a)+.026*sin(h*5));
 if(colour){
  const occl=clamp(.81*crease*clamp(f*12)+.88*smooth((u-.77)/.17)+.15*(1-clamp(h+.78)));
  const stain=.5+.23*sin(18*a+10*h)*cos(12*h-6*a)+.24*sin(8*a+h)*cos(14*h+3*a);
  colour.setRGB((1-.64*occl),(.72+.072*stain)*(1-.83*occl),(.38+.13*stain)*(1-.91*occl));
 }
 return p;
}
function wrapper(){
 const seg=312, rings=96, pos=[], rgb=[], dst=[], uv=[], indices=[], c=new T.Color();
 for(let i=0;i<=rings;i++)for(let j=0;j<=seg;j++){
  const a=j*TAU/seg, u=i/rings, base=doughPoint(u,a,0,c), finish=doughPoint(u,a,1);
  pos.push(...base.toArray()); dst.push(...finish.toArray()); rgb.push(...c.toArray());uv.push(j/seg,u);
  const k=i*(seg+1)+j;
  if(i<rings&&j<seg)indices.push(k,k+seg+1,k+1,k+1,k+seg+1,k+seg+2);
 }
 const g=new T.BufferGeometry();
 g.setIndex(indices);
 function normals(data){
  g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals();
  const n=g.attributes.normal.clone(), v=new T.Vector3();
  for(let i=0;i<=rings;i++){
   const k=i*(seg+1);
   v.fromBufferAttribute(n,k).add(new T.Vector3().fromBufferAttribute(n,k+seg)).normalize();
   n.setXYZ(k,v.x,v.y,v.z);n.setXYZ(k+seg,v.x,v.y,v.z);
  }
  return n;
 }
 g.morphAttributes.normal=[normals(dst)];
 g.morphAttributes.position=[g.attributes.position];
 g.setAttribute('normal',normals(pos));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.335,side:T.DoubleSide});
 // Fine flour pockets and tiny blisters in the steamed dough.
 skin.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
  #include <common>
  varying vec3 vDough;
  float hash3(vec3 p) {
    p=fract(p*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yxz+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float mist(vec3 p){
    vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);
  }`).replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  float fine=mist(vDough*98.), pores=mist(vDough*36.), blotch=mist(vDough*8.);
  diffuseColor.rgb*=vec3(.99,.96,.91)+vec3(.025,.12,.22)*blotch;
  diffuseColor.rgb*=.96+.065*fine+.04*pores-.21*smoothstep(.78,1.,pores);
  float relief=(fine+.93*pores+1.63*blotch)*.00108;
  vec3 S=dFdx(-vViewPosition), T=dFdy(-vViewPosition);
  vec3 U=cross(T,normal), V=cross(normal,S);
  float D=dot(S,U);
  normal=normalize(abs(D)*normal-sign(D)*(dFdx(relief)*U+dFdy(relief)*V));
  `);
  shader.vertexShader='varying vec3 vDough;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vDough=position;');
 };
 return new T.Mesh(g,skin);
}

export function start(container,reduce){
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1.29,1.29,1.29,-1.29,.1,15);
 camera.position.z=5;
 const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 gl.toneMapping=T.ACESFilmicToneMapping;
 gl.toneMappingExposure=1.04;
 const group=new T.Group(), parcel=wrapper();
 scene.add(group); group.add(parcel);
 scene.add(new T.HemisphereLight(0xfff8e9,0xff9e57,1.29));
 function light(x,y,z,col,i){
  const l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l);
 }
 light(-3,4,2,0xfff8ef,3.25);light(1,3,-3,0xffe4aa,4.9);
 light(4,1,.3,0xffdfad,1.3);
 let seed=4687;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const garnish=[];
 const mats=[0x478215,0x385d0b,0xd13909,0xac2304,0xfbe2a5].map(color=>new T.MeshStandardMaterial({color,roughness:.47,side:T.DoubleSide}));
 for(let i=0;i<39;i++){
  const u=.46+rand()*.25, a=rand()*TAU, p=doughPoint(u,a,0), end=doughPoint(u,a,1);
  const leaf=i%5<2;
  const item=new T.Mesh(leaf?new T.CylinderGeometry(.032,.035,.028,9,1,true):new T.DodecahedronGeometry(.017,0),mats[i%5]);
  item.scale.set(1+rand()*.49,.4+rand()*.7,.69+rand()*.45);
  item.rotation.set(rand(),a,rand()*2);
  p.y+=.006;end.y+=.006;
  garnish.push({item,p,end});group.add(item);
 }
 // An instanced filling stays inside the folds as the wrapper closes.
 const filling=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.48}),366);
 const chunk=new T.Object3D(), palette=[0xb6682e,0xe5b467,0x9a3310,0x366222,0x5c8823,0xf2d58d,0x995734];
 for(let i=0;i<filling.count;i++){
  const a=rand()*TAU,r=.646*Math.sqrt(rand());
  chunk.position.set(cos(a)*r,.46-r*r*.45-rand()*.146,sin(a)*r);
  chunk.scale.set(.038+.07*rand(),.017+.066*rand(),.035+.064*rand());
  chunk.rotation.set(rand()*PI,rand()*PI,rand()*PI);
  chunk.updateMatrix();
  filling.setMatrixAt(i,chunk.matrix);
  filling.setColorAt(i,new T.Color(palette[i%palette.length]).multiplyScalar(.43+.65*rand()));
 }
 group.add(filling);
 let spin=.6, yaw=0, tilt=0, wanted=0, last=0, vel=0, held=false, x, active=false, raf=0, prev=performance.now();
 const paint=now=>{
  raf=0;const dt=Math.min(.055,(now-prev)/1000);prev=now;
  if(!held){spin+=dt*((reduce.matches?0:.43)+vel);vel*=Math.exp(-5*dt)}
  tilt+=(wanted-tilt)*Math.min(1,6*dt);
  group.rotation.set(.37+tilt+.42*last,spin+yaw,-.12+.07*last,'ZXY');
  group.position.y=reduce.matches?0:.032*sin(now*.00165);
  parcel.morphTargetInfluences[0]=last;
  filling.visible=last>.1;
  filling.position.y=(last-1)*.48;
  for(const {item,p,end} of garnish)item.position.lerpVectors(p,end,last);
  gl.render(scene,camera);
  if(active&&(!reduce.matches||held))raf=requestAnimationFrame(paint);
 };
 function wake(){if(!raf&&active)raf=requestAnimationFrame(paint)}
 function resize(){
  const size=Math.min(1000,Math.round(container.clientWidth*Math.min(2,devicePixelRatio)));
  gl.setSize(size,size,false);wake();
 }
 resize();paint(performance.now());
 container.append(gl.domElement);container.classList.add('ready');
 new ResizeObserver(resize).observe(container);
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;wake()}).observe(container);
 reduce.addEventListener('change',wake);
 container.addEventListener('pointerdown',e=>{held=true;vel=0;x=e.clientX;container.setPointerCapture(e.pointerId);wake()});
 container.addEventListener('pointermove',e=>{
  if(!reduce.matches)wanted=(.5-e.offsetY/container.clientHeight)*.38;
  if(held){const d=(e.clientX-x)*.012;spin+=d;vel=Math.max(-6,Math.min(6,d*36));x=e.clientX;wake()}
 });
 container.addEventListener('lostpointercapture',()=>{held=false;wanted=0});
 container.addEventListener('pointerleave',()=>{wanted=0});
 container.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){spin+=e.key==='ArrowLeft'?-.45:.45;e.preventDefault();wake()}
 });
 gl.domElement.addEventListener('webglcontextlost',()=>{container.classList.remove('ready')});
 gl.domElement.addEventListener('webglcontextrestored',()=>{container.classList.add('ready');wake()});
 return (opening,turn)=>{last=opening;yaw=turn;if(!reduce.matches)wake()};
}
