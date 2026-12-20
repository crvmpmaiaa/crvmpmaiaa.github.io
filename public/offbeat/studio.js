import {acidKeys} from './acid.js'
import * as T from 'three'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {RoomEnvironment} from './lib/RoomEnvironment.js'
import {setup,transport} from './sequencer.js'
import {circuit} from './board.js'
import {adjust} from './sound.js'
const $=s=>document.querySelector(s)
const canvas=$('canvas'),stage=$('#stage'), shade=$('#shade')
const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true}):null
if(!renderer)document.body.classList.add('flat')
renderer?.setPixelRatio(Math.min(1.75,devicePixelRatio))
const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.1,60), body=new T.Group()
scene.add(body)
if(renderer){
const pm=new T.PMREMGenerator(renderer), room=new RoomEnvironment()
scene.environment=pm.fromScene(room,.04).texture
room.dispose();pm.dispose()
}
scene.environmentIntensity=.37
const key=new T.DirectionalLight(0xfff8eb,1.75)
key.position.set(-4,6,6)
scene.add(key)
const rim=new T.DirectionalLight(0xf5faff,1.65)
rim.position.set(3,1,-3)
scene.add(rim)
const mat=(color,roughness=.54,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness})
const ivory=mat(0xe1dfd5,.39,.22), black=mat(0x151616), shell=mat(0x343433),rubber=mat(0x292a29),red=mat(0xff4811),chrome=mat(0xb0b0ac,.21,.95), light=mat(0xf4f2e9)
function mesh(geo,m,x,y,z,parent=body){
  const obj=new T.Mesh(geo,m)
  obj.position.set(x,y,z);parent.add(obj);return obj
}
const box=(w,h,d,r,m,x,y,z,parent)=>mesh(new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z,parent)
function disc(radius,height,m,x,y,z,parent){
  const o=mesh(new T.CylinderGeometry(radius,radius,height,64),m,x,y,z,parent)
  o.rotation.x=Math.PI/2
  return o
}
const base=box(5.94,4.53,.65,.29,shell,0,0,-.28)
const gasket=box(5.99,4.59,.37,.18,black,0,0,-.05)
box(6,4.6,.51,.22,ivory,0,0,.19)
function print(w,h,x,y,z,parent=body,density=260){
  const paper=document.createElement('canvas')
  paper.width=Math.round(w*density)
  paper.height=Math.round(h*density)
  const tex=new T.CanvasTexture(paper)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const plane=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z,parent)
  const ctx=paper.getContext('2d')
  ctx.scale(density,density)
  return {ctx,tex,plane}
}
const panel=print(5.6,4.2,0,0,.447)
function txt(c,t,x,y,size,col,align='left',font='Arial'){
  c.textAlign=align;c.fillStyle=col;c.font='bold '+(size*100)+'px '+font
  c.save();c.scale(.01,.01);c.fillText(t,x*100,y*100);c.restore()
}
const names=['TOM','RIM','HAT','OPEN','KICK','SNARE','CLAP','BASS']
const alphabet='QWERASDF'
function printPanel(dark){
  const c=panel.ctx,ink=dark?'#f1eee3':'#171715'
  c.clearRect(0,0,5.6,4.2)
  txt(c,'offbeat',.12,.35,.285,ink)
  txt(c,'OB–08',5.47,.34,.26,ink,'right')
  c.fillStyle=ink;c.fillRect(.13,.49,5.34,.011)
  for(let i=0;i<5;i++)for(let j=0;j<14;j++){
    c.beginPath();c.arc(1.45+j*.193,.095+i*.068,.023,0,Math.PI*2);c.fill()
  }
  for(const [cx,title] of [[3.56,'TONE'],[4.86,'LEVEL']]){
    txt(c,title,cx,1.915,.094,ink,'center')
    for(let i=-10;i<=10;i++){
      c.save();c.translate(cx,1.25);c.rotate(i*.236);c.fillStyle=ink
      c.fillRect(-.009,-.58,.018,i%5?.044:.085);c.restore()
    }
  }
  txt(c,'RHYTHM  /  01',.16,1.91,.09,ink)
  txt(c,'8 VOICE PERCUSSION',2.63,1.91,.09,ink,'right')
  for(const x of [3.56,4.86]){
    const g=c.createRadialGradient(x+.025,1.32,.37,x+.04,1.34,.65)
    g.addColorStop(0,'#171208a6');g.addColorStop(.55,'#20190930');g.addColorStop(1,'#29221400')
    c.fillStyle=g;c.fillRect(x-.66,.66,1.36,1.36)
  }
  c.save()
  c.shadowColor='rgba(20,14,4,.65)';c.shadowBlur=18;c.shadowOffsetY=7;c.shadowOffsetX=3
  c.fillStyle='#151515'
  for(const y of [2.66,3.67])for(let j=0;j<4;j++)c.fillRect(.15+1.34*j,y-.47,1.28,.935)
  c.restore()
  panel.tex.needsUpdate=true
}
printPanel(false)
const display=print(2.505,.895,-1.4,.87,.503,body,170)
box(2.7,1.08,.074,.036,black,-1.4,.87,.46)
function drawScope(time,power,playing){
  const c=display.ctx
  c.fillStyle='#141412';c.fillRect(0,0,2.51,.9)
  const orange='#ff6724'
  txt(c,String(transport.bpm),.04,.53,.425,orange,'left','monospace')
  txt(c,'B P M',.08,.735,.125,orange)
  c.fillStyle=orange
  for(let i=0;i<40;i++){
    const v=(1+Math.sin(i*.7+time*4.5))*.049+Math.sin(i*.29-time*4)**2*.095+power*.17*Math.cos(i*.12)**2
    c.fillRect(.955+i*.038,.415-v,.024,2*v)
  }
  for(let i=0;i<8;i++){
    c.fillStyle=playing&&i===Math.floor(transport.step/2)?'white':orange
    c.fillRect(.955+i*.19,.78,.151,.036)
  }
  display.tex.needsUpdate=true
}
const dialParts=[]
const dials=[],strokes=[],values=[.38,.68]
for(const x of [.76,2.06]){
  const before=body.children.length
  const y=.85
  disc(.475,.04,black,x,y,.46)
  disc(.423,.13,chrome,x,y,.52)
  disc(.404,.36,black,x,y,.753)
  const ridges=new T.InstancedMesh(new T.BoxGeometry(.024,.042,.321),rubber,72)
  const dummy=new T.Object3D()
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36
    dummy.rotation.z=a;dummy.position.set(x-.4*Math.sin(a),y+.4*Math.cos(a),.744);dummy.updateMatrix()
    ridges.setMatrixAt(i,dummy.matrix)
  }
  body.add(ridges)
  disc(.404,.038,rubber,x,y,.928)
  const cap=disc(.37,.008,shell,x,y,.95)
  dials.push(cap)
  const theta=x>1?-.83:.56
  const marker=box(.037,.16,.012,.005,light,x-.285*Math.sin(theta),y+.285*Math.cos(theta),.957)
  marker.rotation.z=theta;strokes.push(marker)
  dialParts.push(...body.children.slice(before+1))
}
const padMeshes=[],pads=[],buttons=[],levels=Array(8).fill(0)
const ledOff=new T.Color(0x4a4b48), ledOn=new T.Color(0xff600e)
for(let i=0;i<8;i++){
  const x=(i%4-1.5)*1.34,y=i<4?-.56:-1.57
  box(1.304,.964,.068,.034,black,x,y,.45)
  const pad=new T.Group();body.add(pad);pad.position.set(x,y,.558);pads.push(pad)
  const k=box(1.246,.899,.235,.09,i===4||i===5?red:rubber,0,0,0,pad)
  k.userData.index=i;padMeshes.push(k)
  const {ctx}=print(1.08,.72,0,0,.119,pad)
  txt(ctx,'0'+(i+1),.028,.25,.206,'#fffdf1')
  txt(ctx,names[i],.03,.649,.101,'#fffdf1')
  txt(ctx,alphabet[i],1.04,.647,.109,'#fffdf1','right')
  pad.led=box(.173,.045,.01,.004,new T.MeshBasicMaterial({color:ledOff}),.402,.236,.119,pad)
  const btn=document.createElement('button')
  btn.textContent=alphabet[i];btn.title=names[i]
  btn.ariaLabel=names[i]+', '+alphabet[i];btn.onclick=()=>trigger(i)
  buttons.push(btn);$('#keys').append(btn)
}
const {board,led}=circuit({body,box,mat,print,txt,chrome,black})
const face=new T.Group(),knobs=new T.Group()
body.add(face);face.add(knobs)
for(const obj of [...body.children]){
  if([base,gasket,board,face].includes(obj))continue
  if(dialParts.includes(obj))knobs.add(obj)
  else face.add(obj)
}
const samples=[...document.querySelectorAll('[data-hit]')]
const session=setup(names,trigger,flash)
function flash(i){
  levels[i]=1
  buttons[i].classList.add('on');session.rows[i].classList.add('on')
  for(const el of samples)if(Number(el.dataset.hit)===i)el.classList.add('on')
}
function trigger(i){session.play(i);flash(i)}
for(const el of samples)el.onclick=()=>trigger(Number(el.dataset.hit))
window.addEventListener('keydown',e=>{
  if($('#guide').open||e.metaKey||e.altKey||e.ctrlKey||e.repeat||e.target.matches('input,select,textarea'))return
  const index=alphabet.indexOf(e.key.toUpperCase())
  if(index>=0)trigger(index)
  const acid=acidKeys.indexOf(e.key.toUpperCase())
  if(acid>=0)session.acidHit(acid+1)
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('#play').click()}
})
const swatches=[...document.querySelectorAll('#finish button')]
swatches.forEach((button,i)=>button.onclick=()=>{
  swatches.forEach(el=>el.setAttribute('aria-pressed',button===el))
  $('output').textContent=button.ariaLabel
  ivory.color.set(button.style.getPropertyValue('--c'));printPanel(i===1)
})
const ray=new T.Raycaster(),pointer=new T.Vector2()
function controlAt(e){
  const rect=canvas.getBoundingClientRect()
  pointer.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
  ray.setFromCamera(pointer,camera)
  const obj=ray.intersectObjects([...padMeshes,...dials],false)[0]?.object
  if(!obj)return
  return obj.userData.index??(8+dials.indexOf(obj))
}
let drag=null
canvas.onpointerdown=e=>{
  const i=controlAt(e)
  if(i==null)return
  if(i<8){trigger(i);return}
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,d:i-8,start:e.clientX-e.clientY,initial:values[i-8]}
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
  if(drag&&drag.id===e.pointerId){
    const {d,start,initial}=drag
    values[d]=T.MathUtils.clamp(initial+(e.clientX-e.clientY-start)/125,0,1)
    adjust(...values)
    const angle=(.5-values[d])*4.7, marker=strokes[d]
    marker.rotation.z=angle
    marker.position.x=dials[d].position.x-.285*Math.sin(angle)
    marker.position.y=.85+.285*Math.cos(angle)
    return
  }
  const i=controlAt(e)
  canvas.style.cursor=i==null?'auto':i<8?'pointer':'grab'
}
let mx=0,my=0
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}})
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const portrait=matchMedia('(max-aspect-ratio:9/10),(max-width:680px) and (orientation:portrait)')
const pages=[$('#intro'),$('#inside'),$('#live'),$('#sequencer')]
const nav=[...document.querySelectorAll('nav button')]
const main=$('main'),night=$('#night'),next=$('#next'),finish=$('#finish'),back=$('#back')
const {damp,smoothstep,clamp}=T.MathUtils
let width,height,unit,p,last,active=-1,sx=0,sy=0,prevScope=-100,born
function resize(){
  width=stage.clientWidth;height=stage.clientHeight
  unit=($('#track').offsetHeight-innerHeight)/3||1
  camera.aspect=width/height
  camera.updateProjectionMatrix()
  renderer?.setSize(width,height,false)
}
new ResizeObserver(resize).observe(stage)
window.addEventListener('resize',resize)
resize()
function go(index){
  scrollTo({top:index*unit,behavior:reduced.matches?'instant':'smooth'})
}
for(const el of document.querySelectorAll('[data-go]'))el.onclick=()=>go(Number(el.dataset.go))
$('header a').onclick=e=>{e.preventDefault();go(0)}
next.onclick=()=>go((active+1)%4)
function changePage(index){
  active=index
  pages.forEach((el,i)=>{
    el.inert=i!==index
    if(i===index)nav[i].setAttribute('aria-current','step')
    else nav[i].removeAttribute('aria-current')
  })
  $('#next span').textContent=['Look inside','Try the pads','Open studio','Back to top'][index]
  next.classList.toggle('up',index===3)
  finish.hidden=index===3||!renderer
  back.hidden=index!==3
}
function render(ms){
  const dt=Math.min(.08,(ms-(last??ms))/1000),t=ms*.001
  born??=ms;last=ms
  const target=clamp(scrollY/unit,0,3)
  p=reduced.matches?Math.round(target):damp(p??target,target,18,dt)
  const page=Math.round(p)
  if(page!==active)changePage(page)
  const enter=reduced.matches||target>.05?0:Math.pow(1-clamp((ms-born)/1450,0,1),4)
  const a=smoothstep(p,.05,.94),b=smoothstep(p,1.06,1.95)
  const split=a-b,hero=1-a
  const zoom=smoothstep(p,2.12,2.89)
  const fade=smoothstep(p,2.68,2.9)
  const small=portrait.matches
  for(let i=0;i<4;i++){
    const local=p-i
    let opacity=1-smoothstep(Math.abs(local),.19,.53)
    if(i===2&&local>0)opacity=1-smoothstep(local,.06,.34)
    if(i===3)opacity=smoothstep(p,2.76,2.99)
    pages[i].style.opacity=opacity
    pages[i].style.translate='0 '+(-48*clamp(local,-1,1)+(i===0?32*enter:0))+'px'
  }
  night.style.opacity=renderer?fade:smoothstep(p,2.35,2.65)
  main.classList.toggle('dark',p>(renderer?2.65:2.5))
  const power=Math.max(...levels)
  for(let i=0;i<8;i++){
    pads[i].position.z=.558-.088*levels[i]+(1.04+i*.04)*split+enter*(1.2+i*.11)
    pads[i].led.material.color.copy(ledOff).lerp(ledOn,Math.min(1,levels[i]*2))
    levels[i]=Math.max(0,levels[i]-dt*5)
    if(!levels[i]&&buttons[i].classList.contains('on')){
      buttons[i].classList.remove('on');session.rows[i].classList.remove('on')
      for(const el of samples)if(Number(el.dataset.hit)===i)el.classList.remove('on')
    }
  }
  if(renderer&&fade<1){
    sx=damp(sx,mx,6,dt);sy=damp(sy,my,6,dt)
    const move=reduced.matches?0:hero+.55*split
    body.rotation.set(-.47*hero-1.025*split-.43*enter+move*(sy*.23+.04*Math.sin(t*1.3)),
       -.38*hero+.28*split+.35*enter+move*(sx*.34+.055*Math.cos(t*.81)),
       -.235*hero-.32*split+.19*enter+.028*move*Math.sin(t))
    body.position.y=.075*move*Math.sin(t*1.6)-split*.29
    base.position.z=-.28-1.92*split-enter*.45
    gasket.position.z=base.position.z+.23
    face.position.z=split*.87
    knobs.position.z=split*.83+enter*.9
    board.visible=split>.12
    board.position.z=-.08-.45*split
    led.color.setRGB(1,.105+.63*power,.012+.42*power)
    // Project the instrument into its layout area, then travel straight into its LCD.
    const areaW=small?width:width*.59,areaH=small?height*.53:height
    const fit=Math.max((7.15+hero*.78+split*1.85)/areaW,(6.8+hero*.45+split*3.5)/areaH)
    const distance=fit*height/.61146+.43+enter*2
    const lensEnd=.503+Math.min(2.37/camera.aspect,.84)/.61146
    camera.position.set(-1.4*zoom,.87*zoom,lensEnd+(distance-lensEnd)*Math.pow(1-zoom,1.52))
    const ox=small?0:width*.205,oy=small?height*.105:0
    camera.setViewOffset(width,height,-ox*(1-zoom),-oy*(1-zoom),width,height)
    shade.style.opacity=(.45+hero*.5)*(1-zoom)*(1-.5*split)
    shade.style.transform='rotate('+(6*hero)+'deg) scale('+(1-hero*.09)+')'
    if(ms-prevScope>42||power>.95){drawScope(reduced.matches?0:t,power,transport.playing);prevScope=ms}
    renderer.render(scene,camera)
  }
  requestAnimationFrame(render)
}
requestAnimationFrame(render)
