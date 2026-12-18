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
const ink='#172e63',sun='#ffdf29'
const rocket=stamp(c=>{
  path(c,'M-7 2L-19 22L0 16L19 22L7 2Z','#fb4885',ink,2)
  path(c,'M0 -37Q-20 -20 -11 14H11Q20 -20 0 -37Z','#fff9df',ink,2)
  path(c,'M0 -37Q-9 -28 -11 -18H11Q8 -29 0 -37Z','#ed3284',ink,2)
  dot(c,0,-5,8,'#64faff','#663cca',3)
  rect(c,-10,12,20,8,4,'#845cff',ink,2)
  star(c,0,30,10,sun,'white',2)
})
bits.push(stamp(c=>{
  dot(c,0,0,36,'#ffca24','#fff',5);dot(c,0,0,27,null,'#ed8716',5);star(c,0,0,20,'#fff68c')
}))
for(const fill of ['#68e9fa','#ff9cde','#bfaaff']){
  bits.push(stamp(c=>{
    for(let i=0;i<6;i++)dot(c,19*Math.cos(i),19*Math.sin(i),20,fill)
    dot(c,0,0,22,fill);oval(c,-13,-22,10,4,'#fffa')
  }))
}
bits.push(stamp(c=>rect(c,-35,-21,70,42,13,'#7fa9cf','#fff',6)))
for(const fill of ['#ff4776','#ffea2b','#69fcff','#a85dff','#80ff8a'])
  bits.push(stamp(c=>star(c,0,0,39,fill,'white',7)))
