import {dot,oval,rect,star,gradient as grad,gloss,path,tau} from './art.js'
const ink='#122747',white='#fff'
function badge(c,n){
  c.save();c.translate(80,60)
  c.shadowColor='#141c5599';c.shadowBlur=6;c.shadowOffsetY=5
  if(n===1){
    oval(c,0,0,72,29,'#ffac19',white,4)
    oval(c,0,0,62,35,'#ff5b20',white,4)
    for(const s of [-1,1]){
      oval(c,38*s,23,12,13,ink,white,4);dot(c,38*s,23,6,'#49d9fd')
      rect(c,44*s-3,-23,6,34,3,'#fffac6')
    }
    rect(c,-2,-46,4,16,2,ink);dot(c,0,-48,6,'#ffbf28',white,3)
  }
  if(n===2){
    path(c,'M-72 -27L-54 -5L54 -5L72 -27V18H-72Z','#305dd6',white,5)
    oval(c,0,0,37,34,'#3262d5',white,4)
    oval(c,0,-13,34,17,'#ffb321')
    for(const s of [-1,1])for(const x of [42,64]){
      dot(c,s*x,10,12,ink,white,3);dot(c,s*x,10,6,'#ffad29','#5beeff',3)
    }
  }
  if(n===3){
    for(let i=0;i<9;i++)dot(c,44*Math.sin(i*tau/9),20*Math.cos(i*tau/9)-6,21,'#dfedff',white,5)
    oval(c,0,1,39,32,'#7e45f9',white,3)
    for(const s of [-1,1]){
      path(c,'M'+s*24+' -23l'+s*9+' -20',null,'#ffbd11',6);dot(c,s*33,-43,7,'#5ffffa',white,3)
      dot(c,s*42,13,12,ink,white,4);dot(c,s*42,13,6,'#52e5ff')
    }
  }
  if(n===4){
    for(let i=0;i<12;i++){
      c.rotate(tau/12);oval(c,0,-40,9,16,i%2?'#ff4926':'#ffbd12',white,4)
    }
    dot(c,0,0,36,'#ff9e12',white,5)
  }
  if(n===5){
    dot(c,0,-10,35,'#77eeff',white,5)
    oval(c,0,12,67,23,'#8344d8',white,5)
    oval(c,0,8,66,13,'#ff50ac')
    for(let i=-3;i<=3;i++)dot(c,i*17,22-Math.abs(i)*3,4,'#ffdd27')
    dot(c,0,-47,7,'#ff5289',white,3)
  }
  c.shadowColor='transparent'
  rect(c,-28,-16,56,34,17,ink,'#344866',3)
  for(const s of [-1,1]){
    oval(c,s*11,2,5,8,'#82ffff')
    path(c,'M'+s*4+' -6l'+s*14+' -5',null,white,4)
  }
  c.restore()
}
export const badges=[]
for(let i=1;i<=5;i++){
  const b=document.createElement('canvas');b.width=160;b.height=120
  const c=b.getContext('2d');c.lineCap=c.lineJoin='round';badge(c,i);badges.push(b)
}
export function landscape(canvas,i){
  canvas.width=280;canvas.height=230
  const c=canvas.getContext('2d')
  c.scale(2,2)
  const skies=[['#0a97f5','#bffaff'],['#176ede','#ffefb0'],['#34378a','#a3daf8'],['#c23f92','#ffcf72'],['#070b3a','#7134b9']]
  c.fillStyle=grad(c,0,0,0,84,...skies[i]);c.fillRect(0,0,140,115)
  if(i===4){
    for(let j=0;j<47;j++)dot(c,j*43%140,j*j*17%115,j%3*.45+.4,'#fffbdf')
    c.translate(83,55);c.rotate(-.34)
    dot(c,0,0,35,grad(c,0,-35,0,35,'#8efcff','#186ae9','#331d89'))
    oval(c,0,0,60,9,null,'#f3aaff',5)
    return
  }
  if(i!==2)dot(c,i===3?70:103,i===3?63:26,i===3?25:14,'#fff9c3')
  for(let j=0;j<8;j++)oval(c,12+j*19,45+13*Math.sin(j),18,9+j%3*5,i===2?'#6a89c0':'#ffffff9e')
  c.fillStyle=i===3?'#fd8681':i===1?'#ffb544':i===2?'#4376ad':'#00ccdb';c.fillRect(0,74,140,44)
  for(let j=0;j<26;j++)rect(c,j*33%140,77+j*17%40,j%3*6+3,2,1,'#fff9c488')
  if(i===0){
    oval(c,57,93,56,16,'#ffda7b');oval(c,57,87,47,13,'#70c822')
    path(c,'M45 87L52 48H64L71 87Z','#fff');rect(c,49,62,18,10,1,'#f9462b')
    rect(c,50,42,16,10,2,'#ffeb67',ink,3);path(c,'M44 41L58 29L72 41Z','#f54620')
    for(const x of [27,85]){
      rect(c,x,63,4,27,2,'#933d24')
      for(let j=0;j<5;j++)oval(c,x+2+Math.sin(j*1.26)*9,62+Math.cos(j*1.26)*5,8,4,'#119b52')
    }
  }else if(i===1){
    for(let j=0;j<4;j++){
      const x=[6,112,85,23][j],y=[28,19,60,47][j]
      path(c,'M'+x+' '+y+'h23l6 36 13 42h-61l15-44Z','#b43c20')
      for(let k=0;k<3;k++)rect(c,x-3-k*3,y+17*k,29+k*6,6,2,k?'#ff8030':'#ffae4c')
    }
  }else{
    for(const x of [0,110])path(c,'M'+(x-25)+' 95l32-48 9 3 29 45Z',i===2?'#294d80':'#713476')
    if(i===2)path(c,'M72 21L47 61H65L57 88L94 46H76L89 21Z','#ffe038',white,2)
  }
}
