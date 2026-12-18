import {crew,required,lock,fightState} from './fight.mts'
export {crew,gear,required,lock,steer,summon,expedite,tug,cue,reel} from './fight.mts'

// Keep the first eight indices stable. Saved catches and records refer to these keys.
export const zones=[15,40,100,200]
export const zoneAt=depth=>Math.max(0,zones.findIndex(max=>depth<=max))
export const stock=[
 // model, depth, side, resistance, kg, sale, rate, rarity
 [0,7,-1,1,1.2,60,1,0], [1,13,1,1,2.6,85,2,0],
 [2,19,-1,1,4,110,2,0], [5,27,1,2,48,240,4,1],
 [3,40,-1,3,125,420,6,2], [6,48,1,4,270,650,9,2],
 [4,66,-1,5,840,1300,14,2], [7,88,1,6,910,2000,22,3],
 [8,10,-1,1,2,75,1,0], [9,34,1,2,69,310,5,1],
 [10,57,-1,5,315,970,11,2], [11,99,-1,7,1220,3100,28,3],
 [12,118,1,7,1680,4300,34,3], [13,145,-1,8,2070,6300,40,3],
 [14,173,1,9,4600,10100,55,4], [15,198,-1,10,9200,16500,75,4]
].map(([id,depth,side,resistance,kg,price,rate,rarity])=>({id,depth,side,resistance,kg,price,rate,rarity}))
export const byDepth=stock.map((s,kind)=>({...s,kind})).sort((a,b)=>a.depth-b.depth)
export const rods=[
 ['splinter','Щепка',0],['tide','Прилив',120],['tug','Буксир',700],
 ['amethyst','Аметист',3200],['zenith','Зенит',12500]
]
export const capacity=8, tankCosts=[0,0,300,1200,4200,9600], hangarCosts=[0,1800,6800,15000]
export const tankCount=tankCosts.length
export const fresh=(now=Date.now())=>({
  version:2, coins:0, limit:15, rod:0, owns:[0], caught:0, records:{},
  trainingLevel:1, trainingHits:0, sets:0, hangar:0, tractor40:false, seen:0,
  box:[], tanks:[null,null], sound:true, music:true, shake:true, stamp:now
})
export function training(p){
  const next=[30,40,50,60,70,85,100,120,150,180,200].find(n=>n>p.limit)
  return {next,sets:p.limit<40?1:p.limit<85?2:p.limit<150?3:4,hits:3}
}
export function trainHit(p,perfect=false){
  const {next,hits,sets}=training(p)
  if(!next)return false
  if(perfect)p.coins+=2
  if(++p.trainingHits<hits)return false
  p.trainingHits=0
  if(++p.sets<sets)return false
  p.sets=0;p.trainingLevel++;p.limit=next
  return true
}
export function buy(p,what,i){
  if(!Number.isInteger(i)||i<0)return false
  if(what==='rod'&&p.owns.includes(i)){p.rod=i;return true}
  const cost=what==='tank'&&i===p.tanks.length?tankCosts[i]:
    what==='hangar'&&i===p.hangar+1?hangarCosts[i]:what==='rod'?rods[i]?.[2]:undefined
  if(cost===undefined||cost>p.coins)return false
  p.coins-=cost
  if(what==='tank')p.tanks.push(null)
  if(what==='hangar')p.hangar=i
  if(what==='rod'){p.owns.push(i);p.rod=i}
  return true
}
export function restoreProfile(data){
  const validIndex=(index,list)=>Number.isInteger(index)&&index>=0&&index<list.length
  const validWeight=weight=>Number.isFinite(weight)&&weight>0
  const natural=n=>Number.isSafeInteger(n)&&n>=0
  if(![1,2].includes(data?.version))throw Error('Unknown save')
  const p=structuredClone(data)
  if(![p.coins,p.stamp,p.caught,p.limit].every(natural)||p.limit<15)throw Error('Invalid profile')
  if(p.version===1){
    if(![2,6].includes(p.tanks?.length))throw Error('Invalid aquarium data')
    p.trainingLevel??=1+Math.floor((p.limit-15)/15)
    p.trainingHits??=0
    p.sound??=true
    Object.assign(p,{version:2,sets:0,hangar:0,tractor40:false,seen:0,music:true,shake:true})
  }
  if(![p.music,p.sound,p.shake,p.tractor40].every(v=>typeof v==='boolean')||
    !validIndex(p.hangar,hangarCosts)||!natural(p.seen)||p.seen>crew.length||
    !natural(p.trainingLevel)||!p.trainingLevel||!natural(p.trainingHits)||p.trainingHits>=3||
    !natural(p.sets)||p.sets>=training(p).sets)throw Error('Invalid progress')
  if(!Array.isArray(p.owns)||!p.owns.includes(p.rod)||!p.owns.every(i=>validIndex(i,rods)))throw Error('Invalid rods')
  if(!Array.isArray(p.box)||p.box.length>capacity)throw Error('Invalid box')
  if(!Array.isArray(p.tanks)||p.tanks.length<2||p.tanks.length>tankCount)throw Error('Invalid aquarium data')
  if(!p.records||typeof p.records!=='object'||Array.isArray(p.records))throw Error('Invalid journal')
  for(const [key,weight] of Object.entries(p.records)){
    const kind=Number(key)
    if(String(kind)!==key||!validIndex(kind,stock)||!validWeight(weight))throw Error('Invalid record')
  }
  const ids=new Set()
  for(const f of [...p.box,...p.tanks.filter(f=>f!==null)]){
    if(!f||!validIndex(f.kind,stock)||!validWeight(f.weight)||!natural(f.price)||!f.price||
       !natural(f.id)||!f.id||f.id>p.caught||ids.has(f.id))throw Error('Invalid catch')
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
  p.stamp=elapsed>=86400?now:p.stamp+elapsed*1000
  return sum
}
export function award(p,run,random=Math.random){
  if(run.phase!=='won'||p.box.length>=capacity||!stock[run.kind])return
  run.phase='paid'
  const {kind,mult}=run,spec=stock[kind]
  const weight=Math.round(spec.kg*(.86+random()*.34)*10)/10
  const item={id:++p.caught,kind,weight,price:spec.price*mult}
  if(spec.depth===40&&run.stage>=0)p.tractor40=true
  p.seen=Math.max(p.seen,run.seen??0)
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
export function place(p,id,slot){
  const i=p.box.findIndex(f=>f.id===id)
  if(i<0||!Number.isInteger(slot)||slot<0||slot>=p.tanks.length)return false
  const old=p.tanks[slot]
  p.tanks[slot]=p.box.splice(i,1)[0]
  if(old)p.box.push(old)
  return true
}
export function start(p,mult=1){
  const limit=Math.min(p.limit,200)
  const center=limit<30?0:(!p.records[3]||limit<40)?3:!p.tractor40?4:-1
  return {...fightState(),x:0,auto:true,aim:null,selected:-1,kind:-1,center,
    mult,limit,rod:p.rod,hangar:p.hangar,tractor40:p.tractor40,seen:p.seen,linger:0,
    flash:0,bump:0}
}
export function school(run,i){
  const spec=stock[i]
  return (run.center===i?0:spec.side*2.44)+Math.sin(run.time*(1.32-spec.rarity*.15)+i*1.7)*.54
}
export function blocked(run,i){
  const needed=required(run.rod,stock[i].resistance)
  for(let stage=0;stage<needed;stage++)if(lock(run,stage))return stage
  return -1
}
export const floes=[[16.4,2.2],[23,-2.35],[37,2],[53,-2],[76,2.3],[92,-2.3],[110,2.2],[131,-2.3],[158,2.3],[187,-2.25]]
export function aimHook(run,x,depth,selected=-1){
  if(run.phase!=='sink')return
  run.auto=false
  const target=Number.isInteger(selected)?stock[selected]?.depth:undefined
  run.selected=target<=run.limit?selected:-1
  if(run.selected>=0)depth=target
  run.aim={x:Math.max(-3.55,Math.min(3.55,x)),depth:Math.max(0,Math.min(run.limit,depth))}
}
export function nearby(run){
  return stock.findIndex(({depth},i)=>depth<=run.limit&&Math.abs(run.depth-depth)<=.72&&Math.abs(run.x-school(run,i))<=1.12)
}
function attach(run,bonus){
  run.bonus=bonus;run.phase='pull';run.time=0
  run.distance=run.depth=stock[run.kind].depth
  run.zone=zoneAt(run.depth)
  run.need=required(run.rod,stock[run.kind].resistance)
}
export function strike(run){
  if(run.phase==='bite'){attach(run,run.time>=.42&&run.time<=1.14);return}
  if(run.phase!=='sink')return
  const i=nearby(run)
  if(i<0)return
  run.kind=i
  if(stock[i].depth<=40)attach(run,false)
  else {run.phase='bite';run.time=0}
}
const toward=(from,to,delta)=>from+Math.max(-delta,Math.min(delta,to-from))
export function descend(run,dt,horizontal=0,vertical=0,brake=false){
  if(run.phase==='bite'){
    run.time+=dt
    if(run.time>1.36)attach(run,false)
    return
  }
  if(run.phase!=='sink')return
  run.time+=dt
  run.bump=Math.max(0,run.bump-dt)
  if(horizontal||vertical){
    run.aim=null;run.selected=-1
    run.x=Math.max(-3.55,Math.min(3.55,run.x+horizontal*dt*5.7))
    if(vertical){
      run.auto=false
      run.depth=Math.max(0,Math.min(run.limit,run.depth+vertical*dt*7))
    }
  }
  if(run.aim){
    if(run.selected>=0)run.aim.x=school(run,run.selected)
    run.x=toward(run.x,run.aim.x,dt*8)
    run.depth=toward(run.depth,run.aim.depth,dt*16)
  }else if(run.auto){
    run.depth=Math.min(run.limit,run.depth+dt*(brake?.72:3.15+Math.min(7,run.depth*.065)))
  }
  for(const [d,x] of floes){
    if(Math.abs(run.depth-d)<.64&&Math.abs(run.x-x)<1){
      run.x=x-Math.sign(x)*1.01;run.bump=.38
    }
  }
  const i=nearby(run)
  if(run.selected>=0){
    if(i===run.selected&&run.depth===run.aim.depth)strike(run)
  }else if(i>=0&&blocked(run,i)<0&&(run.auto||!run.aim||run.aim.depth===run.depth))strike(run)
  if(run.depth===run.limit&&!vertical&&!horizontal&&!brake){
    run.linger+=dt
    if(run.linger>=4&&run.phase==='sink')run.phase='return'
  }else run.linger=0
}