const target=stamp(c=>{
  dot(c,0,0,44,'#fff49255','#fff',3)
  dot(c,0,0,32,'#fa3863',ink,3);dot(c,0,0,24,'white');dot(c,0,0,16,'#ff3052')
  star(c,0,0,12,sun,'white',1)
  for(let i=0;i<4;i++){c.rotate(pi/2);rect(c,-3,-48,6,15,3,sun,ink,1.7)}
})
const patch=stamp(c=>{
  c.rotate(-.51)
  rect(c,-43,-15,86,30,12,'#ffdb9f','#793343',3)
  rect(c,-14,-12,28,24,5,'#ff9a80')
  for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)dot(c,26*i,5*j,2,'#b25844')
  rect(c,-3,-9,6,18,2,'white');rect(c,-9,-3,18,6,2,'white')
})
const plates=stamp(c=>{
  rect(c,-42,-17,84,34,10,grad(c,0,-17,0,17,'white','#9abdd8','#486499'),ink,4)
  for(let i=-1;i<=1;i+=2)dot(c,29*i,0,5,'#def',ink,2)
  path(c,'M-10 -7H10V3L0 11L-10 3Z','#53dcff',ink,2)
})
const combo=['','','Nice! ×2','Great! ×3','Awesome! ×4','AMAZING! ×5']
const type=new Map()
function lettering(str,color='white',size=47){
  const b=document.createElement('canvas'),c=b.getContext('2d')
  const font='italic 1000 '+size+'px "Arial Rounded MT Bold","Segoe UI Black","Arial Black",sans-serif'
  c.font=font;b.width=Math.ceil(c.measureText(str).width+42)*2;b.height=(size+36)*2
  c.scale(2,2);c.font=font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  const x=b.width/4,y=b.height/4
  c.strokeStyle='white';c.lineWidth=15;c.strokeText(str,x,y+3)
  c.strokeStyle=ink;c.lineWidth=11;c.strokeText(str,x,y+3);c.strokeText(str,x,y)
  c.fillStyle=color;c.fillText(str,x,y)
  type.set(str,b)
}
for(const str of ['+50','+500','Dodge!','Grr!','Super!','Perfect!','Hearts back!','BULLSEYE!'])lettering(str,sun,36)
for(let i=2;i<=5;i++)lettering(combo[i],i<4?sun:'#ff83dc',52)
lettering('POP!',sun,46);lettering('SPLAT!','white',58);lettering('!','white',49);lettering('Hooray!',sun,86)
function word(c,str,x,y,s,angle=-.09){
  const b=type.get(str)
  c.save();c.translate(x,y);c.rotate(angle)
  c.drawImage(b,-b.width*s/4,-b.height*s/4,b.width*s/2,b.height*s/2);c.restore()
}
const burst=stamp(c=>{
  c.beginPath()
  for(let i=0;i<26;i++){
    const a=tau*i/26,r=i%2?28:44
    c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
  }
  c.closePath();c.fillStyle='#fe4878';c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke()
},384)
const hoops=[false,true].map(boost=>stamp(c=>{
  const edge=boost?'#07f9ff':'#fff371',rim=boost?'#246dda':'#ff941b'
  dot(c,0,0,37,null,edge+'55',17);dot(c,0,0,37,null,'white',9)
  dot(c,0,0,37,null,rim,7);dot(c,0,0,36,null,edge,4)
  for(let j=0;j<8;j++){c.rotate(pi/4);star(c,0,-37,j%2?3:6,edge,'white',1)}
  if(boost){
    for(let i=-1;i<=1;i+=2)path(c,'M-12 '+(5+i*6)+'l12 -9 12 9',null,edge,5)
  }else star(c,0,0,13,sun,'white',2)
},512))
const spectrum=['#ff396c','#ff8f23','#ffec25','#37ef92','#33cfff','#9866ff']
function course(c,g,s){
  const {w,h,time:t}=g
  if(g.boost>0){
    c.save();c.translate(w/2,h*.476);c.globalAlpha=Math.min(.74,g.boost*2)
    for(let i=0;i<30;i++){
      c.rotate(tau/30)
      const r=(.18+(t*1.7+i*.37)%.54)*g.short
      rect(c,-2*s,r,4*s,106*s,2,'#fff9')
    }
    c.restore()
  }
  for(let i=g.rings.length-1;i>=0;i--){
    const q=g.rings[i]
    if(!q.active)continue
    c.globalAlpha=q.passed?Math.max(0,1-(q.zoom-1)*2.8):1
    image(c,hoops[+q.boost],q.u*w,q.v*h,510*q.zoom*s)
  }
  c.globalAlpha=1
  const o=g.obstacle
  if(g.stage===3&&o.active&&o.left<1.45){
    c.globalAlpha=.46+.36*Math.sin(t*13)
    image(c,glow,o.u*w,o.v*h,5*o.unit);c.globalAlpha=1
  }
}
function fleetDetails(c,g,s){
  const {w,h,time:t}=g
  if(g.state==='leaving')return
  for(let i=0;i<7;i++){
    const p=g.ships[i]
    if(!p.active||p.dead)continue
    const x=p.u*w,y=p.v*h,r=p.unit
    if(p.kind==='plate'){
      if(p.life>1)image(c,plates,x,y+.76*r,1.87*r)
      if(p.life>2)image(c,plates,x,y-.79*r,1.64*r)
    }
    if(p.kind==='gold'){
      dot(c,x,y,1.52*r,'#ffdc2833','#ffe931',4*s)
      for(let j=0;j<5;j++)image(c,bits[6],x-p.sign*(j+2)*r,y+Math.sin(t*9+j)*r*.4,r*.86)
      star(c,x,y-r*1.33,.59*r,sun,'white',2*s)
    }
    if(p.kind==='dive'){
      for(let j=-1;j<=1;j+=2){
        c.beginPath();c.moveTo(x+j*r*1.52,y-.36*r);c.lineTo(x+j*r*1.74+p.sign*45*s,y-2.32*r)
        c.strokeStyle='#fff9';c.lineWidth=5*s;c.stroke()
      }
      for(let j=0;j<2;j++){
        const v=y+r*(1.35+j*.35)
        c.beginPath();c.moveTo(x-.38*r,v);c.lineTo(x,v+.2*r);c.lineTo(x+.38*r,v)
        c.lineWidth=.16*r;c.strokeStyle='#ff4776';c.stroke()
      }
    }
    if(i===6){
      for(let j=0;j<g.damageStage;j++){
        image(c,patch,x+(j===2?0:j?1:-1)*r*1.08,y+(j===2?-.79:.39)*r,.76*r)
      }
      if(g.hp<g.maxHp*.15)for(let j=0;j<4;j++){
        const a=t*4+j*tau/4
        star(c,x+1.46*r*Math.cos(a),y+r*(-1.48+.22*Math.sin(a)),.24*r,sun,'white',2*s,a)
      }
      if(g.weak>0){
        const open=Math.min(1,(2.4-g.weak)*9+.25,g.weak*10+.25)
        const d=r*(1.18+.12*Math.sin(9*t))*open
        image(c,glow,g.coreU*w,g.coreV*h,d*1.65)
        image(c,target,g.coreU*w,g.coreV*h,d)
      }
      if(g.reaction>0){
        const bx=x+(p.u>.5?-1:1)*1.94*r,by=Math.max(125*s,y-r*1.25)
        oval(c,bx,by,62*s,37*s,'white',ink,3*s);word(c,'Grr!',bx,by,s)
      }
    }
    if(p.wind>0){
      dot(c,x,y,(i===6?1.55:1.42)*r,'#ffbf1621','#ffdb49',s*(3+2*Math.sin(t*21)))
      const by=Math.max(117*s,y-r*(i===6?1.44:1.22)-32*s)
      const bx=i===6?x+(x>w/2?1:-1)*r*1.18:x
      dot(c,bx,by,31*s,'#ff4167','white',4*s);word(c,'!',bx,by,.92*s)
    }
  }
}
function beam(c,g,s){
  const b=g.contact,x=g.w*.5,y=g.h-209*s,u=b.u*g.w,v=b.v*g.h
  const d=(g.twin>0?6.8:4.3)*s
  c.save();c.translate(x,y);c.rotate(Math.atan2(u-x,y-v))
  const len=Math.hypot(u-x,y-v)
  rect(c,-4.4*d,-len,d*8.8,len,d*4,'#fff8')
  for(let i=0;i<6;i++)rect(c,(i-3)*d,-len,d*1.13,len,d/2,spectrum[i])
  for(let i=0;i<9;i++)star(c,Math.sin(g.time*13+i)*d*3,-len*((g.time*1.5+i/9)%1),1.55*d,'white')
  c.restore()
  image(c,glow,u,v,31*d);star(c,u,v,d*4,'white',sun,s*2,g.time*8)
}

