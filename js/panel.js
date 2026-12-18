import {pi,tau,gradient as grad,gloss,path,rect,oval,dot,arc,star,screw,bolt} from './art.js'
import {random} from './shapes.js'

function gauge(c,x,y,r,k,wood=false){
  c.save();c.translate(x,y);c.scale(r/66,r/66)
  const metal=wood?['#fff4ad','#ba6924','#ffda60','#834116']:['#fdffff','#82acc2','#f3fcff','#6c91a8']
  dot(c,0,4,69,'#03163166')
  dot(c,0,0,66,grad(c,0,-65,0,64,...metal),'#102743',3)
  dot(c,0,0,58,grad(c,0,-52,0,61,'#0c1d36','#3f6680'),wood?'#774521':'#416080',2)
  dot(c,0,0,52,wood?'#fff2cb':'#fffcec')
  if(k===1){
    c.save();dot(c,0,0,52,'#55cefc');c.clip();c.rotate(-.16)
    rect(c,-57,0,114,65,0,wood?'#c97b37':'#1b81cb')
    rect(c,-55,-2,110,4,0,'white')
    for(const j of [-2,-1,1,2])rect(c,-13,j*12-1,26,2,1,'#ffffffaa')
    c.restore()
    path(c,'M-34 -1 H-12 L0 9 L12 -1 H34',null,'#15314a',10)
    path(c,'M-34 -3 H-12 L0 7 L12 -3 H34',null,'#ffbf20',6)
    dot(c,0,-3,4,'#ff5531')
  }else{
    for(let i=0;i<3;i++){
      const a=pi*.77+i*1.56
      arc(c,0,0,43,a,a+1.421,['#17b8d3','#71cb47','#ff663a'][i],8)
    }
    for(let i=0;i<=12;i++){
      c.save();c.rotate(-2.27+i*.378)
      rect(c,-1.9,-36,3.8,i%3?6:10,2,'#283c4e');c.restore()
    }
    k===0?bolt(c,0,24,13):star(c,0,23,13,'#ffca17','#e58618',2)
    c.save();c.rotate(k===0?.84:-.81)
    path(c,'M-5 9 L0 -42 L5 9Z','#ff4820','#c53c18',1.6);c.restore()
    dot(c,0,0,9,'#192f4c');dot(c,-1,-2,4,'#ffffff')
  }
  arc(c,0,0,48,3.62,5.03,'#ffffff66',5)
  c.restore()
}
function handle(c,roll,wood){
  c.save()
  c.translate(wood?590:1000,wood?861:840);c.rotate(roll*.65+(wood?0:-.2))
  rect(c,-35,-118,70,182,32,grad(c,-35,0,35,0,'#0b233c','#5683a3','#234461','#09172a'),'#0a213a',5)
  dot(c,0,-98,48,gloss(c,0,-98,48,'#92b9cf','#345975','#0a1a34'),'#09223b',4)
  dot(c,0,-103,35,grad(c,0,-137,0,-70,'#ffef8e','#f68712'),'#142036',3)
  dot(c,0,-104,29,gloss(c,0,-104,29,'#ffb398','#ff4331','#b91224'),'#9e1d17',2)
  oval(c,-8,-117,10,5,'#fff8ecbc')
  c.restore()
}
function wood(c){
  const outer='M-420 951 Q70 673 330 669 Q590 617 850 669 Q1110 673 1600 951Z'
  path(c,outer,grad(c,0,646,0,838,'#ffc16a','#a95021','#632a16'),'#3b2222',7)
  c.save();c.clip(new Path2D(outer))
  const r=random(89)
  for(let i=0;i<110;i++){
    const y=645+r()*280
    path(c,'M-20 '+(y+84)+' Q420 '+(y-91)+' 622 '+y+' T1200 '+(y+78),null,i%3?'#3e130e34':'#ffd68540',1+r()*3)
  }
  c.translate(0,13);path(c,outer,null,'#ffb960',4)
  c.translate(0,9);path(c,outer,null,'#5e2515',6);c.restore()
  for(let i=0;i<4;i++)gauge(c,[325,473,707,855][i],i===0||i===3?773:754,i===0||i===3?51:64,i%3,true)
  for(const s of [-1,1]){
    screw(c,590+s*212,703,7,true);screw(c,590+s*357,751,9,true)
    dot(c,590+s*371,806,18,'#3c2531','#faae38',5)
  }
}
function wing(c,w,h,s){
  c.save();c.translate(w/2,0);c.scale(s,s)
  const W=w/s/2,H=h/s
  for(const j of [-1,1]){
    c.save();c.scale(j,1)
    const d='M'+(W-145)+' 53 L'+(W-16)+' '+(H-55)
    path(c,d,null,'#3f2520',28);path(c,d,null,'#a15429',22)
    c.translate(-5,0);path(c,d,null,'#f3a856',6);c.translate(5,0)
    path(c,'M'+(W-26)+' 60 L'+(W-177)+' '+(H-114),null,'#50363a',3)
    c.restore()
  }
  path(c,'M-1500 -90 H1500 L1300 143 Q0 -7 -1300 143Z',grad(c,0,0,0,131,'#932114','#ff4824','#dc3921','#8a1d15'),'#682425',5)
  for(let x=-1500;x<=1500;x+=91)path(c,'M'+x+' 0 l'+(-x*.06)+' 61',null,'#72181044',3)
  path(c,'M-1300 129 Q0 -21 1300 129',null,'#ffbf48',11)
  c.restore()
}
export function panel(c,w,h,s,kind){
  wing(c,w,h,s)
  c.save();c.translate(w/2-590*s,h-820*s);c.scale(s,s)
  {
    path(c,'M314 700 Q345 461 590 461 Q835 461 866 700Z',grad(c,0,466,0,635,'#baf3ff44','#c8faff0c'),'#713417',13)
    path(c,'M314 700 Q345 461 590 461 Q835 461 866 700',null,'#fdd28b',6)
    path(c,'M387 551 Q408 504 501 488 Q441 519 387 594Z','#ffffff50')
    dot(c,590,611,46,gloss(c,590,611,46,'#ffe294','#e95b21','#942724'),'#65331f',4)
    dot(c,590,611,23,gloss(c,590,611,23,'#fff9b6','#f8a538','#853d19'),'#5f291a',3)
    wood(c)
  }
  c.restore()
}
let scarf,grip
export function controls(c,w,h,s,kind,t,roll,ships){
  c.save();c.translate(w/2-590*s,h-820*s);c.scale(s,s)
  if(!grip){
    grip=document.createElement('canvas');grip.width=200;grip.height=400
    const b=grip.getContext('2d');b.scale(2,2);b.translate(-540,-690);handle(b,0,true)
  }
  c.translate(590,861);c.rotate(roll*.65);c.drawImage(grip,-50,-171,100,200);c.rotate(-roll*.65);c.translate(-590,-861)
  if(!scarf)scarf=grad(c,0,-51,0,27,'#ff956d','#f42233','#aa0e29')
  c.translate(590-w/s/2,624)
  const y=20*Math.sin(t*7)
  c.beginPath();c.moveTo(-20,-32);c.bezierCurveTo(56,-75,104,y,202,y-46)
  c.lineTo(181,y-16);c.lineTo(214,y-12);c.bezierCurveTo(95,y+44,57,-24,-20,33);c.closePath()
  c.fillStyle=scarf;c.fill();c.strokeStyle='#902239';c.lineWidth=3;c.stroke()
  c.beginPath();c.moveTo(-10,-13);c.quadraticCurveTo(26,-47,102,y-12)
  c.strokeStyle='#ffbc7e';c.lineWidth=6;c.stroke()
  c.restore()
}

