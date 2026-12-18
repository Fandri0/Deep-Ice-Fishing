import * as T from 'three'
import {daylight} from './lighting.mjs'
import {svg} from './icons.mjs'
import {previews,catchView} from './previews.mjs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {stages} from '../game/catalog.mjs'
import {fish,addSpecies} from './species.mjs'
import {bridge,mobile,ru,localize,tr,locale,num,perSec,meters,condition,names,rigNames,rodNames,zoneNames,rarity} from './i18n.mjs'
import {storage,lifecycle} from './platform.mjs'
import {audioPlayer} from './audio.mjs'
import {team} from './team.mjs'
import {outpost} from './outpost.mjs'
import {world,halo} from '../game/world.mjs'
import {bloom} from '../game/bloom.mjs'
import {effects,shells} from '../game/effects.mjs'
const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2
localize()
const audio=audioPlayer(tracks)
let writeError=false
const store=storage(bridge,()=>{writeError=true;if(!$('ui').hidden)toast(tr('Не удалось сохранить прогресс','Could not save progress'))})
const {profile,offline,writable}=await store.open()
let platformPaused=false,audioAllowed=true,backgrounded=document.hidden
let low=mobile,slowFrames=0
bridge?.setGameLoadingProgress(27)
const canvas=$('view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.055,200)
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.fog=new T.FogExp2(0x9fdcff,.017)
const sun=new T.DirectionalLight(0xfff4d9,2.04)
sun.position.set(-17,33,15);sun.castShadow=true
sun.shadow.mapSize.setScalar(mobile?1024:2048)
Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.1,far:89})
sun.shadow.normalBias=.019;sun.shadow.bias=-.00022;sun.shadow.camera.updateProjectionMatrix()
const ambient=new T.HemisphereLight(0xfffaff,0xb2d6ff,1.556)
scene.add(ambient,sun,sun.target)
const render=bloom(renderer,scene,camera,mobile)
const lake=world(scene,true,!ru),fx=effects(scene),pearls=shells(scene),loader=new GLTFLoader()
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
let loaded=0
const ids=Object.keys(resources)
await Promise.all(ids.map(async id=>{
 await load(id);delete resources[id]
 bridge?.setGameLoadingProgress(28+Math.floor(++loaded*65/ids.length))
}))
addSpecies(assets)
const station=outpost(scene,lake,assets,rods)
const solarGlow=halo(assets.solar.obj,0,0,5.459,0xffb216,24)
halo(assets.ufo.obj,0,-3,0,0x3fff8b,10)
for(const s of [-1,1]){
 halo(assets.jet.obj,s*3.485,-.758,-6.1,0x22bbff,4)
 halo(assets.heli.obj,s*.732,-.824,3.345,0xffee91,1.682)
 halo(assets.dragon.obj,s*1.134,2.814,6.356,0x20cfff,1.252)
}
const player=assets.angler
const lightScene=daylight({scene,sun,ambient,player:player.obj,tank:assets.aquarium.obj})
const preview=previews(renderer,assets)
const drawCatch=catchView(renderer,assets,$('catchBadge'))
scene.add(player.obj)
const socket=player.obj.getObjectByName('rod_socket')
let rod,tip
function equip(){
 socket.clear()
 rod=assets[rods[profile.rod][0]]
 socket.add(rod.obj)
 rod.play()
 tip=rod.obj.getObjectByName('tip')
}
const hookPos=o=>o.getWorldPosition(V())
const overlay=$('fx'),ctx=overlay.getContext('2d')
const state={mode:'free',stage:-1,time:0,yaw:0,pitch:0,zoom:1}
let t=0,heroClip='',unit=null,catchModel=null,deploy=0,focus=V(),desired=V(),aim=V(),warm=0,boot=true
const keys=new Set(),axis=new T.Vector2(),points=new Map(),particles=[]
const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
function hero(c){
 if(heroClip!==c){heroClip=c;player.play(c)}
}
function resize(){
 const w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,low?1.04:1.65,Math.sqrt(2400000/(w*h))))
 renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.fov=w<h?61:53;camera.updateProjectionMatrix()
 overlay.width=w;overlay.height=h
}
addEventListener('resize',resize);resize()
let toastTimer
function toast(s){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=s;toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function burst(n=86){
 for(let j=0;j<(low?n*.45:n);j++){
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
import {stock,byDepth,rods,income,collect,award,place,sell,capacity,tankCount,start,descend,aimHook,nearby,strike,summon,tug,reel,
  gear,crew,steer,cue,expedite,blocked,zoneAt,buy,training,trainHit,tankCosts,hangarCosts} from './rules.mjs'
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',svg(e.dataset.icon)))
const water=underwater(assets,$('tags'))
let group=null,visiting=false,run,item,lastHit=-1,pointer=false,cursor=null,destination=null,pressAt=null,afterTrip=false
const title=f=>names[stock[f.kind].id]
const kg=f=>num(f.weight)+tr(' кг',' kg')
const value=f=>stock[f.kind].rate+perSec
const sound=(...args)=>audio.play(...args)
function syncAudio(){
 audio.set(profile.sound&&audioAllowed&&!backgrounded&&!platformPaused&&(!paused()||shade.dataset.panel==='lost'),profile.music&&!paused())
}
function wake(){syncAudio();audio.wake()}
addEventListener('pointerdown',wake)
addEventListener('keydown',wake)
document.addEventListener('click',e=>{if(e.target.closest('button'))sound('button',1,.18)})
document.addEventListener('contextmenu',e=>e.preventDefault())
if(mobile&&document.fullscreenEnabled)addEventListener('pointerdown',()=>{
 if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})
},{once:true})
function wallet(){
 const amount=num(profile.coins)
 $('balance').textContent=profile.coins<1e6?amount:profile.coins.toLocaleString(locale,{notation:'compact',maximumFractionDigits:1})
 $('balance').title=amount+' ★'
 $('rate').textContent='+'+income(profile)+tr('/с','/s')
 if($('savings'))$('savings').textContent=amount+' ★'
}
function save(){
 wallet()
 store.save(profile)
}
function goal(){
 if(!profile.caught)return tr('Поймай окуня на 7 м','Catch a perch at 7 m')
 if(!income(profile))return profile.box.length?tr('Посели рыбу в аквариуме','Move a fish to your aquarium'):tr('Посели следующий улов на базе','Keep your next fish in a tank')
 if(profile.caught<2)return tr('Продай следующий улов','Sell your next catch')
 if(profile.limit<30)return tr('Тренируйся до 30 м','Train to reach 30 m')
 if(!profile.records[3])return tr('Карп на 27 м · позови трактор','Carp at 27 m · call the tractor')
 if(!profile.owns.includes(1)&&profile.coins>=120)return tr('Купи «Прилив» в мастерской','Get the Tide rod in the shop')
 if(profile.limit<40)return tr('Открой глубину 40 м','Train to reach 40 m')
 if(!profile.tractor40)return tr('Поймай лопатоноса на 40 м с «Щепкой»','Catch Shovelnose at 40 m with Splinter')
 const next=byDepth.find(s=>!profile.records[s.kind])
 if(!next)return tr('Все виды пойманы!','All species caught!')
 if(next.depth>profile.limit)return tr('Тренируйся до ','Train to ')+meters(next.depth)
 const block=blocked(profile,next.kind)
 return block>=0?condition(profile,block):tr('Новый вид на ','New species at ')+meters(next.depth)
}
function refresh(){
 $('sound').innerHTML=svg(profile.sound?'sound':'mute')
 $('sound').setAttribute('aria-label',profile.sound?tr('Выключить звук','Mute'):tr('Включить звук','Unmute'))
 $('count').hidden=!profile.box.length;$('count').textContent=profile.box.length
 $('limit').textContent=rodNames[profile.rod]+'  ·  '+meters(Math.min(200,profile.limit))
 $('task').textContent=goal()
 syncAudio()
 save()
}
$('sound').onclick=()=>{profile.sound=!profile.sound;refresh();wake()}
document.addEventListener('fullscreenchange',()=>{
 $('full').innerHTML=svg(document.fullscreenElement?'restore':'full')
 $('full').setAttribute('aria-label',document.fullscreenElement?tr('Выйти из полного экрана','Exit full screen'):tr('На весь экран','Full screen'))
})
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{toast(tr('Полноэкранный режим недоступен','Full screen is unavailable'))}}
const tanks=Array.from({length:tankCount},(_,i)=>{
 const tank=assets.aquarium.obj.clone()
 tank.scale.setScalar(.61)
 tank.position.set(.12+(i%3-1)*2.542,.86+(i<3?1.61:0),-12.606)
 scene.add(tank)
 return {tank,slot:tank.getObjectByName('display_socket')}
})
function populate(list=profile.tanks){
 tanks.forEach((tank,i)=>{
   tank.tank.visible=i<list.length
   tank.slot.clear();tank.mixer=null
   const f=list[i]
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
 destination=null;pressAt=null;keys.clear();axis.set(0,0);points.clear();pointer=false;cursor=null;depthDir=0
 $('pull').classList.remove('held');stick.firstElementChild.style.transform=''
}
function dismiss(){
 if(shade.hidden)return
 shade.hidden=true
 background.forEach(el=>el.inert=false)
 content.replaceChildren();syncAudio()
}
function modal(heading,html,panel='dialog',icon=''){
 resetInput()
 background.forEach(el=>el.inert=true)
 shade.hidden=false;shade.classList.toggle('docked',panel==='tanks'||panel==='box')
 shade.dataset.panel=panel
 $('heading').innerHTML=(icon?svg(icon):'')+heading
 content.innerHTML=html
 shade.querySelector('section').scrollTop=content.scrollTop=0
 $('close').focus({preventScroll:true});syncAudio()
}
function close(){
 const panel=shade.dataset.panel
 if(panel==='lost'){home();return}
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
 const size=profile.tanks.length
 let html='<div class="row tabs">'+btn(tr('Аквариумы ','Tanks ')+profile.tanks.filter(Boolean).length+'/'+size,'base',!inBox?'gold':'')+
   btn(tr('Ящик ','Box ')+profile.box.length+'/'+capacity,'box',inBox?'gold':'')+btn(tr('Журнал','Journal'),'log')+'</div>'
 if(inBox){
   if(!profile.box.length)html+='<p class="empty">'+tr('Ящик пуст. Здесь будет храниться твой улов.','Your next catch goes here.')+'</p>'+btn(tr('К лунке','Go fishing'),'home','green')
   for(const f of [...profile.box].reverse())html+=entry(title(f),kg(f)+' · +'+value(f),btn(tr('Поселить','Keep'),'move '+f.id,'green')+btn(tr('Продать ','Sell ')+num(f.price)+' ★','sell '+f.id,'gold'),picture(f))
 }else{
   html+='<div class="tankGrid">'+profile.tanks.map((f,i)=>
     '<div><b>№ '+(i+1)+'</b>'+(f?title(f)+'<span>'+kg(f)+' · +'+value(f)+'</span>'+btn(tr('В ящик','Store'),'take '+i):'<span>'+tr('Свободно','Empty')+'</span>')+'</div>'
   ).join('')+(size<tankCount?'<div><b>+ '+tr('Аквариум','Tank')+'</b>'+btn(num(tankCosts[size])+' ★','tank '+size,'gold')+'</div>':'')+'</div>'
 }
 modal(tr('Моя база','My base')+' <em>+'+income(profile)+perSec+'</em>',html,tab,'box')
}
function shop(){
 const stats=i=>tr('Тяга ','Pull ')+gear[i].power+' · '+meters(gear[i].speed)+tr('/с','/s')+' · '+tr('Леска ','Line ')+Math.round(gear[i].strength*100)+'%'
 const next=profile.hangar+1
 const hangar=entry(tr('Ангар ','Hangar ')+profile.hangar+'/3',
   next>3?tr('Вся техника доступна','Fully upgraded'):crew.filter(r=>r.bay===next).map(r=>rigNames[stages.findIndex(([id])=>id===r.id)]).join(' · '),
   next>3?svg('check'):btn(num(hangarCosts[next])+' ★','hangar '+next,'gold'))
 modal(tr('Мастерская','Workshop')+' <em id="savings">'+num(profile.coins)+' ★</em>',hangar+
   '<p>'+rodNames[profile.rod]+' · '+stats(profile.rod)+'</p>'+
   rods.map(([id,,cost],i)=>entry(rodNames[i],stats(i),i===profile.rod?'<em class="equipped">'+svg('check')+tr('В руках','Equipped')+'</em>':
    btn(profile.owns.includes(i)?tr('Взять','Equip'):num(cost)+' ★','rod '+i,profile.owns.includes(i)?'green':'gold'),preview(id,true))).join('')+
   '<p>'+tr('Чем выше тяга, тем меньше нужно помощников. С 40 м подними рыбу с трактором, чтобы открыть вертолёт.','Stronger rods need fewer helpers. Bring up a fish from 40 m with a tractor to unlock the helicopter.')+'</p>','shop','rod')
}
function journal(){
 const grid=byDepth.map(({kind:i,...s})=>{
  const caught=profile.records[i],locked=s.depth>profile.limit,block=blocked(profile,i)
  return '<div class="species '+(caught?'known':locked?'locked':'')+'"><b>'+meters(s.depth)+'</b>'+
    preview(fish[s.id])+(caught?names[s.id]:'???')+'<span>'+zoneNames[zoneAt(s.depth)]+'</span><span>'+(caught?rarity[s.rarity]+' · '+kg({weight:caught}):
     locked?svg('lock')+' +'+meters(s.depth-profile.limit):block>=0?condition(profile,block):tr('Можно поймать','In reach'))+'</span></div>'
 }).join('')
 modal(tr('Журнал','Journal')+' <em>'+countRecords()+' / '+stock.length+'</em>','<div class="collection">'+grid+'</div>'+
   btn(state.mode==='base'?tr('Назад','Back'):tr('К аквариумам','Aquariums'),state.mode==='base'?'resume':'base'),'journal','book')
}
function move(f){
 const slot=profile.tanks.indexOf(null)
 if(slot!==-1){settle(f,slot);return}
 modal(tr('Кого заменить?','Which fish should move?'), '<p>'+tr('Прежняя рыба вернётся в ящик.','The previous fish goes back to your box.')+'</p>'+profile.tanks.map((old,i)=>
   entry('№ '+(i+1)+' · '+title(old),kg(old)+' · +'+value(old),btn(tr('Заменить','Swap'),'place '+f.id+' '+i),picture(old))).join(''))
}
function settle(f,slot){
 collect(profile)
 if(!place(profile,f.id,slot))return
 populate();refresh();sound('land');inventory()
}
function sale(f,confirmed){
 if(!confirmed&&stock[f.kind].rarity>=2){
   modal(tr('Продать улов?','Sell this catch?'),entry(title(f),kg(f)+' · '+tr('Потеря дохода ','Income lost ')+value(f),'',picture(f))+
    btn(tr('Продать за ','Sell for ')+num(f.price)+' ★','confirm '+f.id,'gold')+btn(tr('Оставить','Keep'),'resume'))
   return
 }
 if(!sell(profile,f.id))return
 sound('land',1.25);refresh()
 if(state.mode==='base')inventory('box');else home()
 toast(tr('Продано','Sold')+'  ·  +'+num(f.price)+' ★')
}
content.onclick=e=>{
 const code=e.target.closest('button')?.dataset.action
 if(!code)return
 const [op,n,slot]=code.split(' '),i=Number(n),f=profile.box.find(x=>x.id===i)
 if(['visit','expedition','join'].includes(op)){group?.action(op,i);return}
 if(op==='resume')close()
 if(op==='home')home()
 if(op==='retry')cast()
 if(op==='base')inventory()
 if(op==='box')inventory('box')
 if(op==='log')journal()
 if(op==='music'||op==='shake'){profile[op]=!profile[op];refresh();pauseMenu()}
 if(op==='take'&&profile.tanks[i]){
   if(profile.box.length>=capacity){toast(tr('Освободи место в ящике','Free up space in the box'));return}
   collect(profile);profile.box.push(profile.tanks[i]);profile.tanks[i]=null;populate();refresh();inventory()
 }
 if(['rod','hangar','tank'].includes(op)){
   collect(profile)
   const cost=op==='rod'?rods[i][2]:op==='tank'?tankCosts[i]:hangarCosts[i]
   if(!buy(profile,op,i)){toast(tr('Не хватает ','You need ')+num(cost-profile.coins)+tr(' ★',' more ★'));return}
   if(op==='rod')equip()
   if(op==='tank')populate()
   sound('call');refresh()
   if(op==='tank')inventory();else shop()
 }
 if(!f)return
 if(op==='move')move(f)
 if(op==='place')settle(f,Number(slot))
 if(op==='sell'||op==='confirm')sale(f,op==='confirm')
}
function pauseMenu(){
 const on=v=>v?tr('вкл','on'):tr('выкл','off')
 modal(tr('Пауза','Paused'),btn(tr('Продолжить','Resume'),'resume','green')+btn(tr('Вернуться к лунке','Return to the hole'),'home')+
  '<div class="row">'+btn(tr('Музыка · ','Music · ')+on(profile.music),'music')+btn(tr('Тряска · ','Shake · ')+on(profile.shake),'shake')+'</div>'+
  '<h3>'+tr('Как играть','How to play')+'</h3><p>'+(mobile?tr('Иди касанием или джойстиком. Вращай камеру свайпом.','Tap to walk or use the stick. Swipe to rotate.'):
   tr('WASD — ходьба. Тащи мышью для поворота. E — действие, P — пауза.','Walk with WASD, drag to turn. E to interact, P to pause.'))+
  '</p><p>'+tr('Коснись рыбы или веди крючок. Удерживай тормоз для медленного спуска. На глубине подсекай при вспышке.','Select a fish or guide the hook. Hold the brake to slow down. Strike at the flash in deep water.')+
  '</p><p>'+tr('Отпускай при рывке. Когда метры не убывают, тяни безопасно две секунды и вызывай помощь.','Release during surges. If the fish stops moving, pull safely for two seconds to call for help.')+
  '</p><p>'+tr('Тренируйся для спуска до 200 м. Аквариумы приносят доход до 24 часов после выхода.','Train to reach 200 m. Tanks earn for up to 24 hours while you are away.')+'</p>','pause')
}
function pause(){
 if(!shade.hidden){close();return}
 pauseMenu()
}
$('pause').onclick=pause;$('base').onclick=()=>inventory(profile.box.length?'box':'tanks');$('shop').onclick=shop
$('log').onclick=journal


function enter(mode,{keepPosition=false}={}){
 if(state.mode==='base'){
   camera.near=.055;camera.clearViewOffset();boot=true
 }
 player.obj.visible=mode!=='base'
 resetInput();dismiss();$('ui').dataset.mode=mode
 state.mode=mode;state.stage=-1;state.time=state.yaw=state.pitch=0;state.zoom=1
 if(unit)scene.remove(unit.obj)
 if(catchModel)scene.remove(catchModel.obj)
 unit=catchModel=null;particles.length=0
 for(const [id,m] of Object.entries({free:'free',lucky:'luck',training:'train',result:'catch',tags:'sink'}))$(id).hidden=mode!==m
 $('action').hidden=$('meter').hidden=!['sink','pull'].includes(mode)
 $('action').classList.toggle('fishing',mode==='sink')
 $('depthControl').hidden=mode!=='sink'
 $('catchBadge').hidden=$('loadLine').hidden=mode!=='pull'
 $('aimPad').hidden=true
 $('meter').classList.remove('hot')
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
function home(){
 group?.quit()
 if(visiting){visiting=false;populate()}
 if(run&&!['won','paid'].includes(run.phase))run.phase='cancel'
 enter('free');refresh()
 if(afterTrip){afterTrip=false;platform.ad()}
}
function cast(){
 if(profile.box.length>=capacity){inventory('box');toast(tr('Ящик полон. Продай рыбу или посели её на базе.','Box full. Sell or keep a fish first.'));return}
 sound('cast')
 const lucky=profile.caught>0&&(profile.caught+1)%3===0
 run=start(profile,lucky?[2,2,2,3,3,5,10][Math.floor(Math.random()*7)]:1)
 if(!lucky){sink();return}
 enter('luck')
 $('bonus').textContent=tr('Цена улова ×','Sale price ×')+run.mult
}
const rail=$('rail')
function sink(){
 lastZone=0;enter('sink')
 $('bottomDepth').textContent=meters(run.limit)
 rail.setAttribute('aria-valuemax',run.limit)
 $('marks').innerHTML=byDepth.filter(s=>s.depth<=run.limit).map(s=>
   '<i style="top:'+s.depth/run.limit*100+'%"></i>').join('')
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
function land(reward){
 const previous=profile.records[run.kind]
 afterTrip=profile.tractor40
 if(reward){
   item={...reward,id:++profile.caught}
   profile.box.push(item)
   profile.records[item.kind]=Math.max(previous||0,item.weight)
   run.phase='paid'
 }else item=award(profile,run)
 if(!item){home();return}
 refresh();enter('catch')
 const spec=stock[item.kind]
 state.tier=spec.rarity===4?3:spec.rarity>=2?2:spec.rarity?1:0
 catchModel=assets[fish[spec.id]];scene.add(catchModel.obj);catchModel.play()
 catchModel.obj.position.set(0,0,0);catchModel.obj.rotation.set(0,0,0)
 catchModel.obj.scale.setScalar(1)
 catchModel.obj.scale.setScalar([4.76,6.74,9.55,14.4][state.tier]*(.9+.1*item.weight/spec.kg)/new T.Box3().setFromObject(catchModel.obj,true).getSize(V()).x)
 $('name').textContent=title(item)
 $('record').hidden=item.weight<=previous
 $('record').textContent=previous?tr('Новый рекорд!','New record!'):tr('Новый вид!','New species!')
 $('weight').textContent=rarity[spec.rarity]+' · '+kg(item)+'  ·  +'+value(item)+(run.mult>1?'  ·  ×'+run.mult:'')
 $('sell').textContent=tr('Продать ','Sell ')+num(item.price)+' ★'
 sound('land')
}
$('sell').onclick=()=>sale(item,false);$('keep').onclick=home;$('tank').onclick=()=>move(item)
$('cast').onclick=cast;$('skip').onclick=sink
function updateTraining(){
 const {hits,sets,next}=training(profile)
 $('workout').textContent=tr('Уровень ','Level ')+num(profile.trainingLevel)
 $('trainDepth').textContent=meters(profile.limit)
 $('trainProgress').textContent=profile.trainingHits+' / '+hits
 $('trainReward').textContent=next?tr('Подход ','Set ')+(profile.sets+1)+'/'+sets+' → '+meters(next):tr('Открыты все глубины','All depths unlocked')
 $('hit').disabled=!next
 for(const [i,bar] of Array.from($('trainBars').children).entries()){
   bar.classList.toggle('done',i<profile.trainingHits)
 }
}
function train(){
 enter('train');lastHit=-1
 $('trainBars').innerHTML='<i></i>'.repeat(training(profile).hits)
 updateTraining()
}
const marker=()=>.5-.46*Math.cos(state.time*2.82)
function hit(){
 if(!training(profile).next)return
 const beat=Math.floor(state.time*2.82/pi)
 const delta=Math.abs(marker()-.5)
 if(delta>.18){sound('snap',1.6);toast(tr('Попади в зелёную зону','Aim for the green zone'));return}
 if(beat===lastHit)return
 lastHit=beat;$('toast').hidden=true
 const leveled=trainHit(profile,delta<.06)
 updateTraining()
 if(leveled){
   refresh();burst(32);sound('land')
   toast(profile.limit===30?tr('Трактор готов! Поймай карпа на 27 м','Tractor ready! Catch a carp at 27 m'):tr('Открыто ','Unlocked ')+meters(profile.limit))
 }else{
   if(delta<.06)toast(tr('Точно! +2 ★','Perfect! +2 ★'))
   save();sound('hook',.85+profile.trainingHits*.15)
 }
}
$('train').onclick=train;$('hit').onclick=hit
$('leaveTrain').onclick=()=>{enter('free',{keepPosition:true});refresh()}
function connectRig(){
 state.time=0;state.stage=run.stage
 if(unit)scene.remove(unit.obj)
 fx.hoist();fx.rope()
 const {id}=crew[run.stage]
 const [,,scale]=stages.find(row=>row[0]===id)
 unit=assets[id];unit.obj.scale.setScalar(scale);scene.add(unit.obj);unit.play()
 sound(run.stage<4?'engine':'deep',.8+run.stage*.085)
 resetInput();gauge()
}
function call(){
 if(group?.active){
   if(['anchor','call'].includes(run.phase))group.call()
   return
 }
 if(run.phase==='locked'){home();return}
 if(expedite(run)){state.time=run.time;return}
 if(summon(run))connectRig()
 else if(run.phase==='anchor'){sound('call');resetInput();gauge()}
}
const movingHook=()=>run.auto||run.selected>=0||run.aim&&Math.abs(run.aim.depth-run.depth)>.05
function hookAction(){
 if(run.phase==='bite'){strike(run);hooked();return}
 if(movingHook()){
   aimHook(run,run.x,run.depth)
 }else if(nearby(run)>=0){
   strike(run)
   if(run.phase==='pull')hooked()
 }else if(run.depth<run.limit){
   run.aim=null;run.auto=true
 }
 gauge()
}
function hooked(){
 enter('pull');boot=true;sound('hook');gauge()
}
function setDepth(depth){
 aimHook(run,run.x,depth)
}
function slide(e){
 const rect=rail.getBoundingClientRect()
 const d=(e.clientY-rect.top)/rect.height*run.limit
 const mark=stock.map(s=>s.depth).find(depth=>depth<=run.limit&&Math.abs(depth-d)<Math.min(.45,run.limit*6/rect.height))
 setDepth(mark??Math.round(d*10)/10)
}
rail.onpointerdown=e=>{rail.setPointerCapture(e.pointerId);slide(e)}
rail.onpointermove=e=>{if(rail.hasPointerCapture(e.pointerId))slide(e)}
const signals={
 rod:tr('Тяни спокойно','Reel steadily'),
 grip:tr('Есть сцепление · дай газ','Good grip · accelerate'),
 gears:tr('Передача включена · тяни','In gear · pull'),
 winch:tr('Крюк натянут · поднимай','Cable tight · lift'),
 balance:tr('Гаси раскачку · тяни в зоне','Balance the load · pull on target'),
 pass:tr('Самолёт над лункой · нажми!','Jet overhead · tap now!'),
 wing:tr('Взмах · тяни!','Wingbeat · pull!'),
 beam:tr('Веди луч за тенью и тяни','Track the shadow and pull'),
 orbit:tr('Станция над бухтой · тяни!','Overhead · pull!'),
 pulse:tr('Заряд готов · нажми!','Charged · tap now!')
}
const breaks={
 grip:tr('Пробуксовка · отпусти','Slipping · release'),
 gears:tr('Смена передачи · отпусти','Shifting · release'),
 winch:tr('Стрела опускается · отпусти','Boom lowering · release'),
 pass:tr('Отпусти и жди пролёта','Release and wait for the jet'),
 wing:tr('Отпусти до взмаха','Release until the next wingbeat'),
 orbit:tr('Отпусти до пролёта','Release until the next orbit')
}
let lastSignal='',badge='',lastZone=-1
function gauge(){
 const phase=run.phase,down=phase==='sink'||phase==='bite',callable=phase==='call',arrival=phase==='arrive'
 const c=cue(run),a=$('action'),next=run.stage+1
 const zone=zoneAt(run.depth)
 let label='',signal='',danger=false,warn=false
 $('target').textContent=down?zoneNames[zone]:run.stage<0?names[stock[run.kind].id]:rigNames[run.stage]
 $('depth').textContent=meters(Math.round(run.depth*10)/10)
 const progress=down?run.depth/run.limit:1-run.depth/run.distance
 $('fill').style.transform='scaleX('+progress+')'
 a.classList.toggle('summon',callable||phase==='anchor'||phase==='bite')
 $('reading').textContent=tr('Подъём ','Lift ')+Math.floor(progress*100)+'%'+(run.bonus?tr(' · подсечка +22%',' · strike +22%'):'')
 if(down){
   if(zone!==lastZone){if(zone>0)sound('deep',1.25-zone*.18);lastZone=zone}
   $('thumb').style.top=progress*100+'%'
   rail.setAttribute('aria-valuenow',Math.round(run.depth*10)/10)
   const i=nearby(run)
   label=run.auto?tr('Тормоз','Brake'):movingHook()?tr('Стоп','Stop'):i>=0?tr('Подсечь','Strike'):tr('Опустить','Lower')
   signal=mobile?tr('Коснись рыбы или веди крючок','Tap a fish or drag the hook'):tr('Выбери рыбу мышью или веди крючок на A / D','Click a fish or steer with A / D')
   if(run.selected>=0)signal=tr('Крючок движется к рыбе','Moving to the fish')
   if(run.bump)signal=tr('Льдина! Обведи её сбоку','Ice ahead! Steer around it')
   if(run.linger)signal=tr('Возврат через ','Returning in ')+Math.ceil(4-run.linger)+tr(' с',' s')
   $('reading').textContent=mobile?tr('Глубина · ползунок слева','Depth · slider on the left'):tr('Глубина · W / S или колесо мыши','Depth · W / S or scroll')
   if(phase==='bite'){
     const flash=run.time>=.42&&run.time<=1.14
     warn=flash
     signal=flash?tr('Вспышка! Подсекай!','Flash! Strike now!'):tr('Жди вспышку','Wait for the flash')
     label=tr('Подсечь','Strike')
   }
 }else{
   const pct=Math.round(run.tension*100)
   $('loadValue').textContent=tr('Натяжение ','Tension ')+pct+'%'
   $('stress').style.transform='scaleX('+Math.min(1,run.tension)+')'
   $('meter').classList.toggle('hot',pct>=78)
   const key=callable?crew[next].id:fish[stock[run.kind].id]
   if(badge!==key){badge=key;$('catchBadge').innerHTML=callable?preview(key):''}
   $('catchBadge').classList.toggle('next',callable)
   $('catchBadge').classList.toggle('bend',phase==='pull'&&(c.warning||c.surge))
   $('aimPad').hidden=!c.tracking||!['pull','anchor'].includes(phase)
   $('sight').style.left=(50+run.cursor*50)+'%'
   $('aimBand').style.left=(50+c.target*50)+'%'
   $('aimBand').style.width=c.skill==='balance'?'40%':'32%'
   if(phase==='locked'){
     signal=condition(run,next);label=tr('Отпустить рыбу','Release fish')
   }else if(callable){
     signal=tr('Тяги не хватает','More power needed')
     label=crew[next].id==='heli'?tr('Поставить якорь','Set anchor'):tr('Вызвать · ','Call · ')+rigNames[next]
   }else if(phase==='anchor'){
     signal=c.align?tr('Маяк на цели!','Beacon aligned!'):tr('Наведи маяк на тень','Aim the beacon at the shadow')
     label=tr('Вызвать вертолёт','Call helicopter')
   }else if(arrival){
     signal=tr('Подключаем трос…','Attaching cable…')
     if(!group?.active&&run.seen>run.stage)label=tr('Ускорить','Skip arrival')
   }else{
     label=c.stuck?tr('Тянуть','Pull'):c.skill==='grip'?tr('Дать газ','Accelerate'):c.skill==='pass'?tr('Подхватить','Catch cable'):c.skill==='pulse'?tr('Импульс','Pulse'):tr('Тянуть','Pull')
     signal=signals[c.skill]||signals.rod
     if(c.skill==='rod')signal=mobile?tr('Удерживай до рывка','Hold until a surge'):tr('Удерживай ЛКМ или пробел до рывка','Hold mouse or Space until a surge')
     if(c.stuck){
       signal=tr('Проверь тягу · удерживай ','Test the load · hold ')+num(Math.ceil((2-run.stall)*10)/10)+tr(' с',' s')
     }else if(!c.window){
       signal=c.tracking?tr('Совмести метки · ползунок','Align the markers · drag the slider'):breaks[c.skill]||tr('Отпусти · заряд ','Release · charge ')+Math.floor(run.charge*100)+'%'
       warn=true
     }
     if(c.tracking&&!mobile)$('reading').textContent+=tr(' · прицел A/D',' · aim A/D')
     if(c.warning||c.surge||run.tension>=.78){
       danger=c.surge||run.tension>=.78;warn=!danger
       signal=run.tension>=1?tr('Обрыв! Срочно отпусти','Line breaking! Release now'):c.surge?tr('Рывок! Отпусти','Surge! Release'):c.warning?tr('Скоро рывок · отпусти','Surge ahead · release'):tr('Ослабь леску','Ease the line')
     }
   }
 }
 a.classList.toggle('danger',danger);a.classList.toggle('warning',warn)
 if(signal!==lastSignal){
   if(callable)sound('call')
   if(phase==='pull'&&c.warning)sound('ice',1-run.zone*.07)
   if(phase==='bite'&&warn)sound('hook')
   lastSignal=signal
 }
 $('signal').textContent=signal
 $('pull').disabled=phase==='anchor'&&!c.align||phase==='sink'&&run.depth>=run.limit&&!movingHook()&&nearby(run)<0
 $('pull').hidden=!label;$('pull').textContent=label
}
function track(e){
 const b=$('aimPad').getBoundingClientRect()
 steer(run,(e.clientX-b.left)/b.width*2-1)
}
$('aimPad').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);track(e)}
$('aimPad').onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))track(e)}
function context(){
 const {x,z}=player.obj.position
 if(Math.hypot(x+6.6,z+.623)<1.9)return 'train'
 if(Math.hypot(x-6.7,z+5.7)<4.4)return 'shop'
 if(Math.hypot(x-16.9,z)<6.5)return 'hangar'
 if(Math.hypot(x+7,z-5.6)<3.9)return 'market'
 if(Math.hypot(x-2.685,z-1.788)<2.1||z<-8&&Math.abs(x)<2.2)return 'base'
 return ''
}
const labels={train:tr('Тренировка','Training'),base:tr('Моя база','My base'),shop:tr('Мастерская','Workshop'),
 market:tr('Рынок','Market'),hangar:tr('Ангар','Hangar')}
