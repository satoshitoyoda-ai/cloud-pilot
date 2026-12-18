import * as T from '../lib/three.module.js'

export const stages=['Sunny Islands','Canyon','Storm','Sunset','Space']
const key='cloudPilot.v1'
const clamp=(x,a=-1,b=1)=>Math.min(b,Math.max(a,x))
export const settings={gun:0,unlocked:1,stars:[0,0,0,0,0],mode:'easy',sound:true,music:true}
try{
  const v=JSON.parse(localStorage.getItem(key))
  if(v){
    if(Number.isInteger(v.unlocked))settings.unlocked=clamp(v.unlocked,1,5)
    if(Number.isInteger(v.gun)&&v.gun>=0&&v.gun<Math.min(4,settings.unlocked))settings.gun=v.gun
    if(v.mode==='normal')settings.mode=v.mode
    for(const k of ['sound','music'])if(typeof v[k]==='boolean')settings[k]=v[k]
    for(let i=0;i<5;i++)if(Number.isInteger(v.stars?.[i]))settings.stars[i]=clamp(v.stars[i],0,3)
  }
}catch{}
export function save(){try{localStorage.setItem(key,JSON.stringify(settings))}catch{}}

export const guns=['Star Blaster','Triple Star','Rainbow Beam','Firework Rockets']
const rates=[.2,.34,.2,.94],center={u:.5,v:.476}
const patterns=[
  ['hover','hover','hover','zig','hover'],['zig','plate','hover','hover','dive'],
  ['gold','hover','zig','plate','hover'],['dive','hover','plate','zig','zig'],
  ['plate','zig','hover','hover','gold'],['hover','dive','zig','plate','hover'],
  ['zig','plate','gold','hover','dive'],['hover','zig','plate','hover','zig']
]
const ringX=[-.117,.04,.176,.01,-.15],ringY=[-.04,-.118,-.03,.064,-.045]
const obstacleTimes=[8.6,29.4,38.6]
function age(items,dt,life){
  for(let i=0;i<items.length;i++){
    const p=items[i]
    if(p.active&&(p.age+=dt)>(life||p.life))p.active=false
  }
}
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
  shots=pool(24,()=>({}))
  paint=pool(24,()=>({}))
  pops=pool(32,()=>({}))
  pieces=pool(400,()=>({}))
  words=pool(20,()=>({}))
  rings=pool(5,()=>({}))
  obstacle={pos:new T.Vector3()}
  contact={}
  pickup={active:false}
  pools=[this.ships,this.shots,this.paint,this.pops,this.pieces,this.words,this.rings]
  state='title';stage=1;time=0;score=0;hearts=5;hp=0;combo=0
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
    this.shotNumber=this.stop=this.shake=this.bull=this.weak=this.damageStage=this.reaction=0
    this.retryDelay=this.refill=this.combo=this.chain=this.ringCount=this.boost=this.newGun=0
    this.obstacle.active=this.beam=false;this.lastObstacle=-1;this.kick=1
    for(const p of this.rings)p.passed=false
    this.duration=42+this.stage
    this.nextWave=0;this.nextPaint=2.5;this.nextGift=9;this.gifts=0;this.grumpy=false
    this.view();this.enter('waves')
  }
  pause(){
    if(this.flying){this.beforePause=this.state;this.enter('paused')}
  }
  resume(){if(this.state==='paused')this.enter(this.beforePause)}
  beginBoss(){
    if(this.state!=='waves')return
    for(const ship of this.ships)ship.active=false
    for(const b of this.paint)b.active=false
    this.pickup.active=false
    this.hp=this.maxHp=this.chunk=(this.easy?133:181)+this.stage*2
    this.nextWeak=3.5;this.boss.flash=this.boss.wind=this.boss.edge=0
    this.obstacle.active=false
    for(const p of this.rings)p.active=false
    for(const p of this.shots)p.active=false
    this.nextGift=this.time+9;this.gifts=0
    this.boss.active=true;this.boss.serial++;this.grumpy=false
    this.nextWave=this.time+6;this.nextPaint=this.time+2
    this.enter('boss');this.sound('warning')
  }
  steer(x,y){this.dx=clamp(x);this.dy=clamp(y)}
  view(){
    const j=this.shake||0
    this.camera.rotation.set(-.068+this.pitch+j*.022*Math.sin(78*this.time),this.yaw+j*.025*Math.cos(65*this.time),this.roll+j*.21*(this.kick||1),'YXZ')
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
    p.unit=p.size*this.h/(d*f)
    aim.copy(p.pos).project(this.camera)
    p.u=.5+aim.x*.5;p.v=.5-aim.y*.5
    p.gap=Math.hypot((p.u-.5)*this.w,(p.v-.476)*this.h)/this.short
  }
  wave(){
    const escort=this.state==='boss',n=escort?2:5
    for(let i=0;i<n;i++){
      const p=this.ships[i]
      p.active=true;p.serial++;p.born=this.time;p.type=escort?4:this.round%4
      p.slot=i-(n-1)/2;p.angle=i*2*Math.PI/n;p.sign=this.round%2?1:-1
      p.kind=escort?'hover':patterns[this.round%patterns.length][i]
      p.life=p.kind==='plate'?3:1
      p.flash=p.wind=p.edge=p.dead=p.reserved=0
    }
    this.round++
    this.nextWave=this.time+(escort?11:4.6)
  }
  formation(dt){
    this.cx+=(this.x*.55-this.cx)*dt*.69
    this.cy+=(this.y*.48-this.cy)*dt*.69
    const course=this.state==='waves'&&this.time>=13.8&&this.time<22.5
    if(!course&&this.time>=this.nextWave&&this.state!=='leaving')this.wave()
    for(let i=0;i<6;i++){
      const p=this.ships[i]
      if(!p.active)continue
      p.flash=Math.max(0,p.flash-dt);p.edge=Math.max(0,p.edge-dt)
      if(p.dead){if((p.dead-=dt)<=0)p.active=false;continue}
      const t=this.time-p.born,j=p.slot,a=p.angle+t*.59
      if(course||t>(p.type===4?6:4.59)){p.active=false;continue}
      let x=j*.139,y=-.08+.04*Math.sin(t*1.45+j),d=36-2.1*t+2*Math.sin(a)
      if(p.type===1)y+=Math.abs(j)*.069-.085
      if(p.type===2){x=.238*Math.cos(a);y=-.05+.155*Math.sin(a)}
      if(p.type===3){x=p.sign*.34*Math.sin(t*.81-j*.47-1.9);y=.13*Math.cos(t*1.4-j*.6)-.09}
      if(p.type===4){x=j*.59+.05*Math.sin(a);y=.055+.048*Math.sin(t*1.2+i);d=30+3*Math.sin(a)}
      else x+=.066*Math.sin(t*1.16)
      let size=1.36,bank=.21*Math.sin(t*1.3+i)
      if(p.kind==='zig'){
        x+=.082*Math.sin(4*t+i);y+=.057*Math.cos(3*t);bank=.49*Math.cos(4*t+i)
      }else if(p.kind==='gold'){
        x=p.sign*(.49-t*.27);y=-.18+.065*Math.sin(t*2.7);bank=-.32*p.sign
        if(t>3.72){p.active=false;continue}
      }else if(p.kind==='dive'){
        const u=clamp((t-.7)/2.65,0,1)
        x=p.sign*.285*(1-u*u);y=-.21+.27*u-.06*u*u
        d=42-35*u*u;bank=-p.sign*.5*(1-u)
        if(u>=1){
          p.active=false
          if(p.gap<.145)this.bump(i%4,this.easy)
          else this.dodge()
          continue
        }
      }
      this.place(p,clamp(this.cx+x,-.49,.49),clamp(this.cy+y,-.255,.205),d+Math.max(0,1-t)*22,size,bank)
    }
    const p=this.boss
    if(p.active){
      p.flash=Math.max(0,p.flash-dt);p.edge=Math.max(0,p.edge-dt)
      const a=this.phase,b=this.depart,stun=this.reaction,dizzy=this.hp<this.maxHp*.15
      const wob=dizzy?.043*Math.sin(this.time*7):0
      this.place(p,clamp(this.cx+.205*Math.sin(a)+wob,-.36,.36),
        clamp(this.cy-.076-.064*Math.sin(a*1.8+.6)+wob*.6,-.235,.145)-b*b*.33,
        48+3*Math.cos(a)+Math.max(0,1-this.bossTime)*28+b*22+8*Math.sin(stun*4.48),
        4.12,.117*Math.cos(a)+b*b*5+wob*6+.16*Math.sin(stun*16)*stun)
      // Project the hatch on the lower fuselage, independent of the aim magnet.
      this.coreU=p.u+Math.sin(p.bank)*p.unit*.91/this.w
      this.coreV=p.v+Math.cos(p.bank)*p.unit*.91/this.h
    }
  }
  pop(p,size,count,kind=0){
    const flash=take(this.pops)
    if(flash){flash.u=p.u;flash.v=p.v;flash.size=size}
    for(let i=0;i<count;i++){
      const q=take(this.pieces)
      if(!q)break
      const a=i*2.4+this.time,r=(65+Math.random()*172)*size
      q.u=p.u;q.v=p.v;q.vx=Math.sin(a)*r;q.vy=Math.cos(a)*r-76*size
      if(kind===2){
        const side=p.u>.5?1:-1
        q.u+=side*1.57*p.unit/this.w
        q.vx=side*(32+Math.abs(q.vx)*.54);q.vy-=36
      }
      q.spin=a;q.color=kind===1&&i%2?6:kind===2?7+i%3:kind===3?10:kind===4?11+i%5:i%6
      q.size=size;q.life=.44+Math.random()*.51
    }
  }
  label(text,u,v,life=.85){
    // Retire the older bubble when adjacent robots pop together.
    if(text[0]==='+'){
      for(let i=0;i<this.words.length;i++){
        const q=this.words[i]
        if(q.active&&q.text[0]==='+'&&Math.abs(q.u-u)*this.w<.223*this.short&&Math.abs(q.v-v)*this.h<.157*this.short)q.active=false
      }
    }
    const p=take(this.words)
    if(p){p.text=text;p.u=u;p.v=v;p.life=life}
  }
  selectGun(id){
    if(!Number.isInteger(id)||id<0||id>=Math.min(settings.unlocked,4))return false
    settings.gun=id;save();this.beam=false;this.sound('switch',id)
    this.change();return true
  }
  openWeakSpot(){if(this.state==='boss')this.weak=2.4}
  target(lane){
    let best=Infinity,target=null
    for(let i=0;i<7;i++){
      const p=this.ships[i],big=i===6
      if(!p.active||p.dead||(!big&&p.reserved>=p.life))continue
      if(big&&lane)continue
      const gap=lane?Math.hypot((p.u-.5)*this.w/this.short-lane*.18,(p.v-.476)*this.h/this.short):p.gap
      const radius=(this.easy?.222:.087)+(big?.068:0)
      if(gap<radius&&gap<best){target=p;best=gap}
    }
    return target
  }
  aimAt(b,p,lane){
    b.target=p;b.serial=p?.serial;b.lane=lane
    b.crit=p===this.boss&&this.weak>0&&
      Math.hypot((this.coreU-.5)*this.w,(this.coreV-.476)*this.h)<this.short*(this.easy?.077:.042)
    b.u=.5+lane*.18*this.short/this.w;b.v=.476
    if(p)this.track(b)
  }
  track(b){
    const p=b.target
    b.u=b.crit?this.coreU:p.u
    b.v=b.crit?this.coreV:p.v+(p===this.boss?.64*p.unit/this.h:0)
  }
  damage(p,b,amount){
    if(p.dead||!p.active||!this.flying)return
    p.flash=.145
    if(p!==this.boss){
      if(--p.life>0){
        this.pop(p,.98,2,3);this.sound('plate');return
      }
      p.dead=.105;p.wind=0
      const bonus=p.kind==='gold'
      this.combo=this.chain>0?this.combo+1:1;this.chain=1.5
      const mult=Math.min(5,this.combo)
      this.score+=(bonus?500:50)*mult
      this.pop(p,bonus?1.56:1.19,bonus?96:49,bonus?1:0)
      this.label(bonus?'+500':'+50',p.u,p.v,.73)
      this.sound('pop',mult)
      if(mult>1)this.sound('combo',mult)
      this.stop=.04
      return
    }
    const critical=b.crit
    this.hp=Math.max(0,this.hp-amount*(critical?3:1))
    this.score+=critical?30:10
    this.sound('ouch',1-this.hp/this.maxHp)
    if(critical&&this.bull<=0){
      this.bull=.6;this.label('BULLSEYE!',b.u,b.v-.16,.58);this.sound('bull')
      this.pop(b,.95,21)
    }
    if(this.hp<=0){
      this.score+=500;this.pop(p,2.65,240,4);this.sound('clear')
      for(const item of this.paint)item.active=false
      for(const shot of this.shots)shot.active=false
      for(let j=0;j<6;j++)this.ships[j].active=false
      this.pickup.active=this.beam=false;this.depart=0;this.enter('leaving');return
    }
    const stage=Math.floor((1-this.hp/this.maxHp)*4+1e-8)
    if(stage>this.damageStage){
      this.damageStage=stage
      this.reaction=.7;this.shake=.19;this.sound('warning')
      this.pop(p,.92,9,2)
      if(stage>=2&&!this.grumpy){this.grumpy=true;this.nextPaint=this.time+.85}
    }
  }
  fire(dt){
    const gun=settings.gun,superOn=this.twin>0
    this.beam=gun===2
    this.reload-=dt
    if(this.beam)this.aimAt(this.contact,this.target(0),0)
    if(this.reload<=0){
      this.reload+=rates[gun]
      if(this.beam){
        const b=this.contact
        if(b.target){this.pop(b,.44,5);this.damage(b.target,b,superOn?1.72:1.32)}
      }else{
        this.sound(gun===0?'pew':gun===1?'triple':'rocket')
        const n=gun===1?(superOn?5:3):(superOn?2:1)
        for(let i=0;i<n;i++){
          const b=take(this.shots)
          if(!b)break
          const lane=gun===1?(i%2?1:-1)*Math.ceil(i/2):0
          b.gun=gun;b.dir=n===1?(this.shotNumber++%2?1:-1):gun===1?lane:i?1:-1
          b.life=gun===3?.57:.32
          const p=this.target(lane)
          this.aimAt(b,p,lane)
          if(p&&p!==this.boss)p.reserved++
        }
      }
    }
    for(let i=0;i<this.shots.length;i++){
      const b=this.shots[i]
      if(!b.active)continue
      b.age+=dt
      const p=b.target
      if(p&&(!p.active||p.dead||p.serial!==b.serial))b.target=null
      if(b.target)this.track(b)
      if(b.age<b.life)continue
      b.active=false
      if(b.target&&p!==this.boss)p.reserved--
      if(b.gun===3){
        this.pop(b,1.35,63,4);this.sound('boom')
        for(let j=0;j<7;j++){
          const q=this.ships[j]
          if(!q.active||q.dead||Math.hypot((q.u-b.u)*this.w,(q.v-b.v)*this.h)>.19*this.short)continue
          this.damage(q,b,5.1)
        }
      }else if(b.target){
        this.pop(b,b.crit?.75:.56,10);this.damage(p,b,b.gun===1?1.76:1)
      }
    }
  }
  windUp(){
    let p=this.boss
    if(!p.active){
      for(let i=0;i<6;i++){
        const q=this.ships[(i+this.throws)%6]
        if(q.active&&!q.dead&&q.kind!=='gold'&&q.kind!=='dive'){p=q;break}
      }
    }
    if(!p.active||p.wind>0){this.nextPaint=this.time+.35;return}
    p.wind=this.easy?1:.7;this.sound('whistle',p.wind)
    this.nextPaint=this.time+(p===this.boss?(this.easy?5.4:4.85)*(this.grumpy?.79:1):4.25)
  }
  volley(p){
    const big=p===this.boss,angry=big&&this.grumpy
    const count=big?(this.easy?2:3)+(angry?1:0):1
    this.sound('whoosh');p.edge=.55
    for(let i=0;i<count;i++){
      const b=take(this.paint)
      if(!b)break
      const angle=(angry?this.throws*1.35:0)+(i-1)*Math.PI*2/(count-1||1)
      b.life=(this.easy?3.05:2.28)+i*.13
      b.x0=p.u-.5+this.x;b.y0=p.v-.476+this.y;b.color=(this.throws+i)%4
      b.x=this.x+(i?.17*Math.cos(angle)*this.short/this.w:0)
      b.y=this.y+(i?.149*Math.sin(angle)*this.short/this.h:0)
      b.main=!i
    }
    // Grumpy bosses occasionally follow through while their last paint is in flight.
    if(angry&&this.throws%3===0)this.nextPaint=this.time+(this.easy?2.44:1.94)
    this.throws++
  }
  dodge(){
    this.score+=15;this.label('Dodge!',.5,.32,.62);this.sound('dodge')
  }
  bump(color,gentle=false){
    if(this.shield>0||this.retryDelay>0)return
    this.shake=.3;this.kick=color%2?1:-1
    this.pop(center,.83,22)
    if(gentle){this.sound('boing');return}
    this.shield=1.5;this.splat=1.16;this.color=color;this.sound('splat')
    this.hits++;this.hearts--;this.lost=this.hearts
    if(this.hearts===0){
      if(!this.easy){this.retryDelay=.62;return}
      this.hearts=5;this.refills++;this.refill=1.8;this.sound('refill')
    }
  }
  hazards(dt){
    if(this.time>=this.nextPaint&&(this.state==='boss'||this.time<9.7||this.time>22.8))this.windUp()
    for(let i=0;i<7;i++){
      const p=this.ships[i]
      if(p.active&&p.wind>0&&(p.wind-=dt)<=0)this.volley(p)
    }
    for(let i=0;i<this.paint.length;i++){
      const b=this.paint[i]
      if(!b.active)continue
      b.age+=dt
      const a=b.age/b.life
      b.landU=.5+b.x-this.x;b.landV=.476+b.y-this.y
      b.u=b.landU+(b.x0-b.x)*(1-a)+.021*Math.sin(a*16)*Math.sin(Math.PI*a)
      b.v=b.landV+(b.y0-b.y)*(1-a)-.13*Math.sin(Math.PI*a)
      if(a<1)continue
      b.active=false
      if(Math.hypot((b.landU-.5)*this.w,(b.landV-.476)*this.h)<=this.short*.078)this.bump(b.color)
      else if(b.main&&!this.shield)this.dodge()
    }
  }
  course(){
    const t=this.time
    for(let i=0;i<this.rings.length;i++){
      const p=this.rings[i],left=16.4+i*1.38-t
      p.active=left<4.05&&left>-.23
      if(!p.active)continue
      p.boost=i===2||i===4
      p.u=.5+ringX[i]-this.x;p.v=.476+ringY[i]-this.y
      p.zoom=1/(1+Math.max(-.22,left)*1.21)
      if(left<=0&&!p.passed){
        p.passed=true
        if(Math.hypot((p.u-.5)*this.w,(p.v-.476)*this.h)<this.short*(this.easy?.185:.137)){
          this.score+=100;this.pop(p,1,25);this.sound('ring',this.ringCount++)
          if(p.boost){this.boost=1.35;this.sound('whoosh')}
          if(this.ringCount===5){this.score+=500;this.label('Perfect!',.5,.27);this.sound('bull')}
        }
      }
    }
    const o=this.obstacle
    o.active=false
    for(let i=0;i<3;i++){
      const left=obstacleTimes[i]-t
      if(left>3.45||left<-.32)continue
      o.active=true;o.left=left
      o.x=(i===1?-1:1)*(this.stage===1?.115:.073)
      o.y=this.stage===1?.06:.01
      this.place(o,o.x,o.y,Math.max(4,9+left*17),1,0)
      if(left<=0&&this.lastObstacle!==i){
        this.lastObstacle=i
        const x=Math.abs((o.u-.5)*this.w)/this.short,y=(o.v-.476)*this.h/this.short
        const hit=this.stage===2?(Math.abs(x-.18)<.059&&y>-.14||x<.21&&Math.abs(y-.145)<.049):
          this.stage===1?x<.053&&y<.17:Math.hypot(x,y)<.099
        if(hit)this.bump(this.stage%4,this.easy||this.hearts<=1)
      }
      break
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
      else {this.twin=10;this.label('Super!',.5,.29,1.1)}
      this.score+=100;this.sound('gift');this.pop(p,.85,18);p.active=false
    }else if(p.age>6)p.active=false
  }
  tick(dt){
    if(!this.flying&&this.state!=='leaving')return
    if(this.stop>0){const skip=Math.min(dt,this.stop);this.stop-=skip;dt-=skip;if(!dt)return}
    if(this.state==='leaving'&&this.depart<.18)dt*=.3
    this.time+=dt
    const factor=1-Math.exp(-dt*5.8)
    this.shake=Math.max(0,this.shake-dt)
    this.roll+=(-this.dx*.32-this.roll)*factor
    this.pitch+=(-this.dy*.285-this.pitch)*factor
    this.yaw+=(-this.dx*Math.atan(.44*f*this.aspect)-this.yaw)*factor
    const speed=this.boost>0?39:18
    this.travel+=dt*speed*Math.cos(this.yaw);this.side-=dt*speed*Math.sin(this.yaw)
    this.view()
    this.shield=Math.max(0,this.shield-dt);this.splat=Math.max(0,this.splat-dt);this.twin=Math.max(0,this.twin-dt)
    this.refill=Math.max(0,this.refill-dt);this.boost=Math.max(0,this.boost-dt)
    this.reaction=Math.max(0,this.reaction-dt);this.bull=Math.max(0,this.bull-dt)
    this.chain=Math.max(0,this.chain-dt)
    if(!this.chain)this.combo=0
    age(this.pops,dt,.28);age(this.pieces,dt);age(this.words,dt)
    if(this.retryDelay>0){
      if((this.retryDelay-=dt)<=0)this.enter('retry')
      return
    }
    if(this.state==='waves'&&this.time>=this.duration)this.beginBoss()
    if(this.state==='boss'){
      this.bossTime+=dt;this.phase+=dt*(this.grumpy?.91:.61)*(this.easy?.86:1)
      this.chunk+=(this.hp-this.chunk)*(1-Math.exp(-dt*1.5))
      this.weak=Math.max(0,this.weak-dt)
      if(this.bossTime>=this.nextWeak){this.openWeakSpot();this.nextWeak+=7;this.sound('gift')}
    }
    this.formation(dt)
    if(this.state==='leaving'){
      this.depart+=dt
      if(this.depart>=2.2){
        this.boss.active=false;this.depart=0
        this.stars=this.hits<=1?3:this.hits<=4?2:1
        const i=this.stage-1
        settings.stars[i]=Math.max(settings.stars[i],this.stars)
        this.newGun=this.stage===settings.unlocked&&this.stage<4?this.stage:0
        settings.unlocked=Math.max(settings.unlocked,Math.min(5,this.stage+1))
        save();this.enter('clear')
      }
      return
    }
    if(this.state==='waves')this.course()
    if(!this.retryDelay)this.giftsTick(dt)
    this.hazards(dt)
    if(!this.retryDelay)this.fire(dt)
  }
}
