// Cockpit instruments are painted at display resolution, separate from the
// 3D camera. All sizes here are in the 1180-wide landscape design space.
export const pi = Math.PI, tau = 2*pi
export function gradient(c,x,y,u,v,...stops) {
  const g=c.createLinearGradient(x,y,u,v)
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
  return g
}
export function gloss(c,x,y,r,...stops) {
  const g=c.createRadialGradient(x-r*.31,y-r*.45,r*.03,x,y,r)
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
  return g
}
export function style(c,fill,line,width=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
export function path(c,d,fill,line,width){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  return p
}
export function rect(c,x,y,w,h,r,fill,line,width){
  c.beginPath();c.roundRect(x,y,w,h,r);style(c,fill,line,width)
}
export function oval(c,x,y,w,h,fill,line,width){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);style(c,fill,line,width)
}
export function dot(c,x,y,r,fill,line,width){oval(c,x,y,r,r,fill,line,width)}
export function arc(c,x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);style(c,null,col,w)
}
export function star(c,x,y,r,fill,line,w=2,angle=0){
  c.beginPath()
  for(let i=0;i<10;i++){
    const a=angle+pi*i/5,s=i%2?r*.54:r
    c.lineTo(x+Math.sin(a)*s,y-Math.cos(a)*s)
  }
  c.closePath();style(c,fill,line,w)
}
export function bolt(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r,r)
  path(c,'M.07 -1 L-.7 .15 L-.13 .15 L-.32 1 L.73 -.29 L.13 -.29 L.36 -1Z','#ffba12','#ea7315',.1)
  c.restore()
}
export function screw(c,x,y,r=7,brass=false){
  dot(c,x,y+1,r+1,'#0a172c88')
  dot(c,x,y,r,gloss(c,x,y,r,'white',brass?'#ffc552':'#b9daea',brass?'#925014':'#476880'))
  path(c,'M'+(x-r*.49)+' '+(y+r*.28)+'l'+r*.98+' '+(-r*.56),null,'#182d48aa',r*.31)
}

