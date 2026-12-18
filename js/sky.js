import * as T from '../lib/three.module.js'
import {random,tau} from './shapes.js'

const colors = [
 ['0862d8','38baff','c3f6ff','0c94d6','19e0e3'],
 ['1359bf','5ec4fc','ffecc7','d86a47','ffb668'],
 ['1a255c','455898','9fd5f5','20467d','4cabc5'],
 ['64368d','fb7495','ffda87','9b5392','ff966e'],
 ['070830','19165d','5b43a7','251d61','8155bf']
]
export function sky(scene,stage) {
  const [top,mid,edge,deep,surf]=colors[stage-1].map(s=>new T.Vector3(...s.match(/../g).map(v=>parseInt(v,16)/255)))
  const uniforms={top:{value:top},mid:{value:mid},edge:{value:edge},deep:{value:deep},
    surf:{value:surf},tick:{value:0},slide:{value:new T.Vector2()},lens:{value:new T.Matrix4()},flash:{value:0}}
  const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms,defines:{STAGE:stage},
    vertexShader:`varying vec2 screen;
    void main(){screen=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`
    varying vec2 screen;
    uniform vec3 top,mid,edge,deep,surf;
    uniform mat4 lens;
    uniform vec2 slide;
    uniform float tick,flash;
    float hash(vec2 p) {
      vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 r=normalize((lens*vec4(screen,1.,1.)).xyz);
      float a=max(0.,r.y);
      vec3 col=mix(edge,mid,1.-exp(-a*9.));
      col=mix(col,top,smoothstep(.08,.55,a));
      #if STAGE == 5
        vec2 uv=r.xy/(.65-r.z*.35);
        float neb=noise(uv*5.+3.)*.67+noise(uv*13.)*.33;
        col=mix(top,mid,neb)+vec3(.44,.12,.54)*smoothstep(.29,.86,neb-abs(uv.y-uv.x*.44-.12)*.65);
        for(int i=0;i<2;i++){
          vec2 p=uv*(i==0?44.:104.),id=floor(p);
          float h=hash(id),l=length(fract(p)-.5);
          col+=step(.82,h)*mix(vec3(.51,.78,1.),vec3(1.,.93,.76),hash(id+31.))*
           (1.-smoothstep(.0,.06+(h-.82)*.45,l))*(.7+.29*sin(tick*2.+h*111.));
        }
        vec2 p=uv-vec2(-.315,.134);
        float rad=.197,d=length(p)/rad;
        col+=vec3(.19,.52,1.)*exp(-abs(d-1.)*10.);
        vec2 ring=mat2(.956,.293,-.293,.956)*p/rad;
        float band=length(ring*vec2(1.,4.6));
        if(d<1.){
          vec3 n=vec3(p/rad,sqrt(1.-d*d));
          float lat=ring.y+.13*n.z;
          float b=.5+.3*sin(18.*lat)+.17*sin(36.*lat)+.08*sin(85.*lat);
          col=mix(vec3(.2,.31,.89),vec3(.24,.96,1.),b)*(.22+.88*max(0.,dot(n,vec3(-.55,.72,.42))));
          col+=vec3(.41,.7,1.)*pow(1.-n.z,2.);
        }
        if((d>1.||ring.y<0.)&&band>1.24&&band<1.78)
          col=mix(col,vec3(.93,.68,1.),(.65+.18*sin(band*55.))*smoothstep(.012,.03,abs(band-1.62)));
        float moon=r.y+.48-.13*r.x*r.x;
        if(moon<.04){
          col+=vec3(.22,.3,.7)*exp(-abs(moon)*40.);
          if(moon<0.) col=mix(vec3(.15,.12,.38),vec3(.55,.56,.93),exp(moon*11.))+.09*noise(uv*45.);
        }
      #else
        #if STAGE == 4
        vec3 sun=normalize(vec3(-.15,.055,-1.));
        float size=.058;
        #else
        vec3 sun=normalize(vec3(-.49,.316,-1.));
        float size=.041;
        #endif
        float s=distance(sun,r);
        #if STAGE != 3
          col+=vec3(1.,.82,.45)*(.22*exp(-s*4.)+.65*exp(-s*15.));
          col=mix(col,vec3(1.,1.,.87),1.-smoothstep(size-.002,size,s));
        #endif
        if(r.y<0.){
          float dist=-19./r.y;
          vec2 p=r.xz*dist+slide;
          #if STAGE == 2
          col=mix(deep,surf,.52+.21*noise(p*.041)+.14*noise(p*.35));
          #else
          float ww=noise(p*vec2(.12,.65)+tick*.32);
          float w=noise(p*vec2(.48,2.3)-tick*.48);
          float shore=noise(p*.042);
          col=mix(deep,surf,.01+.56*shore+.22*ww);
          col+=.14*smoothstep(.63,.88,w*.45+ww*.55);
          float reflected=abs(r.x-sun.x);
          float path=exp(-reflected*12.);
          #if STAGE == 4
            col+=vec3(.95,.65,.27)*path*(.4+w);
          #endif
          float glint=smoothstep(.785-.19*path,.86-.19*path,w*.62+ww*.38);
          col+=vec3(1.,.99,.82)*glint;
          #endif
          col=mix(col,edge,smoothstep(82.,330.,dist));
        }
        col+=flash*vec3(.55,.64,.8);
      #endif
      gl_FragColor=vec4(col,1.);
    }`})
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
  plane.frustumCulled=false
  plane.renderOrder=-100
  scene.add(plane)
  return (cam,t,x,z)=>{
    uniforms.tick.value=t
    uniforms.slide.value.set(x,-z)
    uniforms.lens.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
    uniforms.flash.value=stage===3?.23*Math.pow(Math.max(0,Math.cos(t*.76)),80):0
  }
}

// A bank of shaded billows baked once, then repeated at different depths.
function cloudMap(stage,seed){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=256
  const c=canvas.getContext('2d'),r=random(seed)
  const [hi,mi,lo]=stage===3?['#d2f1ff','#7fa0d2','#34487f']:stage===4?
    ['#fff5ba','#ffb69c','#b96ea4']:['#ffffff','#f6fdff','#a5d5f8']
  function puff(x,y,w,h){
    c.save();c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(-.33,-.61,.05,0,0,1)
    g.addColorStop(0,hi);g.addColorStop(.6,mi);g.addColorStop(.96,lo);g.addColorStop(1,lo+'00')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(let i=0;i<12;i++)puff(55+i*36,185+r()*12,46+r()*16,24+r()*17)
  for(let i=0;i<9;i++){
    const h=(1-Math.abs(4-i)*.19)*(48+r()*68)
    puff(90+i*41,182-h*.58,55+r()*30,h)
  }
  for(let i=0;i<6;i++)puff(101+i*61,185-r()*27,62+r()*28,33+r()*34)
  c.globalCompositeOperation='source-atop'
  const grad=c.createLinearGradient(0,60,0,231)
  grad.addColorStop(0,hi+'ac');grad.addColorStop(.55,mi+'bc');grad.addColorStop(1,lo+'ea')
  c.fillStyle=grad;c.fillRect(0,0,512,256)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  return tex
}
export function clouds(scene,stage){
  if(stage===5)return ()=>{}
  const r=random(703)
  const list=[[-49,10,69,34],[54,10,77,44],[-54,1,91,31],[28,2,154,38],
    [-88,28,151,32],[113,34,160,43],[-32,-4,38,12],[43,-4,49,16]]
  for(let i=0;i<14;i++)list.push([(r()-.5)*360,r()*13-3,120+r()*130,17+r()*39])
  if(stage===3)for(let i=0;i<9;i++)list.push([(r()-.5)*260,40+r()*17,90+r()*86,68+r()*54])
  list.push([2,2,161,22],[-6,4,225,24])
  for(const p of list){
    if(stage===4 && p[0]/p[2]>-.48 && p[0]/p[2]<.07)p[0]-=.35*p[2]
    if(stage===2)p[1]+=13
    if(Math.abs(p[0]/p[2])<.21 && p[2]>130)p[1]+=6
  }
  list.push([1,2,194,26])
  const maps=[cloudMap(stage,11),cloudMap(stage,43)]
  const sets=maps.map((map,j)=>{
    const elements=list.filter((_,i)=>i%2===j)
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
      uniforms:{cloud:{value:map}},transparent:true,depthWrite:false,
      vertexShader:`varying vec2 coord;
        varying float fade;
        void main(){
          vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
          fade=smoothstep(1.,17.,-p.z);
          coord=uv;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`uniform sampler2D cloud;
        varying vec2 coord;
        varying float fade;
        void main(){
          gl_FragColor=texture2D(cloud,coord);
          gl_FragColor.a*=fade;
          #include <colorspace_fragment>
        }`
    }),elements.length)
    mesh.frustumCulled=false;mesh.renderOrder=j
    scene.add(mesh)
    return {mesh,elements}
  })
  const dummy=new T.Object3D()
  return (x,z,low)=>{
    for(const {mesh,elements} of sets){
      mesh.count=low?Math.ceil(elements.length*.55):elements.length
      for(let i=0;i<mesh.count;i++){
        const [cx,y,d,w]=elements[i]
        const depth=(d-z%265+265)%265
        dummy.position.set((cx-x%400+600)%400-200,y,-depth)
        const span=Math.min(depth*1.27,w*Math.min(1,depth/12,(266-depth)/18))
        dummy.scale.set(span,.5*span,1)
        dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}

