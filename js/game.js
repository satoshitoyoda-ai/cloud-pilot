import * as T from '../lib/three.module.js'

export const stages=['Sunny Islands','Canyon','Storm','Sunset','Space']
const key='cloudPilot.v1'
const clamp=(x,a=-1,b=1)=>Math.min(b,Math.max(a,x))
export const settings={unlocked:1,stars:[0,0,0,0,0],mode:'easy',sound:true,music:true}
try{
  const v=JSON.parse(localStorage.getItem(key))
  if(v){
    if(Number.isInteger(v.unlocked))settings.unlocked=clamp(v.unlocked,1,5)
    if(v.mode==='normal')settings.mode=v.mode
    for(const k of ['sound','music'])if(typeof v[k]==='boolean')settings[k]=v[k]
    for(let i=0;i<5;i++)if(Number.isInteger(v.stars?.[i]))settings.stars[i]=clamp(v.stars[i],0,3)
  }
}catch{}
export function save(){try{localStorage.setItem(key,JSON.stringify(settings))}catch{}}

const pool=(n,init)=>Array.from({length:n},(_,i)=>({active:false,...init(i)}))
function take(items){
  for(let i=0;i<items.length;i++){
    const p=items[i]
    if(!p.active){p.active=true;p.age=0;return p}
  }
}
const aim=new T.Vector3(),level=new T.Euler(-.068,0,0,'YXZ')
const f=2*Math.tan(56*Math.PI/360)
export class Game{
  camera=new T.PerspectiveCamera(56,1,.25,400)
  ships=pool(7,id=>({id,k:id===6?3:id%3,pos:new T.Vector3(),serial:0}))
  boss=this.ships[6]
  shots=pool(12,()=>({}))
  paint=pool(24,()=>({}))
  pops=pool(32,()=>({}))
  pieces=pool(400,()=>({}))
  pickup={active:false}
  pools=[this.ships,this.shots,this.paint,this.pops,this.pieces]
  state='title';stage=1;time=0;score=0;hearts=5;hp=0
  dx=0;dy=0;pitch=0;yaw=0;roll=0;travel=0;side=0
  constructor(change,sound){this.change=change;this.sound=sound}
  get easy(){return settings.mode==='easy'}
  get flying(){return this.state==='waves'||this.state==='boss'}
  resize(w,h){
    this.w=w;this.h=h;this.short=Math.min(w,h);this.aspect=w/h
    this.camera.aspect=this.aspect;this.camera.updateProjectionMatrix()
    this.view()
  }
  enter(state){
    this.state=state
    if(!this.flying)this.steer(0,0)
    this.change()
  }
  start(stage){
    this.stage=clamp(Math.floor(stage)||1,1,5)
    for(const items of this.pools)for(const p of items)p.active=false
    this.pickup.active=false
    this.hearts=5;this.hits=this.score=this.hp=this.time=this.roll=this.pitch=this.yaw=0
    this.dx=this.dy=this.travel=this.side=this.cx=this.cy=this.shield=this.twin=0
    this.depart=this.splat=this.reload=this.round=this.bossTime=this.phase=this.throws=this.refills=0
    this.duration=60+3*this.stage
    this.nextWave=0;this.nextPaint=2.5;this.nextGift=10;this.gifts=0;this.grumpy=false
    this.view();this.enter('waves')
  }
  pause(){
    if(this.flying){this.beforePause=this.state;this.enter('paused')}
  }
  resume(){if(this.state==='paused')this.enter(this.beforePause)}
  beginBoss(){
    if(this.state!=='waves')return
    for(const ship of this.ships)ship.active=false
    this.hp=this.maxHp=(this.easy?202:270)+this.stage*4
    this.boss.active=true;this.boss.serial++;this.grumpy=false
    this.nextWave=this.time+3;this.nextPaint=this.time+2
    this.enter('boss');this.sound('warning')
  }
  steer(x,y){this.dx=clamp(x);this.dy=clamp(y)}
  view(){
    this.camera.rotation.set(-.068+this.pitch,this.yaw,this.roll,'YXZ')
    this.camera.updateMatrixWorld()
    this.x=-Math.tan(this.yaw)/(f*this.aspect)
    this.y=-Math.tan(this.pitch)/f
  }
  // Coordinates are fractions of the neutral view. Keep the formation's
  // centre near the heading, with enough lag to let a child overtake it.
  place(p,x,y,d,size,bank){
    p.x=x;p.y=y;p.bank=bank;p.turn=clamp(-x*.66,-.36,.36)
    p.pos.set(x*d*f*this.aspect,(.024-y)*d*f,-d).applyEuler(level)
    p.size=size*Math.min(1,this.aspect*.85)
    aim.copy(p.pos).project(this.camera)
    p.u=.5+aim.x*.5;p.v=.5-aim.y*.5
    p.gap=Math.hypot((p.u-.5)*this.w,(p.v-.476)*this.h)/this.short
  }
  wave(){
    const boss=this.state==='boss',count=boss?3:5+(this.round%2)
    for(let i=0;i<count;i++){
      const p=this.ships[i]
      p.active=true;p.serial++;p.born=this.time;p.type=boss?4:this.round%4
      p.slot=i-(count-1)/2;p.angle=i*2*Math.PI/count;p.sign=this.round%2?1:-1
    }
    this.round++;this.nextWave=this.time+(boss?9:this.duration/11)
  }
  formation(dt){
    this.cx+=(this.x*.68-this.cx)*dt*.69
    this.cy+=(this.y*.6-this.cy)*dt*.69
    if(this.time>=this.nextWave&&this.state!=='leaving')this.wave()
    for(let i=0;i<6;i++){
      const p=this.ships[i]
      if(!p.active)continue
      const t=this.time-p.born,j=p.slot,a=p.angle+t*.59
      if(t>(p.type===4?7:this.duration/11-.01)){p.active=false;continue}
      let x=j*.124,y=-.085+.035*Math.sin(t*1.45+j),d=36-2.1*t+2*Math.sin(a)
      if(p.type===1)y+=Math.abs(j)*.069-.105
      if(p.type===2){x=.234*Math.cos(a);y=-.055+.16*Math.sin(a)}
      if(p.type===3){x=p.sign*(.34*Math.sin(t*.81-j*.47-1.9));y=.13*Math.cos(t*1.4-j*.6)-.09}
      if(p.type===4){x=j*.306+.092*Math.sin(a);y=.085+.048*Math.sin(t*1.2+i);d=26+3*Math.sin(a)
        // Keep escorts below the face when they cross the boss.
        if(Math.abs(x-.235*Math.sin(this.phase))<.19)y=Math.max(y,.108-.079*Math.sin(this.phase*1.8+.6))}
      else x+=.085*Math.sin(t*1.16)
      this.place(p,clamp(this.cx+x,-.41,.41),clamp(this.cy+y,-.255,.205),d+Math.max(0,1-t)*22,1.36,.21*Math.sin(t*1.3+i))
    }
    if(this.boss.active){
      const a=this.phase,b=this.depart||0
      this.place(this.boss,clamp(this.cx+.235*Math.sin(a),-.38,.38),
        clamp(this.cy-.093-.079*Math.sin(a*1.8+.6),-.25,.145)-b*b*.33,
        49+3*Math.cos(a)+Math.max(0,1-this.bossTime)*28+b*22,4.12,.15*Math.cos(a)+b*b*5)
    }
  }
  pop(p,size,count){
    const flash=take(this.pops)
    if(flash){flash.u=p.u;flash.v=p.v+(p===this.boss&&size<1?.063:0);flash.size=size}
    for(let i=0;i<count;i++){
      const q=take(this.pieces)
      if(!q)break
      const a=i*2.4+this.time,r=(65+Math.random()*154)*size
      q.u=p.u;q.v=p.v+(p===this.boss&&size<1?.063:0);q.vx=Math.sin(a)*r;q.vy=Math.cos(a)*r-76*size
      q.spin=a;q.color=i%6;q.size=size;q.life=.44+Math.random()*.51
    }
  }
  fire(dt){
    this.reload-=dt
    if(this.reload<=0){
      this.reload+=.2
      let target=null,best=Infinity
      for(let i=0;i<7;i++){
        const p=this.ships[i],big=i===6
        const radius=(this.easy?.222:.087)+(big?.068:0)
        if(p.active&&p.gap<radius&&p.gap<best){target=p;best=p.gap}
      }
      this.sound('pew')
      for(let i=0;i<(this.twin>0?2:1);i++){
        const b=take(this.shots)
        b.dir=(this.round+i+Math.floor(this.time*5+.1))%2?1:-1
        b.target=target;b.serial=target?.serial
      }
    }
    for(let i=0;i<this.shots.length;i++){
      const b=this.shots[i]
      if(!b.active)continue
      b.age+=dt
      const p=b.target
      if(p&&(!p.active||p.serial!==b.serial))b.target=null
      if(b.age<.46)continue
      b.active=false
      if(!b.target)continue
      if(p===this.boss){
        this.hp--;this.score+=10
        this.pop(p,.36,4)
        if(!this.grumpy&&this.hp<=this.maxHp/2){
          this.grumpy=true;this.sound('warning');this.nextPaint=this.time+.8
        }
        if(this.hp===0){
          this.score+=500;this.pop(p,2.4,180);this.sound('clear')
          for(const item of this.paint)item.active=false
          for(const shot of this.shots)shot.active=false
          for(let j=0;j<6;j++)this.ships[j].active=false
          this.pickup.active=false;this.depart=0;this.enter('leaving');return
        }
      }else{
        p.active=false;this.score+=50;this.pop(p,1,32);this.sound('pop')
      }
    }
  }
  volley(){
    let p=this.boss
    if(!p.active){
      for(let i=0;i<6;i++){
        const candidate=this.ships[(i+this.throws)%6]
        if(candidate.active){p=candidate;break}
      }
    }
    if(!p.active){this.nextPaint=this.time+.4;return}
    const big=p===this.boss,angry=big&&this.grumpy
    this.nextPaint=this.time+(big?(this.easy?5:3.65)*(angry?.73:1):(this.easy?5.9:3.65))
    const count=big?(this.easy?2:3)+(angry?1:0):1
    this.sound('whoosh')
    for(let i=0;i<count;i++){
      const b=take(this.paint)
      if(!b)break
      const offset=i===0?0:(i%2?1:-1)*Math.ceil(i/2)*.143
      b.life=(this.easy?3.35:2.18)+i*.12
      b.x0=p.x;b.y0=p.y;b.color=(this.throws+i)%4
      b.x=this.x+offset/this.aspect;b.y=this.y+(i?.085*Math.sin(this.throws+i):0)
    }
    this.throws++
  }
  hazards(dt){
    if(this.time>=this.nextPaint)this.volley()
    for(let i=0;i<this.paint.length;i++){
      const b=this.paint[i]
      if(!b.active)continue
      b.age+=dt
      const a=b.age/b.life
      b.u=.5+b.x0*(1-a)+b.x*a-this.x
      b.v=.476+b.y0*(1-a)+b.y*a-this.y-.1*Math.sin(Math.PI*a)
      if(a<1)continue
      b.active=false
      if(this.shield>0||Math.hypot((b.u-.5)*this.w,(b.v-.476)*this.h)>this.short*.078)continue
      this.shield=1.5;this.splat=1.16;this.color=b.color;this.sound('splat')
      this.hits++;this.hearts--
      if(this.hearts===0){
        if(!this.easy){this.enter('retry');return}
        this.hearts=5;this.refills++;this.sound('refill')
      }
    }
  }
  giftsTick(dt){
    const p=this.pickup
    if(this.time>=this.nextGift){
      p.active=true;p.age=0;p.heart=this.gifts++%2===0
      p.x=clamp(this.cx+.135*Math.sin(this.time*2),-.29,.29)
      p.y=clamp(this.cy-.05,-.18,.1);this.nextGift+=14
    }
    if(!p.active)return
    p.age+=dt;p.u=.5+p.x-this.x;p.v=.476+p.y-this.y+.035*Math.sin(p.age*2)
    if(p.age>1&&Math.hypot((p.u-.5)*this.w,(p.v-.476)*this.h)<this.short*(this.easy?.16:.112)){
      if(p.heart)this.hearts=Math.min(5,this.hearts+1)
      else this.twin=10
      this.score+=100;this.sound('gift');this.pop(p,.85,18);p.active=false
    }else if(p.age>6)p.active=false
  }
  tick(dt){
    if(!this.flying&&this.state!=='leaving')return
    this.time+=dt
    const factor=1-Math.exp(-dt*5.8)
    this.roll+=(-this.dx*.32-this.roll)*factor
    this.pitch+=(-this.dy*.285-this.pitch)*factor
    this.yaw+=(-this.dx*Math.atan(.44*f*this.aspect)-this.yaw)*factor
    this.travel+=dt*15*Math.cos(this.yaw);this.side-=dt*15*Math.sin(this.yaw)
    this.view()
    this.shield=Math.max(0,this.shield-dt);this.splat=Math.max(0,this.splat-dt);this.twin=Math.max(0,this.twin-dt)
    for(let i=0;i<this.pops.length;i++){
      const p=this.pops[i]
      if(p.active&&(p.age+=dt)>.28)p.active=false
    }
    for(let i=0;i<this.pieces.length;i++){
      const p=this.pieces[i]
      if(p.active&&(p.age+=dt)>p.life)p.active=false
    }
    if(this.state==='waves'&&this.time>=this.duration)this.beginBoss()
    if(this.state==='boss'){
      this.bossTime+=dt;this.phase+=dt*(this.grumpy?.91:.61)*(this.easy?.86:1)
    }
    this.formation(dt)
    if(this.state==='leaving'){
      this.depart+=dt
      if(this.depart>=2.2){
        this.boss.active=false;this.depart=0
        this.stars=this.hits<=1?3:this.hits<=4?2:1
        const i=this.stage-1
        settings.stars[i]=Math.max(settings.stars[i],this.stars)
        settings.unlocked=Math.max(settings.unlocked,Math.min(5,this.stage+1))
        save();this.enter('clear')
      }
      return
    }
    this.giftsTick(dt);this.hazards(dt)
    if(this.flying)this.fire(dt)
  }
}
