import * as T from '../lib/three.module.js'

export const tau = Math.PI * 2
export function random(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
}

// Bake painted parts into one indexed mesh per repeatable model. The fourth
// paint component controls surface gloss, or marks a self-lit detail.
const unit = new Map()
function shape(name, build) {
  if (!unit.has(name)) unit.set(name,build())
  return unit.get(name)
}
export class Model {
  p=[]; n=[]; c=[]; i=[]
  add(g,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,finish=.32) {
    const offset=this.p.length/3, color=new T.Color(col)
    const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))
    const nm=new T.Matrix3().getNormalMatrix(mat), v=new T.Vector3()
    const {normal,position}=g.attributes
    for(let j=0;j<position.count;j++) {
      v.fromBufferAttribute(position,j).applyMatrix4(mat)
      this.p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,j).applyNormalMatrix(nm)
      this.n.push(v.x,v.y,v.z)
      this.c.push(color.r,color.g,color.b,finish)
    }
    for(let j=0;j<(g.index?.count??position.count);j++) this.i.push(offset+(g.index?g.index.getX(j):j))
    return this
  }
  oval(...a) {return this.add(shape('o',()=>new T.SphereGeometry(1,20,12)),...a)}
  bead(...a) {return this.add(shape('b',()=>new T.SphereGeometry(1,10,6)),...a)}
  rock(...a) {return this.add(shape('r',()=>new T.IcosahedronGeometry(1,0)),...a)}
  box(...a) {return this.add(shape('x',()=>new T.BoxGeometry()),...a)}
  tube(...a) {return this.add(shape('t',()=>new T.CylinderGeometry(1,1,1,16)),...a)}
  cone(...a) {return this.add(shape('k',()=>new T.CylinderGeometry(.45,1,1,10)),...a)}
  hoop(...a) {return this.add(shape('h',()=>new T.TorusGeometry(1,.085,6,32)),...a)}
  geometry(){
    const g=new T.BufferGeometry()
    for(const [name,data,size] of [['position',this.p,3],['normal',this.n,3],['paint',this.c,4]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,size))
    g.setIndex(this.i)
    return g
  }
}
export function paint(stage,fog) {
  return new T.ShaderMaterial({
    uniforms:{haze:{value:new T.Color(fog)},light:{value:new T.Vector3(...[
      [-.52,.81,.38],[-.65,.65,.25],[.45,.75,.48],[-.92,.27,.18],[-.6,.55,.55]
    ][stage-1]).normalize()},tint:{value:new T.Color([0xfff7ed,0xffe7cd,0xdbebff,0xffba80,0xe1e7ff][stage-1])}},
    vertexShader:`
    attribute vec4 paint;
    #ifdef FLEET
      uniform float flash;
      varying float gleam;
    #endif
    varying vec4 ink;
    varying vec3 norm, pos;
    void main(){
      vec4 p=vec4(position,1.);
      vec3 n=normal;
      #ifdef FLEET
        #ifdef USE_INSTANCING_COLOR
          gleam=instanceColor.r;
        #else
          gleam=flash;
          if(paint.a<0. && flash>.0022){
            p.y=(p.y+.024)*.16-.024+abs(abs(p.x)-.39)*.32;
          }
        #endif
      #endif
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
        mat3 im=mat3(instanceMatrix);
        n=im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
      #endif
      ink=vec4(paint.rgb,abs(paint.a));
      #ifdef USE_INSTANCING_COLOR
        if(instanceColor.g>.5&&paint.a<1. && max(paint.r,paint.b)>.36)ink.rgb=vec3(1.,.59,.008);
      #endif
      norm=normalize(mat3(modelMatrix)*n);
      pos=(modelMatrix*p).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      #ifdef FLEET
        // Keep nearby scenery from obscuring the robots.
        gl_Position.z *= .84;
      #endif
    }`,
    fragmentShader:`
    varying vec4 ink;
    varying vec3 norm,pos;
    uniform vec3 light,haze,tint;
    #ifdef FLEET
      varying float gleam;
    #endif
    void main(){
      vec3 n=normalize(norm),v=normalize(cameraPosition-pos);
      float nd=dot(n,light), rim=pow(1.-max(0.,dot(n,v)),3.);
      vec3 fill=mix(vec3(.21,.24,.42),vec3(.61,.72,.94),n.y*.5+.5);
      vec3 c=ink.rgb*(fill+tint*(max(0.,nd)*1.04+.045));
      c+=tint*pow(max(0.,dot(normalize(light+v),n)),38.)*ink.a;
      c+=rim*(vec3(.085,.17,.26)+tint*max(0.,nd)*.85);
      if(ink.a>1.5)c=ink.rgb*ink.a;
      #ifdef FLEET
        if(gleam<0.)c+=vec3(.52,.24,.04)*(-gleam)*(rim+.15);
      #endif
      float f=smoothstep(56.,231.,length(pos));
      gl_FragColor=vec4(mix(c,haze,f*.96),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #ifdef FLEET
        float amount=max(0.,gleam);
        #ifdef USE_INSTANCING
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),amount*.91);
        #else
          float face=step(1.5,ink.a)+1.-step(.007,ink.r+ink.g);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),amount*mix(.68,.07,min(1.,face)));
        #endif
      #endif
    }`
  })
}
export function repeated(scene,model,material,count) {
  const mesh=new T.InstancedMesh(model.geometry(),material,count)
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  return mesh
}
const tmp=new T.Object3D()
export function place(mesh,i,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0) {
  tmp.position.set(x,y,z)
  tmp.rotation.set(rx,ry,rz)
  tmp.scale.set(w,h,d)
  tmp.updateMatrix()
  mesh.setMatrixAt(i,tmp.matrix)
  mesh.instanceMatrix.needsUpdate=true
}