function interact(){
 const action=context()
 if(action==='base'||action==='market')inventory(action==='base'?'tanks':'box')
 else if(action==='train')train()
 else if(action)shop()
 else cast()
}
$('prompt').onclick=interact
addEventListener('keydown',e=>{
 if(platformPaused||backgrounded)return
 if((e.code==='KeyP'||!__BRIDGE__&&e.code==='Escape')&&!e.repeat){pause();return}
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
  else if(m==='sink'&&!(e.code==='Space'&&run.auto&&run.phase==='sink'))hookAction()
  else if(m==='train')hit()
  else if(m==='luck')sink()
  else if(m==='pull')call()
  else if(m==='catch'&&state.time>1)home()
 }
})
addEventListener('keyup',e=>keys.delete(e.code))
function suspend(){
 resetInput();collect(profile);save()
 if(shade.hidden&&['train','sink','pull','luck'].includes(state.mode)&&!platformPaused)pause()
 syncAudio()
}
addEventListener('blur',()=>{backgrounded=true;suspend()})
addEventListener('focus',()=>{backgrounded=document.hidden;syncAudio()})
addEventListener('pagehide',suspend)
document.addEventListener('visibilitychange',()=>{
 backgrounded=document.hidden
 if(backgrounded)suspend();else{if(collect(profile))save();syncAudio()}
})
function hold(e){
 if(e.button!==0||!shade.hidden||platformPaused)return
 if(state.mode==='sink'){
   if(run.auto&&run.phase==='sink'){
     pressAt=state.time;e.currentTarget.setPointerCapture(e.pointerId)
   }else hookAction()
   return
 }
 if(run.phase!=='pull'){call();return}
 e.currentTarget.setPointerCapture(e.pointerId);pointer=true
}
$('pull').onpointerdown=hold
$('pull').onpointerup=()=>{
 if(pressAt!==null&&state.mode==='sink'&&state.time-pressAt<.2)hookAction()
 pressAt=null
}
$('pull').onlostpointercapture=()=>{pressAt=null}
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
   if(run.phase==='bite'){hookAction();return}
   if(e.button!==0||cursor)return
   const {x,depth,fish}=water.pick(e.clientX,e.clientY)
   cursor={id:e.pointerId,px:e.clientX,py:e.clientY,x,depth,fish,drag:false}
   canvas.setPointerCapture(e.pointerId)
   aimHook(run,run.x,run.depth)
   return
 }
 if(state.mode==='pull'){hold(e);return}
 if(state.mode!=='free')return
 canvas.setPointerCapture(e.pointerId)
 const point=new T.Vector2(e.clientX,e.clientY)
 point.origin=point.clone();point.tap=points.size===0
 if(points.size)for(const other of points.values())other.tap=false
 points.set(e.pointerId,point)
}
canvas.onlostpointercapture=e=>{points.delete(e.pointerId);if(cursor?.id===e.pointerId)cursor=null}
canvas.onpointerup=e=>{
 const p=points.get(e.pointerId)
 if(state.mode==='free'&&p?.tap&&mobile){
   const vec=V(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(camera).sub(camera.position).normalize()
   if(vec.y<-.01)destination=camera.position.clone().addScaledVector(vec,-camera.position.y/vec.y)
 }
 if(state.mode!=='sink'||cursor?.id!==e.pointerId)return
 const {x,depth,fish,drag}=cursor
 if(!drag)aimHook(run,x,fish>=0?stock[fish].depth:depth,fish)
 cursor=null
}
canvas.onpointermove=e=>{
 if(state.mode==='sink'){
   if(!cursor&&e.pointerType==='mouse'&&run.auto&&run.phase==='sink'&&shade.hidden){
     const x=water.pick(e.clientX,e.clientY).x
     run.x=T.MathUtils.clamp(x,-3.55,3.55)
     return
   }
   if(cursor?.id!==e.pointerId)return
   const dx=e.clientX-cursor.px,dy=e.clientY-cursor.py
   if(!cursor.drag&&Math.hypot(dx,dy)<5)return
   cursor.drag=true
   const unit=water.width()/innerWidth
   aimHook(run,cursor.x+dx*unit,cursor.depth+dy*unit)
   return
 }
 const p=points.get(e.pointerId);if(!p)return
 if(Math.hypot(e.clientX-p.origin.x,e.clientY-p.origin.y)>6)p.tap=false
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
 if(move.length()>.06)destination=null
 if(destination){
   const d=destination.clone().sub(pos);d.y=0
   if(d.length()<.23)destination=null
   else {d.normalize().applyAxisAngle(V(0,1,0),-yaw);move.set(d.x,d.z)}
 }
 if(move.length()>.06){
  const vec=V(move.x,0,move.y).applyAxisAngle(V(0,1,0),yaw)
  player.obj.rotation.y=Math.atan2(vec.x,vec.z);pos.addScaledVector(vec,dt*4.64)
  for(let [x,z,r] of [[0,0,2.336],...lake.walls,[-6.6,-4.277,2.22]]){
   const d=Math.hypot(pos.x-x,pos.z-z)||.001
   if(d<r){destination=null;pos.x=x+(pos.x-x)*r/d;pos.z=z+(pos.z-z)*r/d}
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

function fail(){
 const lost=run.phase==='lost'
 resetInput()
 if(lost)sound('snap')
 modal(lost?tr('Леска оборвалась','Line snapped'):tr('Крючок вернулся','Hook returned'),
  '<p>'+(lost?tr('Отпускай при рывке. Если натяжение держится на 100% дольше секунды, рыба уходит.','Release during surges. The fish escapes after a second at full tension.'):
   tr('Выбери рыбу до возврата крючка.','Pick a fish before the hook returns.'))+'</p>'+
   btn(tr('Ещё раз · бесплатно','Try again · free'),'retry','green')+btn(tr('К лунке','Back to the hole'),'home'),'lost')
}
function logic(dt){
 const m=state.mode,held=pointer||keys.has('Space')
 const steerKey=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 $('pull').classList.toggle('held',held||pressAt!==null)
 if(m==='luck'&&state.time>2.65)sink()
 if(m==='train')$('track').firstElementChild.style.left=marker()*100+'%'
 if(m==='sink'){
   const vertical=depthDir||(Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp')))
   descend(run,dt,steerKey,vertical,held||pressAt!==null)
   if(run.phase==='return'){fail();return}
   if(run.phase==='pull')hooked()
   gauge()
 }
 if(m==='pull'){
   if(steerKey)steer(run,run.cursor+steerKey*dt*1.72)
   const prev=run.seen
   if(!group?.active)reel(run,dt,held)
   if(run.seen>prev){profile.seen=run.seen;save()}
   if(run.phase==='won'){land();return}
   if(run.phase==='lost'){fail();return}
   if(held&&run.phase==='pull'&&Math.floor(t*6)!==Math.floor((t-dt)*6))sound('reel',run.stage<0?1:.71,.16)
   hero(held?'pull':'hold')
   gauge()
 }
}
function update(dt){
 const m=state.mode,tm=state.time
 station(state,run)
 let end=null,splash=0
 deploy=0
 if(m==='free'){
   walk(dt)
   const near=context()
   $('prompt').hidden=!near;$('prompt').textContent=(mobile?'':'E · ')+(labels[near]||'')
   const pos=player.obj.position
   const offset=V(camera.aspect<1?.64:1.47,1.46,-1.778).applyAxisAngle(V(0,1,0),state.yaw)
   shot(pos.clone().add(offset),0,.218,camera.aspect<1?9.06:8.12)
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
     const result=arrival({state,unit,solarGlow,fx,camera,shot,run},dt)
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
  obj.rotation.set(stock[item.kind].id===14?.62:.054,Math.sin(tm*.86)*.265,-.279+.074*Math.cos(tm*2.66))
  catchModel.mixer.update(dt)
  const mouth=hookPos(obj.getObjectByName('hook_socket'))
  fx.rope(mouth,V(mouth.x,25,mouth.z),0,.027)
  if(tm>.656&&tm-dt<=.656)burst()
  splash=1-ease(.596,1.872,tm)
  shot(V(0,2.909+n*1.137,0),-.132,.053,Math.max(10.435+n*2.889,(7.28+n*2.69)/camera.aspect))
 }
 player.mixer.update(dt);if(heroClip==='pull')rod.mixer.update(dt)
 rod.obj.rotation.x=m==='pull'?-run.tension*.28:0
 if(m==='pull'||(m==='free'&&player.obj.position.length()<4.06&&heroClip==='hold'))fx.line(hookPos(tip),V(0,0,0),m==='pull'?.065:.182)
 else fx.line()
 pearls(m==='luck'?tm:-1,run?.mult)
 fx.update(t,dt,state.stage,unit?.obj,end,deploy,splash,m==='pull'?run:null)
 const f=boot?1:1-Math.exp(-dt*(m==='free'?7:3.966))
 focus.lerp(aim,f);camera.position.lerp(desired,f)
 if(m==='pull'&&profile.shake&&run.phase==='pull'&&cue(run).surge)camera.position.x+=Math.sin(t*46)*.023
 camera.lookAt(focus);boot=false
 warm=T.MathUtils.lerp(warm,state.stage===8?1:0,1-Math.exp(-dt*2))
 lightScene(warm,camera.position.distanceTo(aim))
 lake.update(t,camera,m==='base')
 drawStars(dt)
}

let last=0
const platform=lifecycle(bridge,(frozen,allowed)=>{
 platformPaused=frozen;audioAllowed=allowed
 $('ui').inert=canvas.inert=frozen
 if(frozen){resetInput();if(collect(profile))save()}
 syncAudio()
})
function frame(ms){
 const dt=Math.max(0,Math.min((ms-last)*.001,.09));last=ms
 if(document.hidden||backgrounded||platformPaused)return
 if(collect(profile))wallet()
 if(paused())return
 if(!low){
   slowFrames=dt>.038?slowFrames+1:Math.max(0,slowFrames-1)
   if(slowFrames>70){low=true;renderer.shadowMap.enabled=false;fx.reduce();resize()}
 }
 t+=dt;state.time+=dt
 logic(dt)
 if(state.mode==='sink'){water.draw(run,dt,renderer);return}
 update(dt);render(warm,dt)
 if(state.mode==='pull'&&run.phase!=='call'){
   const c=cue(run)
   drawCatch(fish[stock[run.kind].id],dt,c.warning,c.surge,t)
 }
}
if(__CREW__)group=team({
 scene,player:player.obj,profile,state,modal,button:btn,toast,
 visit(guest){
   visiting=true
   enter('base')
   const list=guest.tanks.map(kind=>kind===null?null:{kind})
   populate(list)
   modal(tr('База рыбака №','Base of angler #')+guest.id,
     '<div class="tankGrid">'+list.map(f=>'<div>'+(f?picture(f)+title(f):tr('Свободно','Empty'))+'</div>').join('')+'</div>'+
     btn(tr('Домой','Home'),'home'),'tanks')
 },
 control(){return {held:!paused()&&!backgrounded&&(pointer||keys.has('Space')),aim:run?.cursor}},
 receive(next){
   const initial=state.mode!=='pull'
   run=next
   if(initial)hooked()
   if(run.stage>=0&&state.stage!==run.stage)connectRig()
   gauge()
 },
 end(msg){
   resetInput()
   if(msg.reward){
     run.kind=msg.reward.kind;land(msg.reward)
   }else{
     home()
     toast(msg.won?tr('Улов получил рыбак №','Catch awarded to #')+msg.leader:tr('Рыба ушла','It got away'))
   }
 }
})
if(low)fx.reduce()
equip();populate();home()
update(0);render(0,0)
$('ui').hidden=false;$('loading').hidden=true
if(!writable||writeError)toast(tr('Сохранение недоступно. Прежние данные защищены.','Storage unavailable. Existing progress is safe.'))
else if(offline)toast(tr('Доход за время отсутствия','Offline income')+'  ·  +'+num(offline)+' ★')
bridge?.setGameLoadingProgress(100)
if(bridge)requestAnimationFrame(()=>bridge.platform.sendMessage('game_ready'))
renderer.setAnimationLoop(frame)

