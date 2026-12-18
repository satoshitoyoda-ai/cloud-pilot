import * as T from '../lib/three.module.js'
import {Model,tau,repeated,place} from './shapes.js'

const ink=0x192444, rubber=0x283961, ice=0x3dfaff,cream=0xfff7da,gold=0xffad09,red=0xff3b26
const sides=[-1,1]
function visor(m,z,wide=1){
  m.oval(rubber,0,.005,z-.055,1.02*wide,.584,.34)
  m.oval(0x07112d,0,0,z,.962*wide,.515,.34,0,0,0,.13)
  for(const s of sides){
    const x=s*.383*wide
    m.oval(ice,x,-.024,z+.318,.129*wide,.201,.051,0,s*.14,0,-2.15)
    m.bead(0xffffff,x-.025,.026,z+.369,.044,.054,.022,0,0,0,-4)
    m.bead(ink,x,.197,z+.36,.298*wide,.083,.052,0,0,s*.39)
    m.bead(cream,x,.244,z+.37,.269*wide,.052,.045,0,0,s*.39,1.8)
    m.bead(0xff8185,s*.687*wide,-.126,z+.238,.096,.035,.03,0,0,0,2)
    m.bead(ice,s*.065,-.194,z+.347,.084,.025,.017,0,0,-s*.32,2)
  }
}
function drone(k){
  const m=new Model(),col=[gold,0xfa315f,0x8141f6][k]
  m.oval(col,0,0,0,1.13,.94,.94)
  m.oval(cream,0,-.304,.045,1.04,.69,.91)
  m.oval(col,0,.14,.093,1.09,.78,.91)
  m.tube(ink,0,-.936,0,.359,.158,.359)
  m.bead(ice,0,-1.02,0,.255,.136,.255,0,0,0,2)
  for(const s of sides){
    m.tube(rubber,s*1.254,.128,0,.105,.823,.105,0,0,s*1.23)
    m.oval(col,s*1.584,.321,0,.318,.302,.311)
    m.tube(cream,s*1.584,.424,0,.311,.112,.311)
    m.tube(ink,s*1.584,.625,0,.107,.31,.107)
    m.bead(gold,s*1.584,.806,0,.115,.085,.115)
    m.oval(col,s*.971,-.049,.29,.192,.335,.27)
    m.bead(cream,s*.19,.792,.55,.095,.061,.045)
  }
  if(k===1)m.cone(0xffc12c,0,1.018,0,.184,.372,.28)
  if(k===2)for(const s of sides)m.cone(gold,s*.505,.933,0,.134,.355,.152,0,0,-s*.41)
  visor(m,.792,.924)
  return m
}
function engine(m,x,y,z,col){
  m.oval(col,x,y,z,.347,.34,.62)
  m.tube(cream,x,y,z+.32,.302,.14,.302,Math.PI/2)
  m.oval(ink,x,y,z+.555,.266,.266,.105)
  m.hoop(ice,x,y,z+.653,.176,.176,.176,0,0,0,2)
  m.bead(gold,x,y,z+.675,.071,.071,.045)
}
function boss(stage){
  const m=new Model()
  if(stage===1){
    // Tangerine airship with a cream belly and a pair of ducted fans.
    m.oval(0xfa451c,0,.09,0,2.34,1.16,1.17)
    m.oval(cream,0,-.16,0,2.25,.971,1.129)
    m.oval(0xff5715,0,.19,0,2.315,1.062,1.179)
    for(const s of sides){
      for(const [x,w,col] of [[1.488,.195,cream],[1.809,.067,gold]]){
        const ribbon=new T.SphereGeometry(1,28,5,0,tau,Math.acos((x+w/2)/2.34),Math.acos((x-w/2)/2.34)-Math.acos((x+w/2)/2.34))
        m.add(ribbon,col,0,.094,0,1.213,2.386,1.219,0,0,-s*Math.PI/2)
      }
      m.oval(red,s*2.099,.478,-.42,.372,.807,.127,0,0,-s*.583)
      m.oval(gold,s*2.247,.04,-.236,.573,.132,.458)
      engine(m,s*1.361,-.77,.238,gold)
      m.bead(ice,s*.32,-1.152,.55,.074,.063,.062,0,0,0,2)
    }
    m.oval(rubber,0,-.972,0,.847,.342,.65)
    m.tube(rubber,0,1.353,0,.043,.4,.043)
    m.bead(gold,0,1.576,0,.142,.142,.142)
    visor(m,1.063,1.11)
  }else if(stage===2){
    m.oval(0x2554d4,0,.04,0,1.48,1.038,1.12)
    m.oval(gold,0,.343,0,1.421,.826,1.038)
    for(const s of sides){
      m.box(0x324896,s*1.637,-.076,0,1.887,.42,1.211,0,0,.12*s)
      m.box(gold,s*1.866,.179,.02,1.213,.139,1.336,0,0,.12*s)
      m.oval(red,s*2.373,.44,-.103,.132,.721,.503,0,0,-s*.33)
      for(let j=0;j<2;j++)engine(m,s*(1.393+j*.69),-.245,.464,0x395ccb)
      m.box(cream,s*.421,1.027,0,.245,.596,.419,0,0,-s*.18)
    }
    visor(m,1.03)
  }else if(stage===3){
    for(let i=0;i<9;i++){
      const a=i*tau/9
      m.oval(i%2?0xafbdff:0xd7f5ff,Math.cos(a)*1.46,.266+.592*Math.sin(a),0,.809,.765,.804)
    }
    m.oval(0x723ade,0,-.033,.552,1.35,1.029,.91)
    for(const s of sides){
      engine(m,s*1.45,-.436,.61,0x743ddc)
      m.tube(gold,s*1.032,1.061,0,.079,.99,.079,0,0,-s*.34)
      m.bead(ice,s*1.19,1.521,0,.176,.176,.176,0,0,0,2)
      m.box(gold,s*.73,-1.02,.3,.271,.56,.29,0,0,-s*.45)
    }
    visor(m,1.34)
  }else if(stage===4){
    for(let i=0;i<12;i++){
      const a=i*tau/12
      m.oval(i%2?red:gold,Math.cos(a)*1.432,Math.sin(a)*1.432,0,.591,.253,.25,0,0,a+.37)
    }
    m.oval(red,0,0,0,1.44,1.44,.72)
    m.hoop(cream,0,0,.478,1.182,1.182,1.182)
    m.oval(0xff9700,0,0,.45,1.172,1.172,.75)
    visor(m,1.071)
  }else{
    m.oval(0x7beffd,0,.374,0,1.295,1.093,1.224)
    m.oval(0x612fc3,0,-.23,0,2.431,.679,1.807)
    m.oval(0xff42ae,0,-.151,0,2.408,.388,1.879)
    m.oval(rubber,0,-.737,0,1.095,.463,1.017)
    for(let i=-4;i<=4;i++){
      const a=i*.339
      m.bead(gold,2.274*Math.sin(a),-.23,1.831*Math.cos(a),.113,.104,.092,0,0,0,2)
    }
    m.tube(ink,0,1.55,0,.047,.45,.047)
    m.bead(0xff3b99,0,1.809,0,.183,.183,.183)
    visor(m,1.798)
  }
  return m
}

