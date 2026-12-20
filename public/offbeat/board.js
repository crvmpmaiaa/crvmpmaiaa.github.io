import * as T from 'three'

// One printed board texture plus instanced components keeps the cutaway inexpensive.
export function circuit({body,box,mat,print,txt,chrome,black}){
  const board=new T.Group()
  body.add(board)
  box(5.76,4.34,.085,.038,mat(0x17372f),0,0,0,board)
  const {ctx:c}=print(5.63,4.22,0,0,.044,board,190)
  const gold=mat(0xdba557,.34,.58)
  const ink='#c8bfa1'
  c.lineWidth=.012
  for(let y=0;y<2;y++)for(let x=0;x<4;x++){
    const u=.805+1.34*x,v=2.66+1.01*y
    for(let j=-3;j<=3;j++){
      c.strokeStyle=j===0?'#e6b664':'#75907b'
      c.beginPath()
      c.moveTo(u+j*.055,v)
      c.lineTo(u+j*.055,v-.28)
      const dest=2.76+(x-1.5)*.43+j*.045
      c.lineTo(dest,1.8+y*.28+j*.025)
      c.lineTo(dest,.81)
      c.stroke()
    }
    for(let j=0;j<7;j++){
      c.strokeStyle='#ceb474'
      c.beginPath()
      c.arc(u,v,.1+.04*j,0,2*Math.PI)
      c.stroke()
    }
    txt(c,'SW0'+(y*4+x+1),u-.53,v+.36,.085,ink)
  }
  c.lineWidth=.009
  for(let j=0;j<16;j++){
    c.strokeStyle='#79977f'
    c.beginPath()
    c.moveTo(.23,.46+.073*j);c.lineTo(1.7,.46+.073*j)
    c.lineTo(2.1,.24+.073*j);c.lineTo(5.4,.24+.073*j);c.stroke()
  }
  txt(c,'OFFBEAT     OB–08     REV. A',.16,.24,.115,ink)
  const points=[]
  for(const [x,y,w] of [[-1.6,1,.9],[.22,1.27,1.15],[1.78,1.08,.7]]){
    box(w,w*.79,.145,.032,black,x,y,.125,board)
    for(let n=0;n<10;n++)for(const dir of [-1,1]){
      points.push([x+(n-4.5)*w*.091,y+dir*(w*.393+.04),.076,.037,.15,.056])
      points.push([x+dir*(w*.5+.04),y+(n-4.5)*w*.067,.076,.15,.028,.056])
    }
    const label=print(.48,.18,x,y,.201,board)
    txt(label.ctx,'OB–08',.24,.14,.118,'#83827a','center')
  }
  for(let j=0;j<22;j++){
    points.push([-2.52+j*.24,-2,.061,.163,.18,.028])
    points.push([-2.52+j*.24,2,.061,.163,.18,.028])
  }
  const pins=new T.InstancedMesh(new T.BoxGeometry(),gold,points.length)
  const dummy=new T.Object3D()
  points.forEach(([x,y,z,w,h,d],i)=>{
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
    pins.setMatrixAt(i,dummy.matrix)
  })
  board.add(pins)
  for(const x of [-2.61,2.61])for(const y of [-1.77,1.77]){
    const pin=new T.Mesh(new T.CylinderGeometry(.084,.084,.26,16),chrome)
    pin.rotation.x=Math.PI/2;pin.position.set(x,y,.115);board.add(pin)
  }
  const led=new T.MeshBasicMaterial({color:0xff5916})
  for(let i=0;i<8;i++)box(.13,.085,.06,.015,led,(i%4-1.5)*1.34,i<4?-.56:-1.57,.084,board)
  board.visible=false
  return {board,led}
}
