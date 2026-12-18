import {pi,tau,gradient as grad,gloss,path,rect,oval,dot,arc,star} from './art.js'
import {random} from './shapes.js'
import {badges} from './badges.js'
export function sight(c,w,h,s,kind,bank){
  c.save();c.translate(w*.5,h*.476);c.scale(s,s)
  const color='white'
  dot(c,0,0,29,null,'#10415d66',7);dot(c,0,0,29,null,color,3.7)
  dot(c,0,0,4,color,'#0e597a99',1.5)
  for(let i=0;i<4;i++){
    c.rotate(pi/2);rect(c,-2,-40,4,15,2,color,'#0e597a66',1)
  }
  c.restore()
}
function shot(c,x,y,angle,r){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r)
  const trail=grad(c,0,0,0,6,'#fffcea','#ffdb32aa','#ffb72000')
  path(c,'M-.82 0 L0 6 L.82 0Z',trail)
  path(c,'M-.31 0 L0 4.6 L.31 0Z',grad(c,0,0,0,4.6,'white','#fff38a00'))
  dot(c,0,0,2.6,gloss(c,0,0,2.6,'#fffde7','#ffec4773','#ffd03200'))
  star(c,0,0,1.12,'#fffaca','#ffb50b',.22,.1)
  c.restore()
}
export function weather(c,w,h,s,t,stage,kind){
  if(stage===3){

    for(let i=0;i<125;i++){
      const a=rain[i],v=(a.y+t*a.speed)%1,x=((a.x+2-v*.16)%1)*w,y=v*h,l=a.l*s
      c.beginPath();c.moveTo(x,y);c.lineTo(x-l*.32,y+l);c.strokeStyle='#d6faff69';c.lineWidth=s*a.size;c.stroke()
    }
  }
  if(kind==='biplane'){
    c.save();c.translate(w/2,h-209*s);c.scale(s,s)
    dot(c,0,0,183,'#f8eecc22','#fff9e499',3)
    for(let i=0;i<3;i++){
      c.rotate(tau/3)
      for(let j=0;j<10;j++)arc(c,0,0,173,t*31+j*.075,t*31+.36+j*.075,'#fff2b825',16)
      arc(c,0,0,104,t*31,t*31+.54,'#4333421c',129)
    }
    c.restore()
  }
}


const r=random(110)
const rain=Array.from({length:125},()=>({x:r(),y:r(),l:9+r()*28,speed:.41+r()*.65,size:.85+r()}))

