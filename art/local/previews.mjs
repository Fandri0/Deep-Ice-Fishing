import * as T from 'three'

// Render each unique item once, sharing the game's GL context and the original meshes.
export function previews(renderer,assets){
 const cache=new Map(),w=144,h=112
 const target=new T.WebGLRenderTarget(w,h,{samples:2,colorSpace:T.SRGBColorSpace})
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,550)
 camera.position.z=220
 const scene=new T.Scene(),key=new T.DirectionalLight(0xfff7da,2.15)
 key.position.set(-3,5,5)
 scene.add(key,new T.HemisphereLight(0xffffff,0xccefff,2))
 const buffer=new Uint8Array(w*h*4),canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d'),frame=ctx.createImageData(w,h)
 function make(id,isRod){
  const obj=assets[id].obj.clone()
  obj.scale.setScalar(1);obj.position.set(0,0,0)
  if(isRod)obj.rotation.set(0,1.43,.64,'ZXY')
  else obj.rotation.set(.11,.18,-.12)
  const box=new T.Box3().setFromObject(obj,true),size=box.getSize(new T.Vector3())
  const scale=Math.min((w-8)/size.x,(h-8)/size.y)
  obj.scale.setScalar(scale)
  box.getCenter(obj.position).multiplyScalar(-scale)
  scene.add(obj)
  const alpha=renderer.getClearAlpha(),previous=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target)
   renderer.setClearAlpha(0)
   renderer.render(scene,camera)
   renderer.readRenderTargetPixels(target,0,0,w,h,buffer)
   for(let i=0;i<h;i++)frame.data.set(buffer.subarray(i*w*4,(i+1)*w*4),(h-1-i)*w*4)
   ctx.putImageData(frame,0,0)
   return canvas.toDataURL()
  }finally{
   scene.remove(obj)
   renderer.setClearAlpha(alpha)
   renderer.setRenderTarget(previous)
  }
 }
 return (id,isRod=false)=>{
  if(!cache.has(id))cache.set(id,make(id,isRod))
  return '<img alt="" draggable="false" class="preview" src="'+cache.get(id)+'">'
 }
}

// Reuse the animated models between casts. Draw the live view into the
// existing canvas after the main scene, with no second WebGL context.
export function catchView(renderer,assets,element){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
 camera.position.z=6
 const light=new T.DirectionalLight(0xfff8dd,2.1)
 light.position.set(-4,6,5)
 scene.add(light,new T.HemisphereLight(0xffffff,0xace2ff,2.46))
 const models=new Map()
 const background=new T.Mesh(new T.CircleGeometry(.96,48),new T.MeshBasicMaterial({color:0x124071}))
 background.position.z=-2
 scene.add(background)
 let current,bounds
 function measure(){bounds=element.getBoundingClientRect()}
 new ResizeObserver(measure).observe(element)
 return (id,dt,warning,surge,t)=>{
   if(!models.has(id)){
     const obj=assets[id].obj.clone()
     obj.scale.setScalar(1);obj.position.set(0,0,0);obj.rotation.set(0,0,0)
     const box=new T.Box3().setFromObject(obj,true)
     const factor=1.61/box.getSize(new T.Vector3()).x
     box.getCenter(obj.position).multiplyScalar(-factor)
     obj.scale.setScalar(factor)
     const mixer=new T.AnimationMixer(obj)
     mixer.clipAction(assets[id].clips.swim.getClip()).play()
     models.set(id,{obj,mixer,tail:obj.getObjectByName('tail')})
   }
   const fish=models.get(id)
   if(current!==fish){
     if(current)scene.remove(current.obj)
     scene.add(fish.obj);current=fish;measure()
   }
   fish.mixer.update(dt*(surge?3:1.2))
   fish.obj.rotation.z=warning?-.28:surge?.16*Math.sin(t*21):.09*Math.sin(t*3)
   fish.obj.rotation.x=id==='icewing'?.67:.14
   if(fish.tail)fish.tail.rotation.z=warning?.56:surge?.32*Math.sin(t*23):0
   background.material.color.setHex(surge?0xb33049:warning?0xa66628:0x124071)
   const {left,bottom,width,height}=bounds
   if(!width||!height)return
   const clear=renderer.autoClear
   renderer.autoClear=false
   renderer.setViewport(left,innerHeight-bottom,width,height)
   renderer.clearDepth()
   renderer.render(scene,camera)
   renderer.setViewport(0,0,innerWidth,innerHeight)
   renderer.autoClear=clear
 }
}
