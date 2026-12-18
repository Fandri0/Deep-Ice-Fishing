import {arrival} from './arrival.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {stages,fish,names} from './catalog.mjs'
import {world,halo} from './world.mjs'
import {bloom} from './bloom.mjs'
import {effects,shells} from './effects.mjs'
const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2
const icons={home:'M3 11L12 3L21 11V21H15V14H9V21H3Z',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',repeat:'M4 10A8 8 0 1 1 6 18M4 4V10H10',info:'M12 8V8.2M12 12V17M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12',play:'M6 3L21 12L6 21Z',next:'M4 4L15 12L4 20ZM20 4V20',hook:'M15 7V15A6 6 0 0 1 3 15V11L7 15M18 4A3 3 0 1 1 12 4A3 3 0 1 1 18 4'}
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',svg(b.dataset.icon)))
const mobile=matchMedia('(pointer:coarse)').matches
const canvas=$('view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.055,200)
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.fog=new T.FogExp2(0x9fdcff,.017)
const sun=new T.DirectionalLight(0xfff4d9,2.04)
sun.position.set(-17,33,15);sun.castShadow=true
sun.shadow.mapSize.setScalar(mobile?1024:2048)
Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.1,far:89})
sun.shadow.normalBias=.019;sun.shadow.bias=-.00022;sun.shadow.camera.updateProjectionMatrix()
const ambient=new T.HemisphereLight(0xfffaff,0xb2d6ff,1.556)
scene.add(ambient,sun,sun.target)
const render=bloom(renderer,scene,camera,mobile)
const lake=world(scene),fx=effects(scene),pearls=shells(scene),loader=new GLTFLoader()
const assets={}
async function load(id){
 const buffer=Uint8Array.from(atob(resources[id]),c=>c.charCodeAt(0)).buffer
 const {scene:obj,animations}=await loader.parseAsync(buffer,'')
 obj.traverse(m=>{
  if(!m.isMesh)return
  if(m.name.endsWith('_glow')){
   m.material=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.9,1.9,1.9)})
  }
  if(m.material.transparent)m.material.depthWrite=false
  m.castShadow=!m.material.transparent;m.receiveShadow=true
 })
 const mixer=new T.AnimationMixer(obj)
 const clips=Object.fromEntries(animations.map(c=>[c.name,mixer.clipAction(c)]))
 return assets[id]={obj,mixer,clips,play(name=animations[0]?.name){
  mixer.stopAllAction();const a=clips[name];if(!a)return
  a.reset().play();mixer.update(0)
 }}
}
await Promise.all(Object.keys(resources).map(load))
const solarGlow=halo(assets.solar.obj,0,0,5.459,0xffb216,24)
halo(assets.ufo.obj,0,-3,0,0x3fff8b,10)
for(const s of [-1,1]){
 halo(assets.jet.obj,s*3.485,-.758,-6.1,0x22bbff,4)
 halo(assets.heli.obj,s*.732,-.824,3.345,0xffee91,1.682)
 halo(assets.dragon.obj,s*1.134,2.814,6.356,0x20cfff,1.252)
}
const player=assets.angler,rod=assets.splinter
scene.add(player.obj)
player.obj.getObjectByName('rod_socket').add(rod.obj)
const tip=rod.obj.getObjectByName('tip')
const hookPos=o=>o.getWorldPosition(V())
const overlay=$('fx'),ctx=overlay.getContext('2d')
const state={mode:'free',stage:-1,time:0,auto:false,inspect:false,yaw:0,pitch:0,zoom:1,fish:0,mult:1,tier:0}
let t=0,heroClip='',unit=null,catchModel=null,deploy=0,focus=V(),desired=V(),aim=V(),warm=0,boot=true
const keys=new Set(),axis=new T.Vector2(),points=new Map(),particles=[]
const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
function hero(c){
 if(heroClip!==c){heroClip=c;player.play(c)}
}
function resize(){
 const w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.32:1.65,Math.sqrt(2400000/(w*h))))
 renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.fov=w<h?61:53;camera.updateProjectionMatrix()
 overlay.width=w;overlay.height=h
}
addEventListener('resize',resize);resize()
let toastTimer
function toast(s){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=s;toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function caption(id,txt){
 const a=$(id);a.textContent=a.dataset.t=txt;a.className='caption pop'
}
function burst(n=86){
 for(let j=0;j<n;j++){
  const a=tau*Math.random(),r=160+Math.random()*460
  particles.push({x:innerWidth*.5,y:innerHeight*.49,vx:Math.cos(a)*r,vy:Math.sin(a)*r-95,life:1+Math.random(),r:4+Math.random()*10,c:['#fff','#ffe656','#ffad26','#59efff'][j%4]})
 }
}
function drawStars(dt){
 ctx.clearRect(0,0,innerWidth,innerHeight)
 for(let j=particles.length-1;j>=0;j--){
  const p=particles[j];p.life-=dt
  if(p.life<0){particles.splice(j,1);continue}
  p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*283
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(t*3);ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle=p.c;ctx.beginPath()
  for(let k=0;k<10;k++){const r=k%2?p.r*.439:p.r;ctx.lineTo(Math.sin(k*pi/5)*r,Math.cos(k*pi/5)*r)}
  ctx.fill();ctx.restore()
 }
}
function panel(type){
 const p=$('panel'),close=!type||(!p.hidden&&p.dataset.type===type)
 p.hidden=close;p.dataset.type=type||''
 $('list').hidden=$('series').hidden=type!=='list';$('help').hidden=type!=='help'
 $('heading').textContent=type==='list'?'Выберите помощника':'Управление'
 if(!close){keys.clear();axis.set(0,0);p.scrollTop=0}
}
stages.forEach(([id,name],j)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<b>0'+(j+1)+'</b>'+name+svg('play');btn.onclick=()=>startStage(j,false)
 $('list').append(btn)
})
function viewReset(){
 state.yaw=state.pitch=0;state.zoom=1;state.inspect=false
 $('inspect').innerHTML=svg('eye')+'Осмотр'
}
function enter(mode){
 panel();viewReset();state.time=0;state.mode=mode
 if(unit)scene.remove(unit.obj)
 if(catchModel)scene.remove(catchModel.obj)
 unit=catchModel=null;state.stage=-1;particles.length=0
 $('controls').hidden=$('stick').hidden=mode!=='free'
 $('stageActions').hidden=$('status').hidden=mode!=='stage'
 $('back').hidden=!['luck','catch'].includes(mode)
 $('luck').hidden=mode!=='luck';$('result').hidden=$('chance').hidden=mode!=='catch'
 $('prompt').hidden=$('toast').hidden=true
 $('skip').textContent=mode==='luck'?'Пропустить':'Забрать'
 player.obj.position.set(-.908,.066,2.967);player.obj.rotation.y=pi-.327
 hero(mode==='stage'?'pull':'hold')
 $('stick').firstElementChild.style.transform='';axis.set(0,0)
 fx.hoist();fx.rope();fx.line();pearls(-1)
}
function home(){enter('free');state.mult=1;state.tier=0;state.auto=false}
function startStage(j,auto=false,carry=false){
 if(!carry){state.finalStage=8;state.mult=1;state.fish=[5,6,3,7,2,4,1,0,5][j];state.tier=Math.min(2,Math.floor(j/3))}
 enter('stage')
 state.auto=auto;state.stage=j
 const [id,name,scale]=stages[j]
 unit=assets[id];scene.add(unit.obj);unit.obj.scale.setScalar(scale);unit.play()
 $('index').textContent=String(j+1).padStart(2,'0')+' / 09';$('title').textContent=name
 $('next').innerHTML=svg('next')+(j===8||j===state.finalStage?'Улов':'Далее')
 Array.from($('list').children).forEach((b,k)=>b.classList.toggle('active',k===j))
 $('again').innerHTML=svg('repeat')+'Повтор'
}
function next(){
 if(state.stage===8||state.stage===state.finalStage)reveal()
 else startStage(state.stage+1,state.auto,state.auto)
}
function all(){
 state.finalStage=8;state.fish=5;state.tier=2;state.mult=10;startStage(0,true,true)
}
function luck(){
 enter('luck')
 state.mult=[1,2,3,5,10][Math.floor(Math.random()*5)]
 state.fish=Math.floor(Math.random()*8)
 state.tier=state.mult>=5?2:state.mult>=2?1:0
 state.finalStage=[0,2,4,6,8][[1,2,3,5,10].indexOf(state.mult)]
 $('total').textContent='TOTAL LUCK ×1'
}
function reveal(){
 enter('catch')
 const n=state.tier
 catchModel=assets[fish[state.fish]];scene.add(catchModel.obj);catchModel.play()
 catchModel.obj.scale.setScalar(1)
 const bounds=new T.Box3().setFromObject(catchModel.obj,true)
 catchModel.obj.scale.setScalar([4.76,6.74,9.55][n]/bounds.getSize(V()).x)
 const root=document.documentElement.style
 root.setProperty('--color',['#75eeff','#efa1ff','#fff264'][n]);root.setProperty('--low',['#039cfe','#9d2afa','#ff9500'][n])
 caption('chance','1 IN '+[40,100,350][n]);caption('rank',['BIG','LARGE','HUGE'][n])
 $('catchName').textContent=names[state.fish]+'  •  ×'+state.mult
}
$('home').onclick=home;$('cast').onclick=luck;$('all').onclick=$('series').onclick=all
$('skip').onclick=()=>state.mode==='luck'?startStage(0,true,true):home()
$('menu').onclick=()=>panel('list');$('hint').onclick=()=>panel('help')
$('next').onclick=next;$('again').onclick=()=>startStage(state.stage,state.auto,true)
$('inspect').onclick=()=>{
 if(state.inspect){viewReset();return}
 viewReset();state.inspect=true;state.auto=false
 $('inspect').innerHTML=svg('eye')+'Общий вид'
}
addEventListener('keydown',e=>{
 if(e.code==='Escape'){$('panel').hidden?home():panel();return}
 if(e.target.tagName==='BUTTON'&&e.code==='Enter')return
 if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 keys.add(e.code);if(e.repeat)return
 if(/^Digit[1-9]$/.test(e.code))startStage(+e.code.at(-1)-1)
 if(e.code==='Space')({free:luck,stage:next,luck:()=>startStage(0,true,true),catch:home})[state.mode]()
 if(e.code==='KeyE'&&state.mode==='free')interact()
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();points.clear();axis.set(0,0)})
const stick=$('stick')
function joystick(e){
 const b=stick.getBoundingClientRect()
 axis.set((e.clientX-b.left-b.width/2)/34,(e.clientY-b.top-b.height/2)/34).clampLength(0,1)
 stick.firstElementChild.style.transform='translate('+axis.x*30+'px,'+axis.y*30+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joystick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)}
