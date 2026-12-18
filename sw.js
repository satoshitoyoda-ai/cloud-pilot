const VERSION = 'cloud-pilot-v1.1.0'
const FILES = [
  './','./index.html','./manifest.json','./style.css','./plane.svg',
  './icon-180.png','./icon-192.png','./icon-512.png','./sw.js',
  './js/main.js','./js/game.js','./js/audio.js','./js/art.js','./js/badges.js',
  './js/display.js','./js/fleet.js','./js/panel.js','./js/shapes.js','./js/sky.js','./js/terrain.js',
  './lib/three.core.js','./lib/three.module.js','./lib/LICENSE-three.txt'
]
self.addEventListener('install',event=>event.waitUntil(
  caches.open(VERSION).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cloud-pilot-')&&k!==VERSION)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim())
))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
  event.respondWith(caches.open(VERSION).then(async cache=>{
    const hit=await cache.match(event.request,{ignoreSearch:true})
    return hit||fetch(event.request)
  }))
})
