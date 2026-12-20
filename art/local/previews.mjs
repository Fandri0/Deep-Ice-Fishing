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
 function make(id,type){
  const obj=assets[id].obj.clone()
  obj.scale.setScalar(1);obj.position.set(0,0,0)
  if(type==='vehicle'){
   // Ignore the light sprites; their screen-facing bounds skew the thumbnail.
   obj.children.filter(o=>o.isSprite).forEach(o=>obj.remove(o))
   obj.rotation.set(.26,1.05,0)
   if(obj.getObjectByName('pulley')){
    const mixer=new T.AnimationMixer(obj)
    mixer.clipAction(assets[id].clips.deploy.getClip()).play();mixer.setTime(3)
    const hook=obj.getObjectByName('hook'),pulley=obj.getObjectByName('pulley')
    hook.position.copy(obj.worldToLocal(pulley.getWorldPosition(new T.Vector3())));hook.position.y-=1
   }
  }else if(type==='rod')obj.rotation.set(0,1.43,.64,'ZXY')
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
 return (id,type=false)=>{
  if(!cache.has(id))cache.set(id,make(id,type))
  return '<img alt="" draggable="false" class="preview" src="'+cache.get(id)+'">'
 }
}
