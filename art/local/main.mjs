import * as T from 'three'
import {daylight} from './lighting.mjs'
import {svg} from './icons.mjs'
import {previews} from './previews.mjs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {stages,fish,names,variants,machine,locations,localCatch} from './catalog.mjs'
import {atlas} from './scenery.mjs'
import {halo} from '../game/world.mjs'
import {bloom} from '../game/bloom.mjs'
import {effects,shells} from '../game/effects.mjs'
const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2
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
const selectLake=atlas(scene),fx=effects(scene),pearls=shells(scene),loader=new GLTFLoader()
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
 for(const id of ['heli','tandem'])halo(assets[id].obj,s*.732,-.824,3.345,0xffee91,1.682)
 halo(assets.dragon.obj,s*1.134,2.814,6.356,0x20cfff,1.252)
}
const player=assets.angler
const lightScene=daylight({scene,sun,ambient,player:player.obj,tank:assets.aquarium.obj})
const preview=previews(renderer,assets)
scene.add(player.obj)
const socket=player.obj.getObjectByName('rod_socket')
let rod,tip
function equip(){
 socket.clear()
 rod=assets[rods[profile.rod].id]
 socket.add(rod.obj)
 rod.play()
 tip=rod.obj.getObjectByName('tip')
}
const hookPos=o=>o.getWorldPosition(V())
const overlay=$('fx'),ctx=overlay.getContext('2d')
const state={mode:'free',stage:-1,time:0,yaw:0,pitch:0,zoom:1}
let t=0,heroClip='',support=null,unit=null,catchModel=null,deploy=0,focus=V(),desired=V(),aim=V(),warm=0,boot=true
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

