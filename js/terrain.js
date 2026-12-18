import * as T from '../lib/three.module.js'
import {Model,random,tau,repeated,place} from './shapes.js'

function bands(m,r,levels,segments=18) {
  const ring=Array.from({length:segments},(_,i)=>{
    const a=i*tau/segments,b=.88+r()*.22
    return [Math.sin(a)*b,Math.cos(a)*b,r()-.5]
  })
  let prev
  for(const [height,radius,col,jitter=.04] of levels){
    const row=ring.map(([x,z,h])=>[x*radius,height+(radius?h*jitter:0),z*radius])
    if(prev){
      const v=[]
      row.forEach((p,i)=>{
        const j=(i+1)%segments
        v.push(...prev[i],...prev[j],...p,...p,...prev[j],...row[j])
      })
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(v,3))
      g.computeVertexNormals()
      m.add(g,col,0,0,0,1,1,1,0,0,0,.025)
    }
    prev=row
  }
}
function island(r,lighthouse){
  const m=new Model()
  bands(m,r,[[-.003,1.19,0,0],[.008,1.18,0x08a9c7,0],[.013,1.07,0x18cbcf,0],
    [.022,1.025,0xf0ffff,0],[.028,.96,0x66e6dd,0],[.063,.82,0xffc052],
    [.097,.71,0xffdf88],[.15,.64,0x72c815],[.18,.46,0x23a330],[.19,0,0x54b837]])
  for(let i=0;i<11;i++){
    const a=i*2.4,s=.08+r()*.18
    m.rock(i%2?0x319f55:0x42b61e,Math.cos(a)*.35,.16,Math.sin(a)*.31,s,s*.9,s,0,a)
  }
  for(let j=0;j<5;j++){
    const a=j*1.32,x=Math.sin(a)*.59,z=Math.cos(a)*.59,h=.18+r()*.17
    m.cone(0x99502a,x,.11+h/2,z,.025,h,.025,0,0,-.18)
    for(let i=0;i<6;i++){
      const b=i*tau/6
      m.rock(i%2?0x1b9941:0x62c92d,x+.09*h+Math.sin(b)*.082,.11+h,z+Math.cos(b)*.082,.047,.029,.13,.22,b,0)
    }
  }
  if(lighthouse){
    m.cone(0xfff6cc,0,.46,0,.126,.55,.126)
    m.cone(0xff4031,0,.48,0,.107,.15,.107)
    m.tube(0x27486b,0,.745,0,.112,.044,.112)
    m.tube(0xffd839,0,.815,0,.073,.11,.073,0,0,0,2)
    m.cone(0xf73825,0,.91,0,.119,.09,.119)
    m.bead(0xffc63a,0,.99,0,.032,.048,.032)
  }
  return m
}
function mesa(r) {
  const m=new Model()
  bands(m,r,[[-.07,1.22],[.13,.91,0xde6733],[.2,.74,0xffae5a],[.27,.67,0xd45d34],
    [.59,.61,0xb6442a],[.64,.63,0xf48644],[.74,.6,0xd95a27],[.87,.57,0xc04b24],
    [.89,.61,0x93322b],[.99,.62,0xe1632e],[1,.58,0xffb459],[1,0,0xfa8842]],11)
  return m
}
function spire(r,sunset){
  const m=new Model()
  const low=sunset?0x573962:0x234975, high=sunset?0xb25360:0x669ec2
  bands(m,r,[[-.003,1.08,0,0],[.008,1.07,sunset?0xffb78d:0x589aca,0],[.013,.92,sunset?0xffd2a0:0xb3def6,0],
    [.19,.76,low],[.7,.56,low,.27],[.84,.42,high,.19],[1,0,high]],9)
  for(let j=0;j<3;j++)m.rock(low,Math.cos(j*2.2)*.61,.18,Math.sin(j*2.2)*.61,.27,.41,.31,.21,j,.06)
  return m
}
// Collision landmarks share the same camera projection as the flight path.
function landmark(stage){
  const m=new Model()
  if(stage===1){
    m.cone(0xa85b40,0,-3,0,1.76,4,1.76)
    m.tube(0x70cd39,0,-1,0,.91,.29,.91)
    m.cone(0xfff2cb,0,0,0,.62,2,.62)
    m.cone(0xed3831,0,.03,0,.505,.47,.505)
    m.tube(0x1a4871,0,1,0,.48,.15,.48)
    m.tube(0xffc333,0,1.26,0,.32,.39,.32,0,0,0,2)
    m.cone(0xe83931,0,1.61,0,.52,.38,.52)
  }else if(stage===2){
    for(const sign of [-1,1]){
      for(let i=0;i<8;i++)m.box(i%2?0xd96231:0xeb8542,sign*1.74,1.12-i*.77,0,1.12+i*.053,.8,1.24,0,0,.035*sign)
      m.rock(0xffaa59,sign*1.43,1.23,0,1,.87,.88)
    }
    m.box(0xc95129,0,1.62,0,4.74,.75,1.45)
    m.box(0xffb75e,0,2.03,0,4.83,.15,1.5)
  }else if(stage===3){
    for(let i=-2;i<=2;i++)m.oval(i%2?0x9188e3:0x6971bc,.42*i,.24-.12*Math.abs(i),0,.58,.73-.14*Math.abs(i),.65)
    m.box(0xffd523,.06,-.44,.66,.23,.8,.1,0,0,-.48,2)
    m.box(0xffd523,-.14,-.98,.66,.21,.81,.1,0,0,-.56,2)
    m.box(0xffd523,0,-.68,.66,.55,.14,.1,0,0,0,2)
  }else{
    m.rock(stage===4?0x9b4660:0x968bcc,0,0,0,1.15,1.12,1.1,.51,.33,.27)
    for(let i=0;i<6;i++)m.rock(stage===4?0xffad58:0x6261a0,.66*Math.sin(i*2.4),.57*Math.cos(i*2.4),.54,.31,.24,.37,i,i*2)
  }
  return m.geometry()
}
export function terrain(scene,mat,stage) {
  const r=random(884)
  const space=stage===5,canyon=stage===2
  const entries=space?[[-31,-11,54,5],[22,-10,41,3],[7,-16,58,2],[-38,14,83,3]]:
    canyon?[[-36,-19,56,16,26],[40,-19,57,17,22],[-34,-19,91,13,21],[19,-19,92,12,13],[-10,-19,136,19,15]]:
    stage===3||stage===4?[[-36,-19,63,15,15],[42,-19,77,18,16],[19,-19,118,12,11],[39,-19,130,16,19],[-83,-19,132,25,21]]:
    [[-29,-19,60,12,12,1],[32,-19,60,14,14],[-4,-19,107,8,8],[18,-19,150,14,14,1],[-65,-19,127,21,21]]
  for(let i=0;i<(space?39:canyon?30:18);i++){
    const sign=i%2?1:-1,d=126+r()*128
    const w=space?1+r()*5:6+r()*15
    entries.push([sign*((canyon?21:6)+r()*146),space?r()*52-32:-19,d,w,canyon?6+r()*25:w,i%4===0?1:0])
  }
  const sets=[0,1].map(j=>{
    const model=space?new Model().add(new T.IcosahedronGeometry(1,j),j?0x968bca:0x7474ab,0,0,0,1,.82,.93):
      canyon?mesa(r):stage===1?island(r,j):spire(r,stage===4)
    const points=entries.filter(e=>(e[5]||0)===j)
    return {mesh:repeated(scene,model,mat,points.length),points}
  })
  const object=new T.Mesh(landmark(stage),mat)
  scene.add(object)
  return (x,z,t,cameraPortrait,o)=>{
    object.visible=!!o?.active
    if(object.visible){
      object.position.copy(o.pos)
      object.scale.setScalar(Math.min(1,cameraPortrait?.59:1,Math.max(.01,(o.left+.32)*4)))
      if(stage>=4)object.rotation.set(t*.5,t*.64,0)
    }
    for(const {mesh,points} of sets){
      for(let i=0;i<points.length;i++){
        const [cx,y,d,w,h=w]=points[i]
        const depth=(d-z%270+290)%270-20
        const squeeze = stage===1 && cameraPortrait ? (cx===-29 ? .56 : .76) : 1
        const xx=(cx*squeeze-x%360+540)%360-180
        const avoid=canyon||space||h>15?Math.max(.001,Math.min(1,(Math.hypot(xx,depth)-w*.68)/14)):1
        const size=avoid*Math.min(1,Math.max(.001,(252-depth)/20))
        place(mesh,i,xx,y,-depth,w*size,h*size,w*size,space?i+.13*t:0,i*5.38+(space?.1*t:0),0)
      }
    }
  }
}