export function fleet(scene,material,stage){
  const bodies=[0,1,2].map(k=>repeated(scene,drone(k),material,2))
  const tint=new T.Color()
  for(const mesh of bodies)mesh.setColorAt(0,tint)
  material.uniforms.flash={value:0}
  const prop=new Model()
  for(const s of sides)prop.bead(ink,s*.4,0,0,.452,.046,.131)
  const rotors=repeated(scene,prop,material,12)
  const chief=new T.Mesh(boss(stage).geometry(),material)
  scene.add(chief)
  const a=new T.Object3D(),b=new T.Object3D()
  const counts=[0,0,0],meshes=[...bodies,rotors]
  return (ships,t)=>{
    counts.fill(0)
    let j=0
    for(const ship of ships){
      const {pos,k,bank,size,active}=ship
      if(k===3){
        chief.visible=active
        if(!active)continue
        chief.position.copy(pos)
        const r=ship.flash/.145
        // Cubic fade: a sharp white blink per hit, so steady fire never leaves the boss washed out.
        material.uniforms.flash.value=r?r*r*r:-Math.max(0,ship.wind)*.6
        chief.scale.set(size*(1+.09*r),size*(1-.13*r),size)
        chief.rotation.set(.085,ship.turn+.08*Math.sin(t),bank+.07*Math.sin(ship.flash*36))
        continue
      }
      if(!active)continue
      a.position.copy(pos);a.rotation.set(.14,ship.turn,bank);const r=ship.flash/.145
      a.scale.set(size*(1+.24*r),size*(1-.35*r),size);a.updateMatrix()
      tint.r=r||-Math.max(0,ship.wind)
      tint.g=ship.kind==='gold'?1:0
      bodies[k].setColorAt(counts[k],tint)
      bodies[k].instanceColor.needsUpdate=true
      bodies[k].setMatrixAt(counts[k]++,a.matrix)
      for(const s of sides){
        b.position.set(s*1.584,.756,0)
        b.rotation.set(0,t*40*s+ship.id*2,0);b.updateMatrix()
        rotors.setMatrixAt(j++,b.matrix.premultiply(a.matrix))
      }
    }
    for(let i=0;i<4;i++){
      const mesh=meshes[i]
      mesh.count=i===3?j:counts[i]
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}