stick.onlostpointercapture=()=>{axis.set(0,0);stick.firstElementChild.style.transform=''}
const distance=()=>{const [a,b]=points.values();return a.distanceTo(b)}
const zoom=d=>state.zoom=T.MathUtils.clamp(state.zoom*d,.46,2.6)
canvas.onpointerdown=e=>{panel();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))}
canvas.onlostpointercapture=e=>points.delete(e.pointerId)
canvas.onpointermove=e=>{
 const p=points.get(e.pointerId);if(!p)return
 if(points.size>1){const d=distance();p.set(e.clientX,e.clientY);zoom(d/Math.max(1,distance()));return}
 state.yaw-=(e.clientX-p.x)*.008;state.pitch=T.MathUtils.clamp(state.pitch+(e.clientY-p.y)*.006,-.88,1.16)
 p.set(e.clientX,e.clientY)
}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))};canvas.oncontextmenu=e=>e.preventDefault()
function near(){return Math.hypot(player.obj.position.x+6.6,player.obj.position.z+.623)<1.65}
function interact(){if(near())toast('Тренажёр глубины • Уровень 1 • Демо');else luck()}
$('prompt').style.pointerEvents='auto';$('prompt').onclick=interact
function walk(dt){
 const move=new T.Vector2(axis.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),axis.y+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))).clampLength(0,1)
 const pos=player.obj.position,yaw=state.yaw
 if(move.length()>.06){
  const vec=V(move.x,0,move.y).applyAxisAngle(V(0,1,0),yaw)
  player.obj.rotation.y=Math.atan2(vec.x,vec.z);pos.addScaledVector(vec,dt*4.64)
  for(let [x,z,r] of [[0,0,2.336],...lake.walls,[-6.6,-4.277,2.22]]){
   const d=Math.hypot(pos.x-x,pos.z-z)||.001
   if(d<r){pos.x=x+(pos.x-x)*r/d;pos.z=z+(pos.z-z)*r/d}
  }
  pos.x=T.MathUtils.clamp(pos.x,-17,17);pos.z=T.MathUtils.clamp(pos.z,-18,16)
  if(Math.abs(pos.x)<5.37&&pos.z<-9.36){
   if(Math.abs(pos.x-.12)>1.194)pos.z=-9.36
   else pos.z=Math.max(-14.399,pos.z)
  }
  pos.y=pos.z<-9.6?.24:Math.abs(pos.x+.81)<1.22&&Math.abs(pos.z-2.95)<.9?.067:.01
  hero('walk')
 }else hero('hold')
 $('prompt').hidden=!near();$('prompt').textContent='E  •  Глубина 1   ·   100 монет'
}
function shot(target,yaw,angle,dist,manual=true){
 if(manual){
  yaw+=state.yaw;angle+=state.pitch;dist*=state.zoom
 }
 angle=T.MathUtils.clamp(angle,-.68,1.4)
 aim.copy(target)
 desired.setFromSphericalCoords(dist,pi/2-angle,yaw).add(aim)
 desired.y=Math.max(.59,desired.y)
}
function stageScene(dt){
 const {stage:j,time:tm}=state
 const result=arrival({state,unit,solarGlow,fx,camera,shot},dt)
 deploy=result.deploy
 const end=result.end
 const duration=j===2?7.3:5.84
 $('progress').firstElementChild.style.transform='scaleX('+Math.min(1,tm/duration)+')'
 if(state.auto&&tm>duration&&$('panel').hidden){next();return null}
 return end
}
function update(dt){
 const m=state.mode,tm=state.time
 let end=null,splash=0
 deploy=0
 if(m==='free'){
  walk(dt)
  const pos=player.obj.position
  const offset=V(.714,1.651,-1.778).applyAxisAngle(V(0,1,0),state.yaw)
  shot(pos.clone().add(offset),0,.27,camera.aspect<1?9.06:7.836)
 }
 if(m==='stage')end=stageScene(dt)
 if(m==='luck'){
  shot(V(0,4.022,0),0,.184,Math.max(7.58,7.18/camera.aspect),false)
  const score=tm<.71?1:tm<1.49?Math.min(2,state.mult):state.mult
  $('total').textContent='TOTAL LUCK ×'+score
  if(tm>2.01&&tm-dt<=2.01)burst(37)
  if(tm>3.375)startStage(0,true,true)
 }
 if(m==='catch'){
  const n=state.tier,k=ease(.01,1.174,tm),obj=catchModel.obj
  obj.position.set(0,-3.4+(6.418+n*1.147)*k+Math.sin(tm*2.46)*.237,0)
  obj.rotation.set(.054,Math.sin(tm*.86)*.265,-.279+.074*Math.cos(tm*2.66))
  catchModel.mixer.update(dt)
  const mouth=hookPos(obj.getObjectByName('hook_socket'))
  fx.rope(mouth,V(mouth.x,25,mouth.z),0,.027)
  if(tm>.656&&tm-dt<=.656)burst()
  splash=1-ease(.596,1.872,tm)
  shot(V(0,2.909+n*1.137,0),-.132,.053,Math.max(10.435+n*2.889,(7.28+n*2.69)/camera.aspect))
 }
 player.mixer.update(dt);rod.mixer.update(dt)
 if(m==='stage'||(m==='free'&&player.obj.position.length()<4.06&&heroClip==='hold'))fx.line(hookPos(tip),V(0,0,0),m==='stage'?.065:.182)
 else fx.line()
 pearls(m==='luck'?tm:-1,state.mult)
 fx.update(t,dt,state.stage,unit?.obj,end,deploy,splash)
 const f=boot?1:1-Math.exp(-dt*(m==='free'?7:3.966))
 focus.lerp(aim,f);camera.position.lerp(desired,f)
 camera.lookAt(focus);boot=false
 warm=T.MathUtils.lerp(warm,state.stage===8?1:0,1-Math.exp(-dt*2))
 sun.color.setHex(0xfff4d9).lerp(new T.Color(0xffa819),warm);sun.intensity=2.04+warm*1.59
 ambient.color.setHex(0xfffaff).lerp(new T.Color(0xffdc84),warm)
 scene.fog.color.setHex(0x9fdcff).lerp(new T.Color(0xffd893),warm)
 scene.fog.density=.017/(1+Math.max(0,camera.position.distanceTo(aim)-13)*.041)
 lake.update(t,camera)
 drawStars(dt)
}
let last=0
function frame(ms){
 const dt=Math.min((ms-last)*.001,.085);last=ms
 if(document.hidden)return
 t+=dt;state.time+=dt;update(dt);render(warm,dt)
}
home();$('hud').hidden=false;$('loading').hidden=true
renderer.setAnimationLoop(frame)
