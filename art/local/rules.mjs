import {variants,locations,localCatch} from './catalog.mjs'
// Array indexes are persistent save IDs. Append new fish and rods, never reorder.
export const stock = [
  // species, m, side, helpers, base weight in kg, price, income
  [0, 7, -1, 0, 1.2, 60, 1],
  [1, 13, 1, 0, 2.6, 85, 2],
  [2, 19, -1, 0, 4, 110, 2],
  [5, 27, 1, 1, 48, 240, 4],
  [3, 34, -1, 2, 125, 420, 6],
  [6, 42, 1, 3, 270, 650, 9],
  [4, 50, -1, 6, 840, 1300, 14],
  [7, 58, 1, 9, 2150, 2700, 24],
  [8, 3, -1, 0, .6, 40, 1],
  [9, 10, -1, 1, 32, 145, 3],
  [10, 15, -1, 0, 6, 105, 2],
  [11, 23, 1, 2, 98, 320, 5],
  [12, 30, -1, 3, 210, 510, 7],
  [13, 38, 1, 4, 380, 860, 11],
  [14, 46, -1, 5, 600, 1100, 13],
  [15, 54, 1, 8, 1760, 2220, 20]
].map(([id,depth,side,helpers,kg,price,rate])=>({id,depth,side,helpers,kg,price,rate}))
export const byDepth=stock.map((_,i)=>i).sort((a,b)=>stock[a].depth-stock[b].depth)
export const rods = [
  // model, title, price, reinforcements replaced, reeling bonus (%)
  ['splinter','Щепка',0,0,0],['tide','Прилив',120,1,17],['tug','Буксир',540,2,34],
  ['amethyst','Аметист',1450,3,51],['zenith','Зенит',3600,4,68],
  ['flare','Искра',280,0,65],['reef','Коралл',900,1,90],
  ['vortex','Вихрь',2400,2,125],['polar','Полярис',6200,5,100]
].map(([id,name,cost,power,speed])=>({id,name,cost,power,speed}))
export const capacity=8
export const tankCount=6
export const starterTrainer={hits:3,meters:1,passSeconds:1.115}
// The green band starts at 44%, halves its excess width every time
// (level + 8) doubles, and approaches 14% for unlimited training.
export function trainingEdge(level){
  return .28+.15*(level-1)/(level+8)
}
// One point per crossing. Keep the tempo, but travel at constant speed through
// the target and allow a late frame for input queued behind the WebGL render.
export function trainingPass(time,level){
  const {passSeconds}=starterTrainer,zoneStart=trainingEdge(level)
  const cycle=time/passSeconds,beat=Math.floor(cycle),travel=.04+.92*(cycle-beat)
  const position=beat%2?1-travel:travel
  const early=travel<zoneStart,late=travel>1-zoneStart
  return {beat,position,early,ready:!early&&!late,accepted:!early&&travel<=1-zoneStart+.92*.085/passSeconds}
}
export const fresh=(now=Date.now())=>({
  version:1, location:'bay', coins:0, limit:15, rod:0, owns:[0], fleet:[], caught:0, records:{},
  trainingLevel:1, trainingHits:0,
  box:[], tanks:Array(tankCount).fill(null), sound:true, stamp:now
})
export function restoreTraining(p){
  if(!Number.isSafeInteger(p.limit)||p.limit<15)throw Error('Invalid depth')
  // Earlier versions gave 15 metres for each completed level.
  p.trainingLevel??=1+Math.floor((p.limit-15)/15)
  p.trainingHits??=0
  if(!Number.isSafeInteger(p.trainingLevel)||p.trainingLevel<1||
     !Number.isInteger(p.trainingHits)||p.trainingHits<0||p.trainingHits>=starterTrainer.hits)throw Error('Invalid training progress')
}
export function trainHit(p,trainer=starterTrainer){
  if(++p.trainingHits<trainer.hits)return false
  p.trainingHits=0
  p.trainingLevel++
  p.limit+=trainer.meters
  return true
}
export function expandTanks(p){
  if(!Array.isArray(p.tanks)||![2,tankCount].includes(p.tanks.length))throw Error('Invalid aquarium data')
  while(p.tanks.length<tankCount)p.tanks.push(null)
}
// Accept both layouts of version 1. Never publish a partially restored profile.
export function restoreProfile(p){
  const validIndex=(index,list)=>Number.isInteger(index)&&index>=0&&index<list.length
  const validWeight=weight=>Number.isFinite(weight)&&weight>0
  if(p?.version!==1||![p.coins,p.stamp,p.caught].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid profile')
  if(!Array.isArray(p.owns)||!p.owns.includes(p.rod)||!p.owns.every(i=>validIndex(i,rods)))throw Error('Invalid rods')
  if(typeof p.location!=='string'||!Object.hasOwn(locations,p.location))p.location='bay'
  p.fleet??=[]
  if(!Array.isArray(p.fleet)||!p.fleet.every(i=>Number.isInteger(i)&&Object.hasOwn(variants,i)))throw Error('Invalid fleet')
  if(!Array.isArray(p.box)||p.box.length>capacity)throw Error('Invalid box')
  if(!p.records||typeof p.records!=='object'||Array.isArray(p.records))throw Error('Invalid journal')
  for(const [key,weight] of Object.entries(p.records)){
    const kind=Number(key)
    if(String(kind)!==key||!validIndex(kind,stock)||!validWeight(weight))throw Error('Invalid record')
  }
  expandTanks(p)
  restoreTraining(p)
  const ids=new Set()
  // Only tanks can be empty. A sale or swap must always identify exactly one fish.
  for(const f of [...p.box,...p.tanks.filter(f=>f!==null)]){
    if(!f||!validIndex(f.kind,stock)||!validWeight(f.weight)||!Number.isSafeInteger(f.price)||f.price<1||
       !Number.isSafeInteger(f.id)||f.id<1||f.id>p.caught||ids.has(f.id))throw Error('Invalid catch')
    ids.add(f.id)
    p.records[f.kind]=Math.max(p.records[f.kind]??0,f.weight)
  }
  return p
}
export const income=p=>p.tanks.reduce((sum,item)=>sum+(item?stock[item.kind].rate:0),0)
export function collect(p,now=Date.now()){
  const elapsed=Math.floor((now-p.stamp)/1000)
  if(elapsed<=0)return 0
  const sum=Math.min(elapsed,86400)*income(p)
  p.coins+=sum
  // Preserve partial seconds during normal play, discard all time above the offline cap.
  p.stamp=elapsed>=86400?now:p.stamp+elapsed*1000
  return sum
}
export function award(p,run,random=Math.random){
  if(run.phase!=='won'||p.box.length>=capacity)return
  run.phase='paid'
  const {kind,mult}=run, spec=stock[kind]
  const weight=Math.round(spec.kg*(.86+random()*.34)*10)/10
  const item={id:++p.caught,kind,weight,price:spec.price*mult*(localCatch(p.location,spec.id)?2:1)}
  p.records[kind]=Math.max(p.records[kind]||0,weight)
  p.box.push(item)
  return item
}
export function sell(p,id){
  const j=p.box.findIndex(f=>f.id===id)
  if(j<0)return false
  p.coins+=p.box.splice(j,1)[0].price
  return true
}
// Swap by unique ID so repeated clicks cannot move or sell a different fish.
export function place(p,id,slot){
  const i=p.box.findIndex(f=>f.id===id)
  if(i<0||!Number.isInteger(slot)||slot<0||slot>=p.tanks.length)return false
  const old=p.tanks[slot]
  p.tanks[slot]=p.box.splice(i,1)[0]
  if(old)p.box.push(old)
  return true
}
export function start(p,mult=1){
  return {phase:'sink',depth:0,x:0,auto:true,aim:null,selected:-1,kind:-1,stage:-1,need:0,
    time:0,stall:0,mult,limit:p.limit,rod:p.rod}
}
export function school(run,i){
  const spec=stock[i], center=[0,3,5,7][Math.min(3,Math.floor(run.limit/15)-1)]===i
  return (center?0:spec.side*2.44)+Math.sin(run.time*1.32+i*1.7)*.54
}
// Reuse the nearest shoal of each species below the first 60 metres.
export function fishDepth(i,depth){
  const first=stock[i].depth
  return first+60*Math.max(0,Math.round((depth-first)/60))
}
export function aimHook(run,x,depth,selected=-1){
  if(run.phase!=='sink')return
  run.auto=false
  // A stale tap must not keep the hook chasing a fish below the unlocked depth.
  const target=Number.isInteger(selected)&&stock[selected]?fishDepth(selected,depth):Infinity
  run.selected=target<=run.limit?selected:-1
  if(run.selected>=0)depth=target
  run.aim={x:Math.max(-3.55,Math.min(3.55,x)),depth:Math.max(0,Math.min(run.limit,depth))}
}
export function nearby(run){
  return stock.findIndex((s,i)=>{
    const depth=fishDepth(i,run.depth)
    return depth<=run.limit&&Math.abs(run.depth-depth)<=1&&Math.abs(run.x-school(run,i))<=1.22
  })
}
export function strike(run){
  if(run.phase!=='sink')return
  const i=nearby(run)
  if(i<0)return
  run.kind=i
  run.distance=run.depth
  run.need=Math.max(0,stock[i].helpers-rods[run.rod].power)
  run.phase='pull'
  run.time=0
}
const toward=(from,to,delta)=>from+Math.max(-delta,Math.min(delta,to-from))
export function descend(run,dt,horizontal=0,vertical=0){
  if(run.phase!=='sink')return
  run.time+=dt
  if(horizontal||vertical){
    run.auto=false
    run.aim=null
    run.selected=-1
    run.x=Math.max(-3.55,Math.min(3.55,run.x+horizontal*dt*5.7))
    run.depth=Math.max(0,Math.min(run.limit,run.depth+vertical*dt*6))
  }else if(run.aim){
    if(run.selected>=0)run.aim.x=school(run,run.selected)
    run.x=toward(run.x,run.aim.x,dt*8)
    run.depth=toward(run.depth,run.aim.depth,dt*10)
    // On deep casts, pass earlier shoals of the same species without auto-hooking.
    if(run.selected>=0&&run.depth===run.aim.depth&&nearby(run)===run.selected)strike(run)
  }else if(run.auto){
    run.depth=Math.min(run.limit,run.depth+dt*3.45)
    if(run.depth===run.limit)run.auto=false
  }
}
export function summon(run){
  if(run.phase!=='call')return
  run.stage++
  run.time=run.stall=0
  run.phase='arrive'
}
export function tug(run){
  // Each reinforcement wins some distance before the next one is needed.
  const steps=run.stage+1
  const floor=steps>=run.need?0:run.distance*(1-steps/run.need)
  const stuck=steps<run.need&&run.depth<=floor
  return {floor,stuck}
}
export function reel(run,dt,held){
  if(run.phase==='arrive'){
    run.time+=dt
    if(run.time>=(run.stage===2?4:2.5)){run.phase='pull';run.time=0}
    return
  }
  if(run.phase!=='pull')return
  run.time+=dt
  const {floor,stuck}=tug(run)
  if(stuck){
    if(held)run.stall+=dt
    if(run.stall>=(run.stage<0?2:.72))run.phase='call'
    return
  }
  if(!held)return
  const speed=(run.stage<0?1.72:4.3+run.stage*.45)*(1+rods[run.rod].speed/100)
  run.depth=Math.max(floor,run.depth-speed*dt)
  if(run.depth===0)run.phase='won'
}