import {arrival} from '../game/arrival.mjs'
import {underwater} from './water.mjs'
import {byDepth,stock,rods,fresh,income,collect,award,place,sell,capacity,tankCount,restoreProfile,start,descend,aimHook,nearby,strike,summon,tug,reel} from './rules.mjs'
import {starterTrainer,trainingEdge,trainingPass,trainHit,fishDepth} from './rules.mjs'
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',svg(e.dataset.icon)))
const water=underwater(assets,$('tags'))
const key='ice-brigade-local-v1'
let profile=fresh(), writable=true, audio, run, item, lastHit=-1, pointer=false, cursor=null
try{
 const raw=localStorage.getItem(key)
 if(raw)profile=restoreProfile(JSON.parse(raw))
}catch{writable=false}
let lake=selectLake(profile.location)
fx.weather(lake.theme.weather)
const offline=collect(profile)
const num=n=>n.toLocaleString('ru-RU')
const title=f=>names[stock[f.kind].id]
const kg=f=>num(f.weight)+' кг'
const value=f=>stock[f.kind].rate+' ★/с'
function sound(freq=640,len=.11,end=freq,vol=.04){
 if(!profile.sound||!audio||audio.state!=='running')return
 const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime
 osc.type='triangle';osc.frequency.value=freq
 osc.frequency.exponentialRampToValueAtTime(end,at+len)
 gain.gain.value=vol;gain.gain.exponentialRampToValueAtTime(.0001,at+len)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(at+len)
}
function wake(){
 if(window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
}
addEventListener('pointerdown',wake);addEventListener('keydown',wake)
function wallet(){
 const amount=num(profile.coins)
 $('balance').textContent=profile.coins<1e6?amount:profile.coins.toLocaleString('ru-RU',{notation:'compact',maximumFractionDigits:1})
 $('balance').title=amount+' ★'
 $('rate').textContent='+'+income(profile)+'/с'
 if($('savings'))$('savings').textContent=amount+' ★'
}
function save(){
 wallet()
 if(!writable)return
 try{localStorage.setItem(key,JSON.stringify(profile))}
 catch{writable=false;toast('Сохранение недоступно в этом браузере')}
}
function refresh(){
 $('sound').innerHTML=svg(profile.sound?'sound':'mute')
 $('sound').setAttribute('aria-label',profile.sound?'Выключить звук':'Включить звук')
 $('count').hidden=!profile.box.length;$('count').textContent=profile.box.length
 const placeName=locations[profile.location].name
 document.title='Ледовая бригада · '+placeName
 $('limit').textContent=placeName+' · '+rods[profile.rod].name+'  ·  до '+profile.limit+' м'
 const next=stock[byDepth.find(i=>!profile.records[i])]
 $('task').textContent=!profile.caught?'Поймай первую рыбу':!next?'Все виды пойманы!':
   next.depth>profile.limit?'Тренируйся до '+next.depth+' м':'Новая рыба на '+next.depth+' м'
 save()
}
$('sound').onclick=()=>{profile.sound=!profile.sound;refresh();sound()}
document.addEventListener('fullscreenchange',()=>{
 $('full').innerHTML=svg(document.fullscreenElement?'restore':'full')
 $('full').setAttribute('aria-label',document.fullscreenElement?'Выйти из полного экрана':'На весь экран')
})
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{toast('Полноэкранный режим недоступен')}}
const tanks=Array.from({length:tankCount},(_,i)=>{
 const tank=assets.aquarium.obj.clone()
 tank.scale.setScalar(.61)
 tank.position.set(.12+(i%3-1)*2.542,.86+(i<3?1.61:0),-12.606)
 scene.add(tank)
 return {slot:tank.getObjectByName('display_socket')}
})
function populate(){
 tanks.forEach((tank,i)=>{
   tank.slot.clear();tank.mixer=null
   const f=profile.tanks[i]
   if(!f)return
   const a=assets[fish[stock[f.kind].id]],model=a.obj.clone()
   model.position.set(0,0,0)
   model.rotation.set(0,0,0)
   model.scale.setScalar(1)
   const length=new T.Box3().setFromObject(model,true).getSize(V()).x
   model.scale.setScalar(1.74/length)
   tank.slot.add(model)
   tank.mixer=new T.AnimationMixer(model)
   tank.mixer.clipAction(a.clips.swim.getClip()).play()
 })
}
const shade=$('shade'),content=$('content'),stick=$('stick')
const paused=()=>!shade.hidden&&!shade.classList.contains('docked')
const background=[...$('ui').children].filter(el=>el!==shade&&el!==$('toast'))
function resetInput(){
 keys.clear();axis.set(0,0);points.clear();pointer=false;cursor=null;depthDir=0
 $('pull').classList.remove('held');stick.firstElementChild.style.transform=''
}
function dismiss(){
 if(shade.hidden)return
 shade.hidden=true
 background.forEach(el=>el.inert=false)
 content.replaceChildren()
}
function modal(heading,html,panel='dialog',icon=''){
 resetInput()
 background.forEach(el=>el.inert=true)
 shade.hidden=false;shade.classList.toggle('docked',panel==='tanks'||panel==='box')
 shade.dataset.panel=panel
 $('heading').innerHTML=(icon?svg(icon):'')+heading
 content.innerHTML=html
 shade.querySelector('section').scrollTop=content.scrollTop=0
 $('close').focus({preventScroll:true})
}
function close(){
 const panel=shade.dataset.panel
 if(state.mode==='base'){
   if(panel==='journal'){inventory(previousTab);return}
   if(panel==='dialog'){inventory('box');return}
   home()
 }else dismiss()
}
$('close').onclick=close
shade.addEventListener('click',e=>{if(e.target===shade)close()})
const btn=(label,action,style='')=>'<button class="'+style+'" data-action="'+action+'">'+label+'</button>'
const entry=(label,detail,actions,art='')=>'<div class="entry">'+art+'<div class="desc">'+label+'<span>'+detail+'</span></div>'+actions+'</div>'
const picture=f=>preview(fish[stock[f.kind].id])
const countRecords=()=>stock.filter((_,i)=>profile.records[i]).length
let previousTab='tanks'
function inventory(tab='tanks'){
 if(state.mode!=='base')enter('base')
 previousTab=tab
 const inBox=tab==='box'
 let html='<div class="row tabs">'+btn('Аквариумы '+profile.tanks.filter(Boolean).length+'/'+tankCount,'base',!inBox?'gold':'')+
   btn('Ящик '+profile.box.length+'/'+capacity,'box',inBox?'gold':'')+btn('Журнал','log')+'</div>'
 if(inBox){
   if(!profile.box.length)html+='<p class="empty">Ящик пуст. Здесь будет храниться твой улов.</p>'+btn('К лунке','home','green')
   for(const f of [...profile.box].reverse())html+=entry(title(f),kg(f)+' · +'+value(f),btn('Поселить','move '+f.id,'green')+btn('Продать '+num(f.price)+' ★','sell '+f.id,'gold'),picture(f))
 }else{
   html+='<div class="tankGrid">'+profile.tanks.map((f,i)=>
     '<div><b>№ '+(i+1)+'</b>'+(f?title(f)+'<span>'+kg(f)+' · +'+value(f)+'</span>'+btn('В ящик','take '+i):'<span>Свободно</span>')+'</div>'
   ).join('')+'</div>'
 }
 modal('Моя база <em>+'+income(profile)+' ★/с</em>',html,tab,'box')
}
function shop(){
 const list=rods.map((r,i)=>({...r,i})).sort((a,b)=>a.cost-b.cost)
 modal('Удочки <em id="savings">'+num(profile.coins)+' ★</em>',
  '<p>Каждая единица тяги заменяет одного помощника. Скорость ускоряет подъём улова.</p>'+
  list.map(({id,name,cost,power,speed,i})=>
   entry(name,'Тяга '+power+' · Скорость +'+speed+'%',i===profile.rod?'<em class="equipped">'+svg('check')+'В руках</em>':
    btn(profile.owns.includes(i)?'Взять':num(cost)+' ★','rod '+i,profile.owns.includes(i)?'green':'gold'),preview(id,'rod'))).join(''),'shop','rod')
}
function map(){
 const cards=Object.entries(locations).map(([id,{name,special}])=>{
   const here=id===profile.location
   const list=special.map(key=>{
     const species=fish.indexOf(key),depth=stock.find(s=>s.id===species).depth
     return `<span>${names[species]} <b>${depth} м</b></span>`
   }).join('')
   return `<button class="destination ${id}" data-action="travel ${id}" aria-current="${here}">
     <strong>${name}</strong><div>${list}</div><em>${here?'✓ Вы здесь':'Перейти →'}</em></button>`
 }).join('')
 modal('Карта рыбалки','<p>Переезды бесплатны. В каждой локации за указанные виды платят <em>вдвое больше</em>.</p><div class="atlas">'+cards+'</div>','atlas','map')
}
function travel(id){
 if(id===profile.location){close();return}
 profile.location=id;lake=selectLake(id);fx.weather(lake.theme.weather)
 boot=true;home();sound(330,.43,880)
 toast(locations[id].name)
}
function garage(){
 const rows=Object.entries(variants).map(([key,alternative])=>{
  const stage=Number(key),current=machine(profile.fleet,stage)[0]
  const choices=[stages[stage],alternative].map(([id,name],option)=>
    `<button class="vehicle" data-action="vehicle ${stage} ${option}" aria-pressed="${id===current}">${preview(id,'vehicle')}${name}${svg('check')}</button>`)
  return `<div class="pair"><b>${stage+1}</b>${choices.join('')}</div>`
 }).join('')
 modal('Гараж','<p>Выбери машину для каждого вызова. Обе модели тянут одинаково. Для первого вызова поймай ежа-шара на 10 м со «Щепкой».</p>'+rows,'garage','truck')
}
function journal(){
 const grid=byDepth.map(i=>{
  const s=stock[i]
  const caught=profile.records[i],locked=s.depth>profile.limit
  return '<div class="species '+(caught?'known':locked?'locked':'')+'"><b>'+s.depth+' м</b>'+
    preview(fish[s.id])+(caught?names[s.id]:'???')+'<span>'+(caught?'Рекорд '+num(caught)+' кг':locked?svg('lock')+' Ещё '+(s.depth-profile.limit)+' м':'Можно поймать')+'</span></div>'
 }).join('')
 modal('Журнал <em>'+countRecords()+' / '+stock.length+'</em>','<div class="collection">'+grid+'</div>'+
   btn(state.mode==='base'?'Назад':'К аквариумам',state.mode==='base'?'resume':'base'),'journal','book')
}
function move(f){
 const slot=profile.tanks.indexOf(null)
 if(slot!==-1){settle(f,slot);return}
 modal('Кого заменить?', '<p>Прежняя рыба вернётся в ящик.</p>'+profile.tanks.map((old,i)=>
   entry('№ '+(i+1)+' · '+title(old),kg(old)+' · +'+value(old),btn('Заменить','place '+f.id+' '+i),picture(old))).join(''))
}
function settle(f,slot){
 collect(profile)
 if(!place(profile,f.id,slot))return
 populate();refresh();sound(550,.35,1100);inventory()
}
function sale(f,confirmed){
 if(!confirmed&&stock[f.kind].helpers>=2){
   modal('Продать улов?',entry(title(f),kg(f)+' · +'+value(f)+' в аквариуме','',picture(f))+btn('Продать за '+num(f.price)+' ★','confirm '+f.id,'gold')+btn('Оставить','resume'))
   return
 }
 if(!sell(profile,f.id))return
 sound(800,.23,1570);refresh()
 if(state.mode==='base')inventory('box');else home()
 toast('Продано  ·  +'+num(f.price)+' ★')
}
content.onclick=e=>{
 const code=e.target.closest('button')?.dataset.action
 if(!code)return
 const [op,n,slot]=code.split(' '),i=Number(n),f=profile.box.find(x=>x.id===i)
 if(op==='resume')close()
 if(op==='home')home()
 if(op==='base')inventory()
 if(op==='box')inventory('box')
 if(op==='log')journal()
 if(op==='travel')travel(n)
 if(op==='take'&&profile.tanks[i]){
   if(profile.box.length>=capacity){toast('Освободи место в ящике');return}
   collect(profile);profile.box.push(profile.tanks[i]);profile.tanks[i]=null;populate();refresh();inventory()
 }
 if(op==='vehicle'){
   profile.fleet=profile.fleet.filter(index=>index!==i)
   if(slot==='1')profile.fleet.push(i)
   const pair=e.target.closest('.pair')
   for(const button of pair.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.action===code))
   sound();save()
 }
 if(op==='rod'){
   const scroll=shade.querySelector('section').scrollTop
   const cost=rods[i].cost
   if(!profile.owns.includes(i)){
     if(profile.coins<cost){toast('Не хватает '+num(cost-profile.coins)+' ★');return}
     profile.coins-=cost;profile.owns.push(i)
   }
   profile.rod=i;equip();sound();refresh();shop();shade.querySelector('section').scrollTop=scroll
 }
 if(!f)return
 if(op==='move')move(f)
 if(op==='place')settle(f,Number(slot))
 if(op==='sell'||op==='confirm')sale(f,op==='confirm')
}
function pause(){
 if(!shade.hidden){close();return}
 modal('Пауза',btn('Продолжить','resume','green')+btn('Вернуться к лунке','home')+
  '<h3>Как играть</h3><p>'+(mobile?'Ходи джойстиком, поворачивай камеру свайпом.':'WASD или стрелки для ходьбы, перетаскивание для поворота камеры. Пробел для действия, Esc для паузы.')+
  '</p><p>Регулируй глубину ползунком слева'+(mobile?'':' или колёсиком мыши')+'. Перемещай крючок '+(mobile?'пальцем':'мышью или WASD')+'. Выбери рыбу нажатием или подведи крючок и нажми «Подсечь». Время не ограничено.</p><p>После поклёвки удерживай «Тянуть». Если не хватает сил, вызови помощника и продолжай тянуть.</p><p>За тренировку открываются новые глубины. Шесть аквариумов на базе приносят монеты даже после выхода, до 24 часов.</p>')
}
$('pause').onclick=pause;$('base').onclick=()=>inventory(profile.box.length?'box':'tanks');$('shop').onclick=shop
$('map').onclick=map;$('log').onclick=journal;$('garage').onclick=garage


