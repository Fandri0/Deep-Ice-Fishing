import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const info=JSON.parse(fs.readFileSync('models/catalog.json')),loader=new GLTFLoader()
// Headless geometry tests skip browser image decoding. The WebGL pass checks textures.
loader.register(()=>({name:'geometryTests',loadTexture:async()=>new T.Texture()}))
const read=f=>loader.parseAsync(Uint8Array.from(fs.readFileSync(f)).buffer,'')
const models=await Promise.all(info.map(x=>read('models/'+x.file)))
function obj(s,n){
 const o=s.getObjectByName(n)
 assert(o,'Missing '+n);return o
}
const bounds=o=>new T.Box3().setFromObject(o,true)
for(const [i,m] of models.entries()){
 assert.deepEqual(m.animations.map(a=>a.name),info[i].clips)
 const mixer=new T.AnimationMixer(m.scene)
 for(const c of m.animations){
  mixer.clipAction(c).play()
  for(let k=0;k<9;k++){
   mixer.setTime(c.duration*k/9)
   const b=bounds(m.scene)
   assert([...b.min,...b.max].every(Number.isFinite))
  }
  mixer.stopAllAction()
 }
}
const avatar=models[0].scene
const figure=bounds(avatar)
assert(Math.abs(figure.max.y-1.8)<1e-4&&Math.abs(figure.min.y)<1e-4)
assert.equal(obj(avatar,'rod_socket').parent.name,'hand_R')
for(const side of ['L','R']){
 assert(Math.abs(bounds(obj(avatar,'shoe_'+side)).min.y)<1e-4)
 assert(obj(avatar,'leg_'+side+'_mesh').geometry.attributes.uv)
}
for(const rod of models.slice(2,7)){
 const angler=models[0].scene.clone(),arm=obj(angler,'rod_socket'),r=rod.scene.clone()
 arm.add(r)
 const mix=new T.AnimationMixer(angler)
 for(const clip of models[0].animations){
  mix.clipAction(clip).play()
  for(let k=0;k<16;k++){
   mix.setTime(clip.duration*k/16)
   const pos=n=>obj(angler,n).getWorldPosition(new T.Vector3())
   assert(pos('rod_socket').distanceTo(pos('grip'))<1e-6)
   assert(pos('tip').y>0)
  }
  mix.stopAllAction()
 }
}
for(let i=8;i<16;i++){
 const fish=models[i].scene
 obj(fish,'hook_socket');obj(fish,'tail')
 const size=info[i].size,scale=Math.min(1.75,1.78/size[0],1.14/size[1],1.14/size[2])
 const holder=new T.Group();holder.add(fish.clone());holder.scale.setScalar(scale)
 const mixer=new T.AnimationMixer(holder);mixer.clipAction(models[i].animations[0]).play()
 for(let k=0;k<32;k++){
  mixer.setTime(k*.07)
  const b=bounds(holder)
  assert(b.min.z>-.79&&b.max.z<.79&&b.min.y>-.68&&b.max.y<.75&&b.max.x<1.51&&b.min.x>-1.51,info[i].title)
 }
}
const assembled=(await read('harbor.glb')).scene
for(let k=1;k<=5;k++)assert(bounds(obj(assembled,'slot_'+k)).max.y<2.84)
for(let o of ['workshop','trainer','aquarium']){
 const b=bounds(obj(assembled,o));assert(b.min.x>2||b.max.x< -2)
}
const tr=bounds(obj(assembled,'tractor'))
assert(tr.min.x>-2&&tr.max.x<2&&tr.max.z<-.5)
assert(obj(assembled,'tow_socket').getWorldPosition(new T.Vector3()).z> -1.5)
for(const k of ['line_socket'])obj(models[7].scene,k)
for(const k of ['drum','needle','crank'])obj(models[16].scene,k)
console.log('GLB round-trip, animations, fittings, tank bounds and tractor lane passed')