export function effects(c,g,s){
  const {w,h}=g
  course(c,g,s);fleetDetails(c,g,s)
  if(g.beam)beam(c,g,s)
  for(let i=0;i<g.shots.length;i++){
    const b=g.shots[i]
    if(!b.active)continue
    const a=b.age/b.life,x=w*.5+b.dir*(b.gun===1?42:207)*s,y=h-146*s
    const u=b.u*w,v=b.v*h,d=(18-a*10)*s
    const xx=x+(u-x)*a,yy=y+(v-y)*a
    c.save();c.translate(xx,yy);c.rotate(Math.atan2(u-x,y-v))
    if(b.gun===3){
      for(let j=1;j<=8;j++)star(c,Math.sin(j*12+g.time*25)*9*s,(30+j*12)*s,(10-j*.88)*s,spectrum[j%6],'white',1.6*s,g.time*7+j)
      image(c,rocket,0,0,5.9*d)
    }else image(c,ray,0,d*1.6,9.6*d)
    c.restore()
  }
  for(let i=0;i<g.pops.length;i++){
    const p=g.pops[i]
    if(!p.active)continue
    c.globalAlpha=1-p.age/.28
    image(c,glow,p.u*w,p.v*h,p.size*s*(128+p.age*306))
    dot(c,p.u*w,p.v*h,p.size*s*(14+p.age*243),null,'white',5*s)
  }
  for(let i=0;i<g.pieces.length;i++){
    const p=g.pieces[i]
    if(!p.active)continue
    const a=p.age
    c.save();c.globalAlpha=Math.min(1,(p.life-a)*4)
    c.translate(p.u*w+p.vx*a*s,p.v*h+(p.vy*a+165*a*a)*s);c.rotate(p.spin+5*a)
    image(c,bits[p.color],0,0,(p.color===10?56:p.color>=7&&p.color<=9?61:p.color>=11?21:p.color===6?37:p.color?17:34)*p.size*s);c.restore()
  }
  c.globalAlpha=1
  for(let i=0;i<g.words.length;i++){
    const q=g.words[i]
    if(!q.active||g.splat>.65&&q.text==='BULLSEYE!')continue
    const x=Math.max(99*s,Math.min(w-99*s,q.u*w)),y=Math.max(139*s,q.v*h-62*s*q.age)
    c.globalAlpha=Math.min(1,(q.life-q.age)*5)
    if(q.text[0]==='+'){
      if(q.age<.075)continue
      const z=s*(.76+.15*Math.sin(q.age*6))
      c.drawImage(burst,x-121*z,y-67*z,242*z,134*z)
      word(c,'POP!',x,y,z);word(c,q.text,x+43*s,y+(68-27*q.age)*s,s,.04)
    }else word(c,q.text,x,y,s)
  }
  c.globalAlpha=1
  if(g.state==='leaving')word(c,'Hooray!',w/2,h*.37,s)
  if(g.combo>=2&&g.chain>.56){
    const n=Math.min(g.combo,5)
    word(c,combo[n],w/2,135*s,s*(.95+.13*Math.sin(8*g.chain)),-.055)
  }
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
    const x=b.landU*w,y=b.landV*h,r=s*(64+(b.main?49:24)*(1-a)+5*Math.sin(16*g.time))
    c.globalAlpha=b.main?1:.62
    dot(c,x,y,r,'#ff296416','white',6*s)
    for(let j=0;j<8;j++){
      const start=j*pi/4+g.time*1.2
      arc(c,x,y,r,start,start+.51,'#ff2562',7*s)
    }
    c.globalAlpha=1
    for(let j=1;j<=5;j++)star(c,b.u*w+Math.sin(g.time*9+j)*16*s,b.v*h-j*10*s,(9-j)*s,'white',rainbow[b.color],s,j+g.time)
    image(c,snacks[b.color],b.u*w,b.v*h,s*(77+174*a*a))
  }
}
const vignette=stamp(c=>{
  const v=c.createRadialGradient(0,0,20,0,0,61)
  v.addColorStop(0,'#ff2c8300');v.addColorStop(1,'#ff267f')
  c.fillStyle=v;c.fillRect(-48,-48,96,96)
},512)
const arrow=stamp(c=>path(c,'M34 0L-21 -31Q-34 -36 -30 -20L-20 0L-30 20Q-34 36 -21 31Z','#ffb41a','white',8))
export function overlay(c,g,s,top,left,right){
  const {w,h}=g
  if(g.shield>0){
    c.save();c.translate(w/2,h-209*s);c.scale(s,s)
    for(let i=0;i<12;i++){
      const a=pi+.26*i
      arc(c,0,57,205,a,a+.24,'#94ffffb5',5+3*Math.sin(g.time*16+i))
      star(c,205*Math.cos(a),57+205*Math.sin(a),7+3*Math.sin(g.time*13+i),'white',null,0,g.time*3)
    }
    c.restore()
    c.globalAlpha=Math.min(1,g.shield*4)
    c.strokeStyle='#acffffbb';c.lineWidth=s*(19+9*Math.sin(g.time*19));c.strokeRect(0,0,w,h)
    for(let i=0;i<14;i++)star(c,(.5+.43*Math.sin(i*2.4))*w,(.48+.33*Math.cos(i*2.4))*h,7*s,'#fff',null,0,g.time*5+i)
    c.globalAlpha=1
  }
  if(g.splat>0){
    const a=1.16-g.splat,dir=g.color%2?1:-1
    c.globalAlpha=Math.max(0,1-a*2);c.drawImage(vignette,0,0,w,h)
    const x=w*(.5+.125*dir),y=h*.41+s*(a*39+Math.max(0,a-.75)*550)
    c.globalAlpha=Math.min(.94,g.splat*3.5)
    image(c,stains[g.color],x,y,470*s)
    for(let i=-2;i<3;i++){
      const d=(74+12*Math.sin(i*5)+(122+65*Math.cos(i*4.6))*a)*s
      rect(c,x+(i*22-6)*s,y+50*s,13*s,d,7*s,rainbow[g.color])
    }
    image(c,stains[g.color],w*(.5-.22*dir),y+85*s,161*s)
    word(c,'SPLAT!',x,y,s)
    c.globalAlpha=1
  }
  for(let i=0;i<g.ships.length;i++){
    const p=g.ships[i]
    if(!p.active||g.state==='leaving'||p.u>.065&&p.u<.935&&p.v>.13&&p.v<.81)continue
    const x=(p.u-.5)*w,y=(p.v-.476)*h
    const m=Math.min((w*.5-51*s)/Math.abs(x),(.32*h)/Math.abs(y))
    c.save();c.translate(w*.5+x*m,h*.476+y*m);c.rotate(Math.atan2(y,x))
    if(p.edge>0||p.wind>0)dot(c,0,0,(38+6*Math.sin(g.time*24))*s,'#ff3564','white',4*s)
    image(c,arrow,0,0,(i===6?69:53)*s);c.restore()
  }
  const hud=Math.min((w-left-right-92)/1020,h/750,1.08)
  c.save();c.translate(left+12,top+46);c.scale(hud,hud)
  const width=(w-left-right-118)/hud,bar=Math.min(455,width-550),x=(width-242+178-bar)/2
  rect(c,20,-25,158,51,26,'#10325bea','white',3)
  star(c,30,0,31,'#ffbf0c','white',5,.17);star(c,30,-2,22,'#ffdc20','#ffec60',2,.17)
  c.font='900 33px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='white';c.fillText(g.score,111,0,102)
  for(let i=0;i<5;i++){
    const hx=width-214+i*48
    const back=Math.min(1,Math.max(0,(g.refill-.63+i*.085)*2))
    image(c,hearts[i<g.hearts&&!back?0:1],hx,0,52)
    if(back>0&&back<1)image(c,hearts[0],hx-280*back,303*back,52+29*back)
    if(i===g.lost&&g.splat>.55){
      const a=(1.16-g.splat)/.61
      if(a<.72)image(c,hearts[0],hx-155*a,302*a,52+61*a)
      else for(let j=0;j<9;j++)star(c,hx-112+Math.cos(j*2.4)*(a-.72)*274,216+Math.sin(j*2.4)*(a-.72)*274,42*(1-a),sun,'white',2)
    }
  }
  if(g.refill>0&&g.refill<1.29)word(c,'Hearts back!',width*.5,143,1.25)
  const boss=g.state==='boss'||g.state==='leaving'||g.state==='paused'&&g.beforePause==='boss'
  const height=boss?44:25
  rect(c,x,-height/2,bar,height,18,'#103760','white',4)
  const percent=boss?g.hp/g.maxHp:Math.min(1,g.time/g.duration)
  if(boss&&g.chunk>0)rect(c,x+4,-height/2+4,Math.max(10,(bar-8)*g.chunk/g.maxHp),height-8,15,'white')
  if(percent>0){
    rect(c,x+4,-height/2+4,Math.max(10,(bar-8)*percent),height-8,14,boss?(g.grumpy?'#ff914d':'#ff4982'):'#6ce14b')
    rect(c,x+7,-height/2+5,Math.max(4,(bar-14)*percent),6,4,'#ffffff70')
  }
  const ticks=boss?4:5
  for(let i=1;i<ticks;i++)dot(c,x+bar*i/ticks,0,3,'#fffd')
  c.drawImage(badges[g.stage-1],x+bar-40,-33,88,66)
  if(g.twin>0){
    image(c,power,36,75,61);word(c,'Super!',123,53,.62,0)
    rect(c,68,69,105,13,7,'#123359','white',3);rect(c,70,71,101*g.twin/10,9,5,'#ffdc28')
  }
  c.restore()
}