function enter(mode,{keepPosition=false}={}){
 if(state.mode==='base'){
   camera.near=.055;camera.clearViewOffset();boot=true
 }
 player.obj.visible=mode!=='base'
 resetInput();dismiss();$('ui').dataset.mode=mode
 state.mode=mode;state.stage=-1;state.time=state.yaw=state.pitch=0;state.zoom=1
 if(unit)scene.remove(unit.obj)
 if(support)scene.remove(support.obj)
 support=null;fx.backup();$('grade').hidden=true
 if(catchModel)scene.remove(catchModel.obj)
 unit=catchModel=null;particles.length=0
 for(const [id,m] of Object.entries({free:'free',lucky:'luck',training:'train',result:'catch',tags:'sink'}))$(id).hidden=mode!==m
 $('action').hidden=$('meter').hidden=!['sink','pull'].includes(mode)
 $('action').classList.toggle('fishing',mode==='sink')
 $('depthControl').hidden=mode!=='sink'
 $('ui').classList.toggle('busy',mode!=='free')
 $('prompt').hidden=$('toast').hidden=true
 $('tools').hidden=mode==='base'
 if(!keepPosition){
   player.obj.position.set(-.908,.066,2.967)
   player.obj.rotation.y=pi-.327
 }
 hero('hold');fx.hoist();fx.rope();fx.line();pearls(-1)
 if(mode==='train')player.obj.position.set(-6.6,.01,-.62)
 if(mode==='base')player.obj.position.set(.12,.24,-11)
}
function home(){enter('free');refresh()}
function cast(){
 if(profile.box.length>=capacity){inventory('box');toast('Ящик полон. Продай рыбу или посели её на базе.');return}
 sound(260,.28,780)
 const lucky=profile.caught>0&&(profile.caught+1)%3===0
 run=start(profile,lucky?[2,2,2,3,3,5,10][Math.floor(Math.random()*7)]:1)
 if(!lucky){sink();return}
 enter('luck')
 $('bonus').textContent='Цена улова ×'+run.mult
}
const rail=$('rail')
function sink(){
 enter('sink')
 $('bottomDepth').textContent=run.limit+' м'
 rail.setAttribute('aria-valuemax',run.limit)
 const marks=[]
 const stride=Math.max(1,Math.ceil(run.limit/360))
 for(let offset=0;offset<run.limit;offset+=60*stride){
   for(const s of stock)if(offset+s.depth<=run.limit)marks.push('<i style="top:'+(offset+s.depth)/run.limit*100+'%"></i>')
 }
 $('marks').innerHTML=marks.join('')
 gauge();drawStars(0)
}
let depthDir=0
for(const [id,dir] of [['shallower',-1],['deeper',1]]){
 const button=$(id)
 button.onpointerdown=e=>{
   if(e.button!==0||state.mode!=='sink')return
   button.setPointerCapture(e.pointerId)
   depthDir=dir
   setDepth(run.depth+dir*.5)
 }
 button.onlostpointercapture=()=>{if(depthDir===dir)depthDir=0}
}
function land(){
 const previous=profile.records[run.kind]
 item=award(profile,run)
 refresh();enter('catch')
 const spec=stock[item.kind]
 state.tier=spec.helpers>=3?2:spec.helpers?1:0
 catchModel=assets[fish[spec.id]];scene.add(catchModel.obj);catchModel.play()
 catchModel.obj.position.set(0,0,0);catchModel.obj.rotation.set(0,0,0)
 catchModel.obj.scale.setScalar(1)
 catchModel.obj.scale.setScalar([4.76,6.74,9.55][state.tier]/new T.Box3().setFromObject(catchModel.obj,true).getSize(V()).x)
 $('name').textContent=title(item)
 $('record').hidden=item.weight<=previous
 $('record').textContent=previous?'Новый рекорд!':'Новый вид!'
 $('weight').textContent=kg(item)+'  ·  +'+value(item)+(localCatch(profile.location,spec.id)?' · место ×2':'')+(run.mult>1?' · бонус ×'+run.mult:'')
 $('sell').textContent='Продать '+num(item.price)+' ★'
 sound(420,.66,1500)
}
$('sell').onclick=()=>sale(item,false);$('keep').onclick=home;$('tank').onclick=()=>move(item)
$('cast').onclick=cast;$('skip').onclick=sink
function updateTraining(){
 track.style.setProperty('--edge',trainingEdge(profile.trainingLevel)*100+'%')
 $('workout').textContent='Уровень '+num(profile.trainingLevel)
 $('trainDepth').textContent=num(profile.limit)+' м'
 $('trainProgress').textContent=profile.trainingHits+' / '+starterTrainer.hits
 $('trainReward').textContent='+'+starterTrainer.meters+' м за уровень'
 for(const [i,bar] of Array.from($('trainBars').children).entries()){
   bar.classList.toggle('done',i<profile.trainingHits)
 }
}
const track=$('track'),training=$('training'),trainHint=$('trainHint')
let feedbackUntil=0
function train(){
 enter('train');lastHit=-1;feedbackUntil=0
 $('trainBars').innerHTML='<i></i>'.repeat(starterTrainer.hits)
 updateTraining();drawTraining()
}
function feedback(kind,text){
 training.dataset.feedback=kind
 if(trainHint.textContent!==text)trainHint.textContent=text
}
function drawTraining(){
 const pass=trainingPass(state.time,profile.trainingLevel)
 track.firstElementChild.style.left=pass.position*100+'%'
 if(pass.beat===lastHit||state.time<feedbackUntil&&(!pass.ready||training.dataset.feedback==='good'))return
 if(pass.ready)feedback('ready',mobile?'Сейчас! Нажми на шкалу':'Сейчас! «Поднять» или пробел')
 else feedback('wait','Дождись зелёной зоны')
}
function hit(){
 if(state.mode!=='train'||!shade.hidden)return
 const pass=trainingPass(state.time,profile.trainingLevel)
 if(pass.beat===lastHit)return
 if(!pass.accepted){
   feedback('miss',pass.early?'Рано — дождись зелёной зоны':'Поздно — попробуй на обратном пути')
   feedbackUntil=state.time+.32
   sound(190,.14,90);return
 }
 lastHit=pass.beat;feedbackUntil=state.time+.4
 const leveled=trainHit(profile)
 updateTraining()
 if(leveled){
   feedback('good','Новый уровень! +'+starterTrainer.meters+' м глубины')
   refresh();burst(32);sound(660,.4,1450)
 }else{
   feedback('good','Точно! Жди следующего прохода')
   save();sound(420+120*profile.trainingHits,.21,990)
 }
}
$('train').onclick=train
for(const control of [track,$('hit')]){
 // Score the press, not the release. Preserve keyboard and assistive activation.
 control.onpointerdown=e=>{if(e.isPrimary&&e.button===0)hit()}
 control.onclick=e=>{if(e.detail===0)hit()}
}
$('leaveTrain').onclick=()=>{enter('free',{keepPosition:true});refresh()}
const grades=['Крупная!','Мощная!','Гигант!','Колосс!']
function call(){
 if(run.phase!=='call')return
 summon(run);state.time=0;state.stage=run.stage
 // Keep the last ground unit hauling while its partner arrives.
 if(support)scene.remove(support.obj)
 support=run.stage<=3?unit:null
 if(unit&&!support)scene.remove(unit.obj)
 fx.backup();fx.rope()
 if(run.stage!==3)fx.hoist()
 const [id]=machine(profile.fleet,run.stage),scale=stages[run.stage][2]
 $('grade').textContent=grades[run.stage]??''
 $('grade').dataset.stage=run.stage
 unit=assets[id];unit.obj.scale.setScalar(scale);scene.add(unit.obj);unit.play()
 sound(110,.62,440);resetInput();gauge()
}
const movingHook=()=>run.auto||run.selected>=0||run.aim&&Math.abs(run.aim.depth-run.depth)>.05
function hookAction(){
 if(movingHook()){
   aimHook(run,run.x,run.depth)
 }else if(nearby(run)>=0){
   strike(run)
   hooked()
 }else if(run.depth<run.limit){
   run.aim=null;run.auto=true
 }
 gauge()
}
function hooked(){
 enter('pull');boot=true;sound(890,.25,1320)
}
function setDepth(depth){
 aimHook(run,run.x,depth)
}
function slide(e){
 const rect=rail.getBoundingClientRect()
 const d=(e.clientY-rect.top)/rect.height*run.limit
 const mark=stock.map((_,i)=>fishDepth(i,d)).find(depth=>depth<=run.limit&&Math.abs(depth-d)<Math.min(.45,run.limit*6/rect.height))
 setDepth(mark??Math.round(d*10)/10)
}
rail.onpointerdown=e=>{rail.setPointerCapture(e.pointerId);slide(e)}
rail.onpointermove=e=>{if(rail.hasPointerCapture(e.pointerId))slide(e)}
let lastSignal=''
function gauge(){
 const down=run.phase==='sink',callable=run.phase==='call',arrival=run.phase==='arrive'
 let label,signal
 $('target').textContent=down?(run.auto?'Спуск':'Глубина'):run.stage<0?names[stock[run.kind].id]:machine(profile.fleet,run.stage)[1]
 $('depth').textContent=num(Math.round(run.depth*10)/10)+' м'
 const progress=down?run.depth/run.limit:1-run.depth/run.distance
 $('fill').style.transform='scaleX('+progress+')'
 $('action').classList.toggle('summon',callable)
 $('reading').textContent=down?'Предел  ·  '+run.limit+' м':'Подъём  ·  '+Math.floor(progress*100)+'%'
 if(down){
   $('thumb').style.top=progress*100+'%'
   rail.setAttribute('aria-valuenow',Math.round(run.depth*10)/10)
   const i=nearby(run)
   const moving=movingHook()
   label=moving?'Стоп':i>=0||run.depth>=run.limit?'Подсечь':'Опустить'
   signal=i>=0&&!moving?names[stock[i].id]+' рядом':mobile?'Коснись рыбы или веди крючок':'Выбери рыбу мышью или веди крючок на WASD'
   if(run.selected>=0)signal='Крючок движется к рыбе'
   $('reading').textContent=mobile?'Глубина — ползунок слева':'Глубина — W / S или колесо мыши'
 }else if(callable){
   signal='Помощник '+(run.stage+2)+' из '+run.need;label='Вызвать · '+machine(profile.fleet,run.stage+1)[1]
 }else if(arrival){
   signal='Подключаем трос…';label=''
 }else{
   const {stuck}=tug(run)
   label=run.stage===0?'Дать газ':'Тянуть'
   signal=stuck?(run.stall?'Не хватает тяги · удерживай':'Тяни, чтобы проверить тягу'):
     mobile?'Удерживай кнопку':'Удерживай ЛКМ или пробел'
 }
 if(signal!==lastSignal){
   if(callable)sound(590,.28,1180)
   lastSignal=signal
 }
 $('grade').hidden=!arrival||!grades[run.stage]
 $('signal').textContent=signal
 $('pull').disabled=down&&run.depth>=run.limit&&!movingHook()&&nearby(run)<0
 $('pull').hidden=!label;$('pull').textContent=label
}
function context(){
 const {x,z}=player.obj.position
 if(Math.hypot(x+6.6,z+.623)<1.7)return 'Тренировка'
 if(Math.hypot(x-2.685,z-1.788)<2.1||z<-8&&Math.abs(x)<2.2)return 'Моя база'
 return ''
}
function interact(){
 const action=context()
 if(action==='Моя база')inventory()
 else if(action)train()
 else cast()
}
$('prompt').onclick=interact
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){pause();return}
 if(!shade.hidden)return
 if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Space'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 if(e.code==='Space'&&e.target.matches('button:focus-visible')&&e.target!==$('pull')&&e.target!==$('hit')){
   e.target.click();return
 }
 keys.add(e.code)
 if(e.code==='KeyE'||e.code==='Space'){
  const m=state.mode
  if(m==='free')interact()
  else if(m==='sink')hookAction()
  else if(m==='train')hit()
  else if(m==='luck')sink()
  else if(m==='pull')call()
  else if(m==='catch'&&state.time>1)home()
 }
})
addEventListener('keyup',e=>keys.delete(e.code))
function suspend(){
 resetInput();collect(profile);save()
 if(shade.hidden&&['train','sink','pull','luck'].includes(state.mode))pause()
}
addEventListener('blur',suspend);addEventListener('pagehide',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{collect(profile);save()}})
function hold(e){
 if(e.button!==0||!shade.hidden)return
 if(state.mode==='sink'){hookAction();return}
 if(run.phase==='call'){call();return}
 if(run.phase!=='pull')return
 e.currentTarget.setPointerCapture(e.pointerId);pointer=true
}
$('pull').onpointerdown=hold
$('pull').onclick=e=>{
 if(e.detail)return
 if(state.mode==='sink')hookAction()
 else if(state.mode==='pull')call()
}
for(const el of [canvas,$('pull')])el.addEventListener('lostpointercapture',()=>pointer=false)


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
canvas.onpointerdown=e=>{
 if(state.mode==='sink'){
   if(e.button!==0||cursor)return
   const {x,depth,fish}=water.pick(e.clientX,e.clientY)
   cursor={id:e.pointerId,px:e.clientX,py:e.clientY,x,depth,fish,drag:false}
   canvas.setPointerCapture(e.pointerId)
   aimHook(run,run.x,run.depth)
   return
 }
 if(state.mode==='pull'){hold(e);return}
 if(state.mode!=='free')return
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))}
canvas.onlostpointercapture=e=>{points.delete(e.pointerId);if(cursor?.id===e.pointerId)cursor=null}
canvas.onpointerup=e=>{
 if(state.mode!=='sink'||cursor?.id!==e.pointerId)return
 const {x,depth,fish,drag}=cursor
 if(!drag)aimHook(run,x,fish>=0?fishDepth(fish,run.depth):depth,fish)
 cursor=null
}
canvas.onpointermove=e=>{
 if(state.mode==='sink'){
   if(cursor?.id!==e.pointerId)return
   const dx=e.clientX-cursor.px,dy=e.clientY-cursor.py
   if(!cursor.drag&&Math.hypot(dx,dy)<5)return
   cursor.drag=true
   const unit=water.width()/innerWidth
   aimHook(run,cursor.x+dx*unit,cursor.depth+dy*unit)
   return
 }
 const p=points.get(e.pointerId);if(!p)return
 if(points.size>1){const d=distance();p.set(e.clientX,e.clientY);zoom(d/Math.max(1,distance()));return}
 state.yaw-=(e.clientX-p.x)*.008;state.pitch=T.MathUtils.clamp(state.pitch+(e.clientY-p.y)*.006,-.88,1.16)
 p.set(e.clientX,e.clientY)
}
addEventListener('wheel',e=>{
 if(!shade.hidden)return
 if(state.mode==='sink'){
   e.preventDefault()
   const delta=e.deltaMode===0?e.deltaY/100:e.deltaY/3
   setDepth((run.aim?.depth??run.depth)+T.MathUtils.clamp(delta,-3,3))
 }else if(state.mode==='free'&&e.target===canvas){
   e.preventDefault();zoom(Math.exp(e.deltaY*.001))
 }
},{passive:false})
canvas.oncontextmenu=e=>e.preventDefault()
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
   else pos.z=Math.max(-11.45,pos.z)
  }
  pos.y=pos.z<-9.6?.24:Math.abs(pos.x+.81)<1.22&&Math.abs(pos.z-2.95)<.9?.067:.01
  hero('walk')
 }else hero('hold')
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

