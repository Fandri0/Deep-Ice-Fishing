import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries, mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
export {T}
export const pi=Math.PI, tau=2*pi, sides=[-1,1], V=(...a)=>new T.Vector3(...a)
export const ink=0x16273e, navy=0x254264, steel=0x547a92, silver=0xacc8cf, milk=0xfff4d9, white=0xf5fbff, mint=0x67f4de, teal=0x0eb5b6, orange=0xff6029, yellow=0xffc32e, gold=0xe28b20, black=0x101826
export function node(p,name,x=0,y=0,z=0){
 const g=new T.Group(); g.position.set(x,y,z); g.name=name; p?.add(g); return g
}
export function form(p,geom,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,roughness:.72}));p.add(m)
 m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m
}
export function box(p,c,x,y,z,w,h,d,b=.01,...rot){
 return form(p,b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d),c,x,y,z,...rot)
}
export function cyl(p,c,x,y,z,r,h,axis='y',n=16,rt=r){
 return form(p,new T.CylinderGeometry(rt,r,h,n,1,false,pi/n),c,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0)
}
export function disk(p,c,x,y,z,r,h,n){return cyl(p,c,x,y,z,r,h,'z',n)}
export function ring(p,c,x,y,z,r,t,axis='z',span=tau,n=20){
 return form(p,new T.TorusGeometry(r,t,6,n,span),c,x,y,z,axis==='y'?pi/2:0,axis==='x'?pi/2:0)
}
export function ball(p,c,x,y,z,w,h=w,d=w,n=12){
 const g=new T.SphereGeometry(1,n,8);g.scale(w,h,d);return form(p,g,c,x,y,z)
}
export function bar(p,c,a,b,r,r2=r,n=10){
 const dir=V(...b).sub(V(...a)), m=cyl(p,c,...V(...a).lerp(V(...b),.5).toArray(),r,dir.length(),'y',n,r2)
 m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return m
}
export function tube(p,c,pts,r,n=12){
 return form(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,7),c)
}
export function plate(p,c,pts,z,depth,b=.005){
 const path=new T.Shape(pts.map(a=>new T.Vector2(...a)))
 const g=new T.ExtrudeGeometry(path,{depth,steps:1,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:1})
 g.translate(0,0,-depth/2);return form(p,g,c,0,0,z)
}
export function radial(n,fn){for(let i=0;i<n;i++)fn(i*tau/n,i)}
// Collapse decorative parts into one vertex-coloured draw per rigid body.
export function combine(root){
 root.traverse(g=>{
  if(!g.isGroup)return
  const parts=g.children.filter(m=>m.isMesh && m.material.opacity===1)
  if(!parts.length)return
  const geos=parts.map(m=>{
   m.updateMatrix()
   const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   geo.applyMatrix4(m.matrix);geo.deleteAttribute('uv')
   if(!geo.attributes.normal)geo.computeVertexNormals()
   if(!geo.attributes.color){
    const rgb=new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)m.material.color.toArray(rgb,i)
    geo.setAttribute('color',new T.BufferAttribute(rgb,3))
   }
   return geo
  })
  const geo=mergeVertices(mergeGeometries(geos),1e-6)
  g.remove(...parts)
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.74}))
  mesh.name=g.name+'_mesh'; g.add(mesh)
 })
 return root
}
export function motion(name,seconds,spec){
 let tracks=[]
 for(const [obj,angles] of spec){
  const times=angles.map((_,i)=>i*seconds/(angles.length-1))
  const qs=angles.flatMap(a=>new T.Quaternion().setFromEuler(new T.Euler(...a)).toArray())
  tracks.push(new T.QuaternionKeyframeTrack(obj.name+'.quaternion',times,qs))
 }
 return new T.AnimationClip(name,seconds,tracks)
}
export function spin(name,obj,axis='x',sec=1){
 return motion(name,sec,[[obj,Array.from({length:5},(_,i)=>['x','y','z'].map(v=>v===axis?i*pi/2:0))]])
}
