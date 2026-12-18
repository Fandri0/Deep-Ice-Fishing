import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.querySelector(id),canvas=$('canvas'),scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xe4f3f8)
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,150),controls=new OrbitControls(camera,canvas)
controls.enablePan=false;controls.minZoom=.5;controls.maxZoom=6
scene.add(new T.HemisphereLight(0xfffaff,0xc8dafa,1.83))
const sun=new T.DirectionalLight(0xfff0dc,2.15)
sun.position.set(-4,8,4);sun.castShadow=true;scene.add(sun,sun.target)
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025
const rim=new T.DirectionalLight(0xc7f7ff,1.65)
rim.position.set(3,4,-4);scene.add(rim)
const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({color:0x5283b4,opacity:.26}))
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground)
const loader=new GLTFLoader(),assets=[],labels={hold:'С удочкой',idle:'Покой',walk:'Ходьба',pull:'Рывок',swim:'Плавание',wind:'Подмотка',drive:'Колёса',haul:'Лебёдка',crank_turn:'Рукоятка',tick:'Стрелка',open:'Ворота'}
const buttons=[],mobile=$('#mobile'),clip=$('#clip'),extra=$('#extra'),play=$('#play')
let crew=[],current,model,box,center,elapsed,playing=true,mixers=[],rod=-1,fish=8
const categories={0:'Команда',2:'Снасти',8:'Мелководье',12:'Затонувший лес',16:'Станция'}
const hook=(o,n)=>o.getObjectByName(n)
function attach(o,n,i){const a=assets[i].scene.clone();hook(o,n).add(a);return a}
function animate(o,i,k=0){
 const a=new T.AnimationMixer(o),action=a.clipAction(assets[i].animations[k])
 if((i===16&&k===2)||i===19)action.setLoop(T.LoopPingPong,Infinity)
 action.play();a.update(0);mixers.push(a)
}
function assemble(){
 crew=[]
 for(const [id,x,y,z,angle] of layout){
  const i=catalog.findIndex(m=>m.id===id),o=assets[i].scene.clone()
  o.position.set(x,y,z);o.rotation.y=angle;model.add(o)
  if(i===0){attach(o,'rod_socket',2);crew.push([o,i])}
  if(i===17)for(let k=0;k<5;k++)attach(o,'slot_'+(k+1),2+k)
  if(i===18){
   const j=x<-6?8:15,f=attach(o,'display_socket',j)
   f.scale.setScalar(j===8?1.7:1.16);crew.push([f,j])
  }
 }
}
function updateLine(){
 const line=hook(model,'fishing_line')
 if(!line)return
 const a=hook(hook(model,'angler'),'tip').getWorldPosition(new T.Vector3()),b=new T.Vector3(0,-.25,1)
 line.position.copy(a).lerp(b,.5);line.scale.y=a.distanceTo(b)
 line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.sub(b).normalize())
}
function start(){
 mixers=[]
 if(current===19)crew.forEach(([o,j])=>animate(o,j,j===0?3:0))
 if(clip.value!=='')animate(model,current,+clip.value)
 if(current===16&&+clip.value===0)animate(model,16,1)
 if(current===0&&rod!==-1)animate(hook(model,'rod_socket').children[0],rod)
 if(current===18)animate(hook(model,'display_socket').children[0],fish)
}
function options(el,arr){
 el.replaceChildren(...arr.map(([key,value])=>new Option(value,key)));el.hidden=!arr.length
}
function show(i){
 if(model)scene.remove(model)
 current=i;model=assets[i].scene.clone();scene.add(model)
 const meta=catalog[i]
 $('header').classList.toggle('card',i===19)
 $('h2').textContent=meta.title
 $('#tag').textContent='Модель '+String(i+1).padStart(2,'0')+' / '+catalog.length
 $('#meta').textContent=meta.size.map(x=>x.toFixed(2).replace('.',',')).join(' × ')+' м  ·  '+meta.triangles.toLocaleString('ru')+' треугольников'
 if(i===19)$('#meta').textContent='Лёд 32 × 24 м'
 buttons.forEach((b,j)=>b.classList.toggle('on',i===j));mobile.value=i
 options(clip,meta.clips.map((k,j)=>[j,labels[k]]).filter(([k])=>i!==0||k!==(rod===-1?3:0)))
 if(i===0&&rod!==-1)clip.value='3'
 let entries=[]
 if(i===0){
  entries=catalog.slice(2,7).map((m,j)=>[j+2,m.title]);entries.push([-1,'Без удочки'])
  if(rod!==-1)attach(model,'rod_socket',rod)
 }
 if(i===17)for(let k=0;k<5;k++)attach(model,'slot_'+(k+1),k+2)
 if(i===18){
  entries=catalog.slice(8,16).map((m,j)=>[j+8,m.title])
  const f=attach(model,'display_socket',fish)
  f.scale.setScalar(Math.min(1.75,1.78/catalog[fish].size[0],1.14/catalog[fish].size[1],1.14/catalog[fish].size[2]))
 }
 if(i===19){
  assemble()
  const line=new T.Mesh(new T.CylinderGeometry(.006,.006,1,6),new T.MeshBasicMaterial({color:0xffffff}))
  line.name='fishing_line';model.add(line);updateLine()
 }
 options(extra,entries);extra.value=i===0?rod:fish
 play.hidden=clip.hidden&&i<18;start();if(i===19)updateLine()
 model.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=!m.material.transparent})
 box=new T.Box3().setFromObject(model,true);center=box.getCenter(new T.Vector3())
 ground.position.y=box.min.y-.002;ground.visible=i<2||i>=16
 const radius=box.getSize(new T.Vector3()).length()*.71
 sun.position.copy(center).add(new T.Vector3(-4,8,4).multiplyScalar(i===19?4:1));sun.target.position.copy(center)
 Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:i===19?94:25})
 sun.shadow.normalBias=.002*radius;sun.shadow.camera.updateProjectionMatrix()
 reset()
}
function direction(){
 if(current===19)return [.27,.88,1]
 if(current===0&&rod===-1)return [0,.095,1]
 if(current===0)return [.82,.35,1]
 if(current===1)return [1,.57,1.22]
 if(current>=2&&current<7)return [-1,.105,.025]
 if(current>=16)return [.52,.36,1]
 return [-.21,.107,1]
}
function frame(dir,w,h,padding=.79){
 const aspect=w/h
 camera.position.copy(center).add(new T.Vector3(...dir).normalize().multiplyScalar(19))
 controls.target.copy(center);camera.zoom=1;controls.update();camera.updateMatrixWorld()
 const bounds=new T.Box3()
 model.traverse(m=>{
  if(!m.isMesh)return
  const mat=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld)
  const pos=m.geometry.attributes.position
  for(let j=0;j<pos.count;j++)bounds.expandByPoint(new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(mat))
 })
 if(current===0&&clip.value==='2'){
  const tip=hook(model,'tip')
  if(tip){
   const t=mixers[0].time
   for(let k=0;k<14;k++){
    mixers[0].setTime(k*.85/14)
    bounds.expandByPoint(tip.getWorldPosition(new T.Vector3()).applyMatrix4(camera.matrixWorldInverse))
   }
   mixers[0].setTime(t);model.updateMatrixWorld(true)
  }
 }
 const size=bounds.getSize(new T.Vector3()),off=bounds.getCenter(new T.Vector3())
 const shift=new T.Vector3(off.x,off.y,0).applyQuaternion(camera.quaternion)
 camera.position.add(shift);controls.target.add(shift)
 const half=Math.max(size.y,size.x/aspect)/padding/2
 Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
 camera.updateProjectionMatrix();controls.update()
}
function reset(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false)
 frame(direction(),w,h,Math.min(current===0?.65:.75,Math.max(.35,1-225/h)))
 if(current===19){
  controls.target.set(0,.84,-1.45);camera.position.copy(controls.target).add(new T.Vector3(4.6,12,17))
  camera.zoom=Math.min(2.12,Math.max(1.6,1.85*w/h));controls.update();camera.updateProjectionMatrix()
 }
}
function tick(ms){
 const dt=Math.min((ms-(elapsed||ms))/1000,.08);elapsed=ms
 if(playing)mixers.forEach(a=>a.update(dt))
 if(current===19)updateLine()
 renderer.render(scene,camera)
}
async function init(){
 for(const [i,m] of catalog.entries()){
  const raw=Uint8Array.from(atob(files[m.id]),c=>c.charCodeAt(0))
  assets.push(await loader.parseAsync(raw.buffer,''))
  if(categories[i]){const h=document.createElement('h3');h.textContent=categories[i];$('nav').append(h)}
  const b=document.createElement('button')
  b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+m.title
  b.onclick=()=>show(i);buttons.push(b);$('nav').append(b);mobile.add(new Option(m.title,i))
 }
 const h=document.createElement('h3');h.textContent='Общий вид'
 $('nav').prepend(h,buttons[19]);mobile.prepend(mobile.lastElementChild)
 mobile.onchange=()=>show(+mobile.value)
 extra.onchange=()=>{if(!current)rod=+extra.value;else fish=+extra.value;show(current)}
 clip.onchange=()=>{mixers.forEach(a=>a.stopAllAction());start();if(current===0)reset()}
 play.onclick=()=>{playing=!playing;play.textContent=playing?'Пауза':'Пуск'}
 $('#reset').onclick=reset;window.onresize=reset;show(0);renderer.setAnimationLoop(tick)
 if(location.search.includes('proof')){
  renderer.setAnimationLoop(null)
  window.bayShot=(w,h,pos,target,fov)=>{
   show(19);renderer.setPixelRatio(1);renderer.setSize(w,h,false)
   const cam=new T.PerspectiveCamera(fov,w/h,.05,120)
   cam.position.set(...pos);cam.lookAt(...target)
   scene.background=new T.Color(0x96d7ff)
   scene.fog=new T.FogExp2(0xcbefff,.018)
   renderer.render(scene,cam)
   scene.background=new T.Color(0xe4f3f8);scene.fog=null
   return canvas.toDataURL()
  }
  window.shot=(i,w,h,dir,padding=.86,r=2)=>{
   rod=r;show(i);renderer.setPixelRatio(1);renderer.setSize(w,h,false)
   frame(dir||direction(),w,h,padding);renderer.render(scene,camera)
   return canvas.toDataURL()
  }
 }
 window.ready=true
}
init()
