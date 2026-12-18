import * as T from '../lib/three.module.js'
import {paint} from './shapes.js'
import {sky,clouds} from './sky.js'
import {terrain} from './terrain.js'
import {fleet} from './fleet.js'
import {panel,controls} from './panel.js'
import {sight,weather,effects,overlay} from './display.js'
import {Game,settings,save,stages,guns} from './game.js'
import {unlock,sound,audio,hush} from './audio.js'
import {landscape} from './badges.js'

const el=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:el('sky'),antialias:true,alpha:false})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.04
const game=new Game(screenChanged,(name,v)=>{if(!manual)sound(name,v)})
const layers=['glass','panel','controls'].map(id=>el(id).getContext('2d'))
const [glass,dash,front]=layers
let world,backdrop,banks,ground,aircraft,sceneStage
let w,h,s,scale,top,left,right,low=false,manual=false,last=0,slow=0,skip=0,dirty=true
let selected=settings.unlocked
const stick={id:null,x:0,y:0}

function load(stage){
  if(sceneStage===stage)return
  if(world){
    const materials=new Set()
    world.traverse(o=>{
      if(o.isInstancedMesh)o.dispose()
      o.geometry?.dispose()
      if(o.material)materials.add(o.material)
    })
    for(const m of materials){m.uniforms?.cloud?.value.dispose();m.dispose()}
  }
  sceneStage=stage;world=new T.Scene()
  const material=paint(stage,[0xaff1ff,0xffd499,0x8fb6dd,0xffbc98,0x432978][stage-1])
  backdrop=sky(world,stage);banks=clouds(world,stage)
  ground=terrain(world,material,stage)
  const paintwork=material.clone()
  paintwork.defines={FLEET:1}
  aircraft=fleet(world,paintwork,stage)
  skip=30
}
function resize(){
  w=innerWidth;h=innerHeight;s=Math.min(w/1180,h/820)
  const css=getComputedStyle(el('safe'))
  top=parseFloat(css.paddingTop);left=parseFloat(css.paddingLeft);right=parseFloat(css.paddingRight)
  scale=Math.min(devicePixelRatio,1.5,Math.sqrt(1700000/(w*h)))*(low?.73:1)
  renderer.setPixelRatio(scale);renderer.setSize(w,h,false)
  game.resize(w,h)
  for(const c of layers){
    c.canvas.width=Math.round(w*scale);c.canvas.height=Math.round(h*scale)
    c.setTransform(scale,0,0,scale,0,0);c.lineJoin=c.lineCap='round'
  }
  panel(dash,w,h,s,'biplane');dirty=true;skip=30
}
function draw(){
  const title=game.state==='title',t=title?0:game.time
  const {camera,ships,roll}=game
  if(title){camera.rotation.set(-.074,0,-.05,'YXZ');camera.updateMatrixWorld()}
  const x=title?0:game.side,z=title?0:game.travel
  backdrop(camera,t,x,z);banks(x,z,low);ground(x,z,t,w<h,title?null:game.obstacle)
  aircraft(ships,t)
  renderer.render(world,camera)
  glass.clearRect(0,0,w,h);front.clearRect(0,0,w,h)
  if(!title){
    weather(glass,w,h,s,t,game.stage,'biplane')
    if(game.flying||game.state==='leaving')effects(glass,game,s)
    if(game.flying)sight(glass,w,h,s,'biplane',roll)
    controls(front,w,h,s,'biplane',t,roll+game.shake*game.kick*.6,ships)
    if(game.flying)overlay(front,game,s,top,left,right)
  }
  dirty=false
}
const icons=[
  '<path d="M24 3L30 16L45 18L34 29L37 44L24 37L11 44L14 29L3 18L18 16Z" fill="#ffda25" stroke="#d6780b"/>',
  '<g fill="#ffdc29" stroke="#b85510" stroke-width="2"><path id="mini" d="M24 2l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z"/><use href="#mini" x="-12" y="18"/><use href="#mini" x="12" y="18"/></g>',
  '<g fill="none" stroke-width="7"><path d="M5 37Q6 5 43 6" stroke="#fc3979"/><path d="M12 38Q13 13 43 13" stroke="#ffb700"/><path d="M19 39Q20 20 43 20" stroke="#09cbb8"/><path d="M26 40Q27 27 43 27" stroke="#674aff"/></g>',
  '<g stroke-width="2.5" stroke="#482c78"><path d="M13 27L8 15L24 14M22 34L34 40L35 24" fill="#ff5376"/><path d="M10 29Q20 3 44 4Q43 28 19 38Z" fill="#8c61ef"/><circle cx="30" cy="18" r="6" fill="#92fcff"/><path d="M7 35L3 44L14 41" stroke="#ec8d08" fill="#ffda27"/></g>'
]
guns.forEach((name,i)=>{
  const b=document.createElement('button')
  b.className='round';b.setAttribute('aria-label',name);b.title=name
  b.innerHTML='<svg viewBox="0 0 48 48">'+icons[i]+'</svg>'
  b.onclick=()=>game.selectGun(i)
  el('guns').appendChild(b)
})
function refresh(){
  for(let i=0;i<4;i++){
    const b=el('guns').children[i]
    b.disabled=i>=settings.unlocked;b.setAttribute('aria-pressed',settings.gun===i)
  }
  for(const key of ['easy','normal','sound','music']){
    el(key).setAttribute('aria-pressed',key===settings.mode||settings[key]===true)
  }
  for(let i=0;i<5;i++){
    const b=el('stages').children[i],locked=i>=settings.unlocked
    b.disabled=locked;b.setAttribute('aria-pressed',selected===i+1)
    b.querySelector('svg').style.display=locked?'':'none'
    b.querySelector('.rating').textContent='★'.repeat(settings.stars[i])
  }
}
function celebrate(finale){
  const holder=el('celebration')
  holder.replaceChildren()
  for(let j=0;j<(finale?88:38);j++){
    const bit=document.createElement('i')
    bit.style.left=(j*37%100)+'%'
    bit.style.background=['#ffcb1c','#fe578b','#74fceb','#aff666','#fff'][j%5]
    bit.style.animationDelay=(-j*.17)+'s'
    bit.style.animationDuration=(3+j%5*.47)+'s'
    holder.appendChild(bit)
  }
}
function screenChanged(){
  const state=game.state,title=state==='title'
  if(!game.flying)release()
  if(title){
    selected=Math.min(game.stage,settings.unlocked)
    for(const p of game.ships)p.active=false
  }
  load(title?1:game.stage)
  document.body.dataset.state=state
  el('title').hidden=!title
  for(const c of layers)c.canvas.hidden=title
  el('pause').hidden=el('guns').hidden=!game.flying
  el('prize').hidden=state!=='clear'||!game.newGun
  if(!el('prize').hidden){
    const icon=el('guns').children[game.newGun].firstChild.cloneNode(true)
    icon.querySelector('[id]')?.removeAttribute('id')
    el('prize').replaceChildren(icon,'New gun!  '+guns[game.newGun])
  }
  document.querySelector('.settings').hidden=!title&&state!=='paused'
  const dialog=el('dialog')
  dialog.hidden=title||game.flying||state==='leaving'
  if(!dialog.hidden){
    const labels={clear:['Stage clear!','Next'],paused:['Paused','Play'],retry:['Try again','Retry'],ending:['You did it!','Play again']}
    const [heading,action]=labels[state]
    dialog.querySelector('h2').textContent=heading
    el('next').querySelector('span').textContent=action
    el('award').replaceChildren()
    if(state==='clear'||state==='ending')for(let i=0;i<3;i++){
      const star=document.createElement('span');star.textContent='★'
      if(state==='clear'&&i>=game.stars)star.className='empty'
      el('award').appendChild(star)
    }
  }
  refresh();dirty=true;last=0
  if(!game.flying)hush()
  if(state==='ending'||state==='clear')celebrate(state==='ending')
}
for(let i=0;i<5;i++){
  const b=document.createElement('button')
  b.setAttribute('aria-label',stages[i])
  b.innerHTML='<canvas></canvas><b>'+(i+1)+'</b><svg viewBox="0 0 48 48"><path d="M13 22V16A11 11 0 0 1 35 16V22" fill="none" stroke-width="6"/><rect x="8" y="21" width="32" height="22" rx="6" fill="white"/><path d="M24 30V36" stroke="#203767" stroke-width="6"/></svg><span class="rating"></span>'
  landscape(b.firstChild,i)
  b.onclick=()=>{selected=i+1;refresh();sound('pop')}
  el('stages').appendChild(b)
}
function setMode(mode){settings.mode=mode==='normal'?'normal':'easy';save();refresh()}
for(const k of ['easy','normal'])el(k).onclick=()=>{setMode(k);sound('pop')}
for(const k of ['music','sound'])el(k).onclick=()=>{
  settings[k]=!settings[k];save();refresh();if(settings[k])unlock();sound('pop')
}
el('play').onclick=()=>game.start(selected)
el('pause').onclick=()=>game.pause()
el('back').onclick=()=>game.enter('title')
el('next').onclick=()=>{
  if(game.state==='paused')game.resume()
  else if(game.state==='retry')game.start(game.stage)
  else if(game.state==='ending')game.start(1)
  else if(game.stage===5){game.enter('ending');sound('clear')}
  else game.start(game.stage+1)
}
function release(){stick.id=null;game.steer(0,0)}
addEventListener('pointerdown',e=>{
  unlock()
  if(!game.flying||stick.id!==null||e.target.closest('button,a,#guns'))return
  stick.id=e.pointerId;stick.x=e.clientX;stick.y=e.clientY
  try{document.body.setPointerCapture(e.pointerId)}catch{}
})
addEventListener('click',unlock,true)
addEventListener('pointermove',e=>{
  if(stick.id!==e.pointerId)return
  const span=Math.min(w,h)*.26
  game.steer((e.clientX-stick.x)/span,(e.clientY-stick.y)/span)
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])addEventListener(type,e=>{if(stick.id===e.pointerId)release()})
addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){game.pause();hush()}
  last=0
})
addEventListener('resize',resize)
function advance(dt){
  while(dt>1e-8){const d=Math.min(dt,1/60);game.tick(d);dt-=d}
}
function frame(now){
  const delta=last?(now-last)/1000:0
  last=now
  if(!manual&&!document.hidden){
    if(game.flying||game.state==='leaving'){
      if(skip>0)skip--
      else if(!low){
        slow=Math.max(0,slow+(delta>.032?1:-.4))
        if(slow>32){low=true;resize()}
      }
      advance(Math.min(.1,delta));dirty=true
    }
    audio(game)
  }
  if(dirty)draw()
  requestAnimationFrame(frame)
}
const gl=renderer.getContext(),pixel=new Uint8Array(4)
window.__pilot={
  get state(){return game.state},get stage(){return game.stage},get mode(){return settings.mode},
  get hearts(){return game.hearts},get score(){return game.score},get bossHealth(){return game.hp},
  get gun(){return settings.gun},get combo(){return game.combo},
  selectGun:id=>game.selectGun(typeof id==='string'?guns.indexOf(id):id),
  openWeakSpot:()=>game.openWeakSpot(),
  get scale(){return scale},get low(){return low},get game(){return game},
  startStage:n=>game.start(n),skipToBoss:()=>game.beginBoss(),setMode,
  steer:(x,y)=>game.steer(x,y),
  freeze(on=true){manual=on;last=0;if(on)hush()},
  step(seconds,render=true){advance(seconds);if(render)draw()},
  measure(){
    const start=performance.now();draw()
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    return {ms:performance.now()-start,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  }
}
resize();screenChanged();selected=settings.unlocked;refresh();draw();requestAnimationFrame(frame)
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{})

