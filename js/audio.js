import {settings} from './game.js'

// The media element requests the playback channel on older mobile Safari.
// Generate a silent one-second, 8 kHz mono WAV entirely in memory.
function playbackChannel(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  const data=new Uint8Array(8044).fill(128),view=new DataView(data.buffer)
  data.set(new TextEncoder().encode('RIFF    WAVEfmt                 data    '),0)
  for(const [at,value] of [[4,8036],[16,16],[20,65537],[24,8000],[28,8000],[32,524289],[36,0x61746164],[40,8000]])
    view.setUint32(at,value,true)
  const player=new Audio(URL.createObjectURL(new Blob([data],{type:'audio/wav'})))
  player.loop=true;player.setAttribute('playsinline','')
  return player
}
const tunes=[
 [0,4,7,12,9,7,4,2,0,4,9,7,4,2,0,null],
 [0,3,7,10,7,5,3,0,5,7,10,12,10,7,5,null],
 [0,7,5,3,10,7,5,null,3,5,7,12,10,7,5,3],
 [4,7,9,11,12,11,9,7,5,9,7,4,2,4,0,null],
 [0,null,7,null,14,12,null,7,4,null,9,null,7,null,2,null],
 [0,0,7,null,10,7,12,7,0,3,5,7,10,7,5,3]
]
const jingles={warning:[523,392,659,784],clear:[523,659,784,1047,988,1175,1568],gift:[659,988,1319],refill:[392,523,659,784,1047]}
const tempos=[.27,.24,.29,.3,.41,.213],roots=[330,294,349,392,262,294]
let ctx,media,motor,engine,master,hum,buzz,next=0,beat=0,lastTune=-1
export function unlock(){
  try{
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)()
      master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination)
      hum=ctx.createOscillator();hum.type='triangle';hum.frequency.value=244
      buzz=ctx.createGain();buzz.gain.value=0;hum.connect(buzz).connect(master);hum.start()
      motor=ctx.createOscillator();motor.type='triangle';motor.frequency.value=65
      engine=ctx.createGain();engine.gain.value=0;motor.connect(engine).connect(master);motor.start()
      if(/iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)media=playbackChannel()
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    if(media?.paused&&(settings.sound||settings.music))media.play().catch(()=>{})
  }catch{}
}
function note(freq,end,length,volume,wave='sine',delay=0){
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
  o.type=wave;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+length)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.012)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(g).connect(master);o.start(t);o.stop(t+length+.01)
}
export function sound(name,v=1){
  if(!ctx||!settings.sound)return
  if(name==='pew')note(1080,490,.105,.045)
  else if(name==='pop'){note(365,1320,.15,.19);note(820+v*72,1100+v*72,.29,.122,'triangle',.054)}
  else if(name==='combo'){note(465+v*88,660+v*119,.24,.18);note(625+v*108,830+v*124,.34,.14,'sine',.1)}
  else if(name==='plate')note(1500,650,.17,.13,'triangle')
  else if(name==='switch'||name==='ring')note(605+100*v,1120+110*v,.31,.18)
  else if(name==='ouch')note(215+290*v,540+500*v,.135,.137,'triangle')
  else if(name==='whistle'){
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
    o.frequency.setValueAtTime(430,t);o.frequency.exponentialRampToValueAtTime(1180,t+v)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+v*.85);g.gain.linearRampToValueAtTime(0,t+v)
    o.connect(g).connect(master);o.start();o.stop(t+v)
  }
  else if(name==='triple'){for(let i=0;i<3;i++)note(923+i*154,460,.12,.058,'triangle',i*.025)}
  else if(name==='rocket')note(166,988,.49,.14,'triangle')
  else if(name==='boom'){for(let i=0;i<6;i++)note(340+i*127,1640,.28,.11,'sine',i*.044)}
  else if(name==='dodge')note(484,878,.24,.14)
  else if(name==='bull'){note(820,1290,.25,.19);note(1310,1570,.38,.14,'sine',.12)}
  else if(name==='boing')note(132,480,.38,.25,'triangle')
  else if(name==='whoosh')note(205,770,.38,.072,'triangle')
  else if(name==='splat'){
    note(330,61,.21,.31,'triangle');note(108,509,.39,.27,'triangle',.11)
    for(let i=0;i<5;i++)note(220+i*86,105,.115,.1,'sine',i*.032)
  }else jingles[name]?.forEach((v,i)=>note(v,v,.36,.15,'triangle',.124*i+(name==='refill'?.16:0)))
}
export function audio(g){
  if(!ctx)return
  const t=ctx.currentTime
  const play=g.flying&&!document.hidden
  buzz.gain.setTargetAtTime(play&&settings.sound&&g.beam?.087:0,t,.035)
  hum.frequency.setTargetAtTime((g.twin>0?305:222)+13*Math.sin(g.time*17),t,.03)
  engine.gain.setTargetAtTime(play&&settings.sound?.072:0,t,.06)
  motor.frequency.setTargetAtTime(58+Math.abs(g.roll)*82+2*Math.sin(g.time*6),t,.075)
  if(!play&&g.state!=='title'&&g.state!=='ending'||!settings.music||document.hidden)return
  const k=g.state==='boss'?5:g.state==='title'?0:g.stage-1
  if(k!==lastTune){next=t;beat=0;lastTune=k}
  if(t<next-.08)return
  const delay=Math.max(0,next-t),semitone=tunes[k][beat%16],root=roots[k]
  if(semitone!==null){
    const hz=root*2**(semitone/12)
    note(hz,hz,k===4?.78:.32,.072,'sine',delay)
  }
  if(beat%4===0||k===5&&beat%2===0){
    const bass=root*(beat%16<8?.5:.375)
    note(bass,bass,.43,.088,'triangle',delay)
  }
  if(k===5&&beat%2)note(149,55,.12,.11,'sine',delay)
  if(play&&beat%4===2)note(root*1.5,root*1.5,.12,.066,'triangle',delay)
  next=t+delay+tempos[k]*(play?.78:1);beat++
}
export function hush(){
  if(!ctx)return
  buzz.gain.setTargetAtTime(0,ctx.currentTime,.02)
  engine.gain.setTargetAtTime(0,ctx.currentTime,.02)
  if(document.hidden){media?.pause();ctx.suspend().catch(()=>{})}
}