function logic(dt){
 const m=state.mode,held=pointer||keys.has('Space')
 $('pull').classList.toggle('held',held)
 if(m==='luck'&&state.time>2.65)sink()
 if(m==='train')drawTraining()
 if(m==='sink'){
   const steer=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
   const vertical=depthDir||(Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp')))
   descend(run,dt,steer,vertical)
   if(run.phase==='pull')hooked()
   gauge()
 }
 if(m==='pull'){
   reel(run,dt,held)
   if(run.phase==='won'){land();return}
   if(held&&run.phase==='pull'&&Math.floor(t*9)!==Math.floor((t-dt)*9))sound(run.stage<0?285:96,.074,145,.022)
   hero(held?'pull':'hold')
   gauge()
 }
}
function update(dt){
 const m=state.mode,tm=state.time
 let end=null,splash=0
 deploy=0
 if(m==='free'){
   walk(dt)
   const near=context()
   $('prompt').hidden=!near;$('prompt').textContent=(mobile?'':'E · ')+near
   const pos=player.obj.position
   const offset=V(camera.aspect<1?.64:1.47,1.46,-1.778).applyAxisAngle(V(0,1,0),state.yaw)
   shot(pos.clone().add(offset),camera.aspect<1&&profile.location==='forest'?-.24:0,profile.location==='bay'?.218:.126,camera.aspect<1?9.06:8.12)
 }
 if(m==='base'){
   // Frame both rows above the inventory.
   const dist=Math.max(8.1,8.8/camera.aspect)
   shot(V(.12,2.48,-12.606),0,.04,dist,false)
   camera.near=.055
   camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.24,innerWidth,innerHeight)
   boot=true
 }
 if(m==='train')shot(V(-6.6,1.13,-3.65),0,.2,Math.max(9.6,5.22/camera.aspect),false)
 if(m==='luck')shot(V(0,4.022,0),0,.184,Math.max(7.58,7.18/camera.aspect),false)
 if(m==='pull'){
   if(!unit){
     shot(V(-.29,.87,1.18),.84,.353,Math.max(6.98,5.37/camera.aspect),false)
     splash=heroClip==='pull'?.37:.09
   }else{
     const result=arrival({state,unit,solarGlow,fx,camera,shot,paired:!!support},dt)
     if(support){
       if(state.stage<3)support.mixer.update(dt)
       fx.backup(hookPos(support.obj.getObjectByName('tow_socket')),V(0,.09,0),.12,.049)
     }
     deploy=result.deploy;end=result.end
   }
 }
 for(const [index,tank] of tanks.entries()){
   if(!tank.mixer)continue
   const phase=t+index*2.4
   tank.slot.position.set(.42*Math.cos(phase),1.54+.094*Math.sin(3*t+index),0)
   tank.slot.rotation.y=.32*Math.cos(phase)
   tank.mixer.update(dt)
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
 player.mixer.update(dt);if(heroClip==='pull')rod.mixer.update(dt)
 if(m==='pull'||(m==='free'&&player.obj.position.length()<4.06&&heroClip==='hold'))fx.line(hookPos(tip),V(0,0,0),m==='pull'?.065:.182)
 else fx.line()
 pearls(m==='luck'?tm:-1,run?.mult)
 fx.update(t,dt,state.stage,unit?.obj,end,deploy,splash)
 const f=boot?1:1-Math.exp(-dt*(m==='free'?7:3.966))
 focus.lerp(aim,f);camera.position.lerp(desired,f)
 camera.lookAt(focus);boot=false
 warm=T.MathUtils.lerp(warm,state.stage===8?1:0,1-Math.exp(-dt*2))
 lightScene(warm,camera.position.distanceTo(aim),lake.theme)
 lake.update(t,camera,m==='base')
 drawStars(dt)
}

let last=0
function frame(ms){
 const dt=Math.min((ms-last)*.001,.09);last=ms
 if(document.hidden)return
 if(collect(profile))save()
 if(paused())return
 t+=dt;state.time+=dt
 logic(dt)
 if(state.mode==='sink'){water.draw(run,dt,renderer,profile.location);return}
 update(dt);render(warm,dt)
}
equip();populate();home()
$('ui').hidden=false;$('loading').hidden=true
if(!writable)toast('Прогресс не сохраняется. Проверь доступ к хранилищу браузера.')
else if(offline)toast('Доход за время отсутствия  ·  +'+num(offline)+' ★')
renderer.setAnimationLoop(frame)