// Paint once at double resolution. No new paths, particles or gradients per shot.
function stamp(draw,size=192){
  const b=document.createElement('canvas');b.width=b.height=size
  const c=b.getContext('2d');c.translate(size/2,size/2);c.scale(size/96,size/96)
  c.lineJoin=c.lineCap='round';draw(c)
  return b
}
const rainbow=['#ff3288','#724aff','#14d9b8','#ff8c15']
const snacks=rainbow.map(color=>stamp(c=>{
  dot(c,0,0,48,gloss(c,0,0,48,'white',color+'ad',color+'00'))
  path(c,'M0 20L-6 32H6Z',color,'white',2)
  oval(c,0,-2,23,26,gloss(c,0,-2,26,'#fff',color,color,'#6a278a'),'#fffcde',2)
  oval(c,-8,-14,7,4,'#ffffffd9')
  arc(c,0,-2,19,.48,1.4,'#fff9',2)
}))
const hearts=[true,false].map(on=>stamp(c=>{
  path(c,'M0 35C-8 29 -39 8 -39 -12C-39 -39 -13 -43 0 -25C13 -43 39 -39 39 -12C39 8 8 29 0 35Z',
    on?grad(c,0,-37,0,35,'#ff9688','#ff294a','#c00f36'):'#153459a6','white',7)
  if(on)oval(c,-18,-18,9,5,'#fffe')
}))
const power=stamp(c=>{
  dot(c,0,0,40,gloss(c,0,0,40,'#60faff','#178bde','#3c3bc3'),'white',4)
  for(let j=-1;j<=1;j+=2)star(c,14*j,0,16,'#ffe834','white',3)
})
const ray=stamp(c=>shot(c,0,-16,0,10))
const glow=stamp(c=>dot(c,0,0,48,gloss(c,0,0,48,'#ffffeb','#fff494b0','#ffcf2400')))
const bits=['#ffcf00','#ff457a','#fee320','#53fff8','#9962ff','#85f536'].map((color,i)=>stamp(c=>{
  if(i)rect(c,-15,-35,30,70,6,color,'#fff9',5)
  else star(c,0,0,40,color,'#fff',8)
},96))
const stains=rainbow.map(color=>stamp(c=>{
  c.fillStyle=color
  for(let i=0;i<13;i++){
    c.rotate(tau/13)
    const l=24+14*Math.sin(i*46)**2
    c.beginPath();c.moveTo(-14,8);c.quadraticCurveTo(0,20,-3,l)
    c.arc(0,l,3,pi,0,true);c.quadraticCurveTo(0,18,14,8);c.fill()
    if(i%3)dot(c,5,l+6,1+i%2,color)
  }
  oval(c,0,0,21,18,color)
  arc(c,0,1,17,3.65,4.36,'#fff9',2.4);dot(c,-6,-12,1.6,'#fff9')
},512))
function image(c,b,x,y,d){c.drawImage(b,x-d/2,y-d/2,d,d)}
export function effects(c,g,s){
  const {w,h}=g
  for(let i=0;i<g.shots.length;i++){
    const b=g.shots[i]
    if(!b.active)continue
    const a=b.age/.46,x=w*(.5+b.dir*.199),y=h*.836
    const u=(b.target?.u??.5)*w,v=(b.target?.v??.476)*h+(b.target===g.boss?52*s:0),d=(19-a*10)*s
    c.save();c.translate(x+(u-x)*a,y+(v-y)*a);c.rotate(Math.atan2(u-x,y-v))
    image(c,ray,0,d*1.6,9.6*d);c.restore()
  }
  for(let i=0;i<g.pops.length;i++){
    const p=g.pops[i]
    if(!p.active)continue
    c.globalAlpha=1-p.age/.28
    image(c,glow,p.u*w,p.v*h,p.size*s*(156+p.age*460))
  }
  for(let i=0;i<g.pieces.length;i++){
    const p=g.pieces[i]
    if(!p.active)continue
    const a=p.age
    c.save();c.globalAlpha=Math.min(1,(p.life-a)*4)
    c.translate(p.u*w+p.vx*a*s,p.v*h+(p.vy*a+165*a*a)*s);c.rotate(p.spin+5*a)
    image(c,bits[p.color],0,0,(p.color?18:39)*p.size*s);c.restore()
  }
  c.globalAlpha=1
  const p=g.pickup
  if(p.active){
    const d=(64+Math.min(p.age,4)*10)*s,x=p.u*w,y=p.v*h
    image(c,glow,x,y,d*1.85)
    if(p.heart){
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+d*.4,y+d*.72,x-d*.23,y+d*.38,x,y+d*.83)
      c.strokeStyle='white';c.lineWidth=3*s;c.stroke()
    }
    image(c,p.heart?hearts[0]:power,x,y,d)
  }
  for(let i=0;i<g.paint.length;i++){
    const b=g.paint[i]
    if(!b.active)continue
    const a=b.age/b.life
    image(c,snacks[b.color],b.u*w,b.v*h,s*(49+117*a*a))
  }
}
const arrow=stamp(c=>path(c,'M34 0L-21 -31Q-34 -36 -30 -20L-20 0L-30 20Q-34 36 -21 31Z','#ffb41a','white',8))
export function overlay(c,g,s,top,left,right){
  const {w,h}=g
  if(g.shield>0){
    c.globalAlpha=Math.min(1,g.shield*4)
    c.strokeStyle='#acffffbb';c.lineWidth=s*(19+9*Math.sin(g.time*19));c.strokeRect(0,0,w,h)
    for(let i=0;i<14;i++)star(c,(.5+.43*Math.sin(i*2.4))*w,(.48+.33*Math.cos(i*2.4))*h,7*s,'#fff',null,0,g.time*5+i)
    c.globalAlpha=1
  }
  if(g.splat>0){
    const a=1.16-g.splat,dir=g.color%2?1:-1
    const x=w*(.5+.125*dir),y=h*.41+s*(a*39+Math.max(0,a-.75)*550)
    c.globalAlpha=Math.min(.94,g.splat*3.5)
    image(c,stains[g.color],x,y,470*s)
    for(let i=-2;i<3;i++){
      const d=(74+12*Math.sin(i*5)+(122+65*Math.cos(i*4.6))*a)*s
      rect(c,x+(i*22-6)*s,y+50*s,13*s,d,7*s,rainbow[g.color])
    }
    image(c,stains[g.color],w*(.5-.22*dir),y+85*s,161*s)
    c.globalAlpha=1
  }
  for(let i=0;i<g.ships.length;i++){
    const p=g.ships[i]
    if(!p.active||g.state==='leaving'||p.u>.065&&p.u<.935&&p.v>.13&&p.v<.81)continue
    const x=(p.u-.5)*w,y=(p.v-.476)*h
    const m=Math.min((w*.5-51*s)/Math.abs(x),(.32*h)/Math.abs(y))
    c.save();c.translate(w*.5+x*m,h*.476+y*m);c.rotate(Math.atan2(y,x))
    image(c,arrow,0,0,(i===6?69:53)*s);c.restore()
  }
  const hud=Math.min((w-left-right-92)/1020,h/750,1.08)
  c.save();c.translate(left+12,top+46);c.scale(hud,hud)
  const width=(w-left-right-118)/hud,bar=Math.min(376,width-550),x=(width-242+178-bar)/2
  rect(c,20,-25,158,51,26,'#10325bea','white',3)
  star(c,30,0,31,'#ffbf0c','white',5,.17);star(c,30,-2,22,'#ffdc20','#ffec60',2,.17)
  c.font='900 33px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='white';c.fillText(g.score,111,0,102)
  for(let i=0;i<5;i++)image(c,hearts[i<g.hearts?0:1],width-214+i*48,0,52)
  const boss=g.state==='boss'||g.state==='leaving'||g.state==='paused'&&g.beforePause==='boss'
  const height=boss?34:25
  rect(c,x,-height/2,bar,height,18,'#103760','white',4)
  const percent=boss?g.hp/g.maxHp:Math.min(1,g.time/g.duration)
  if(percent>0){
    rect(c,x+4,-height/2+4,Math.max(10,(bar-8)*percent),height-8,14,boss?(g.grumpy?'#ff914d':'#ff4982'):'#6ce14b')
    rect(c,x+7,-height/2+5,Math.max(4,(bar-14)*percent),6,4,'#ffffff70')
  }
  for(let i=1;i<5;i++)dot(c,x+bar*i/5,0,3,'#fffd')
  c.drawImage(badges[g.stage-1],x+bar-40,-33,88,66)
  if(g.twin>0){
    image(c,power,36,75,61)
    rect(c,68,69,105,13,7,'#123359','white',3);rect(c,70,71,101*g.twin/10,9,5,'#ffdc28')
  }
  c.restore()
}

