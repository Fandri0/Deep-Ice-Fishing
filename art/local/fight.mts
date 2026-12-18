// Fixed identifiers tie a manoeuvre to a rig, independently of the scene and locale.
export const crew = [
  {id:'tractor', skill:'grip',    power:1, speed:6,  arrival:2.5, depth:30, bay:0},
  {id:'hauler',  skill:'gears',   power:1, speed:7,  arrival:2.5, depth:40, bay:0},
  {id:'crane',   skill:'winch',   power:1, speed:8,  arrival:4,   depth:40, bay:0},
  {id:'heli',    skill:'balance', power:1, speed:10, arrival:2.5, depth:40, bay:0},
  {id:'jet',     skill:'pass',    power:1, speed:12, arrival:2.5, depth:65, bay:1},
  {id:'dragon',  skill:'wing',    power:1, speed:15, arrival:2.5, depth:85, bay:1},
  {id:'ufo',     skill:'beam',    power:1, speed:18, arrival:2.5, depth:120,bay:2},
  {id:'orbit',   skill:'orbit',   power:1, speed:25, arrival:2.5, depth:150,bay:2},
  {id:'solar',   skill:'pulse',   power:1, speed:32, arrival:2.5, depth:180,bay:3}
] as const
export const gear = [
  {power:1, speed:1.8, strength:1},
  {power:2, speed:3.3, strength:1.16},
  {power:3, speed:4.7, strength:1.34},
  {power:4, speed:6.5, strength:1.56},
  {power:5, speed:8.6, strength:1.85}
]
export type Access = {limit:number, rod:number, hangar:number, tractor40:boolean}
export function lock(p:Access, stage:number){
  const rig=crew[stage]
  if(!rig)return 'unavailable'
  if(p.limit<rig.depth)return 'depth'
  if(stage>=crew.findIndex(r=>r.id==='heli')&&!p.tractor40)return 'tractor'
  if(p.hangar<rig.bay)return 'hangar'
  return ''
}
export function required(rod:number,resistance:number){
  let power=gear[rod].power, count=0
  while(power<resistance && count<crew.length)power+=crew[count++].power
  return power<resistance?crew.length+1:count
}

type Phase='sink'|'bite'|'pull'|'call'|'anchor'|'arrive'|'locked'|'lost'|'return'|'won'|'paid'|'cancel'
export type Fight = Access & {
  phase:Phase, time:number, stage:number, stall:number, need:number, depth:number,
  distance:number, tension:number, overload:number, zone:number, cursor:number,
  charge:number, burst:number, held:boolean, bonus:boolean, seen:number, anchored:boolean,
  surgeTime:number
}
export function fightState(){
  return {phase:'sink' as Phase, time:0, stage:-1, stall:0, need:0, distance:0, depth:0,
    tension:0, overload:0, zone:0, cursor:0, charge:0, burst:0, held:false,
    bonus:false, anchored:false, surgeTime:0}
}
export function tug(run:Fight){
  const steps=run.stage+1
  const floor=steps>=run.need?0:run.distance*(run.need-steps)/run.need
  return {floor,stuck:steps<run.need && run.depth<=floor+1e-6}
}

const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(v,hi))
export function steer(run:Fight,x:number){
  if(Number.isFinite(x))run.cursor=clamp(x,-1,1)
}
export function cue(run:Fight){
  const skill=run.phase==='anchor'?'anchor':crew[run.stage]?.skill??'rod'
  const t=run.time
  const target=.72*Math.sin(t*(skill==='beam'?1.46:1.08)+.8)
  const align=Math.abs(target-run.cursor)<(skill==='balance'?.4:.32)
  const {stuck}=tug(run)
  const period=[4.25,3.8,3.42,3.14][run.zone]
  const phase=run.surgeTime%period
  const surge=phase>period-1.28
  const warning=!surge&&phase>period-1.86
  let window=true
  switch(skill){
    case 'grip': window=t%2.85<1.98;break
    case 'gears': window=t%2.25<1.48;break
    case 'winch': window=Math.cos(t*2.7)>-.35;break
    case 'balance': case 'beam': case 'anchor': window=align;break
    case 'pass': window=t%2.36>.7&&t%2.36<1.65;break
    case 'wing': window=Math.cos(t*4.72)>-.32;break
    case 'orbit': window=t%2.95<1.15;break
    case 'pulse': window=run.charge>=1;break
  }
  // Once a rig has run out of force, test the next load without timing a second manoeuvre.
  if(stuck&&skill!=='anchor')window=true
  const tracking=skill==='anchor'||(!stuck&&['balance','beam'].includes(skill))
  return {skill,stuck,window,warning,surge,tracking,target,align}
}
export function summon(run:Fight){
  if(run.phase==='anchor'){
    if(!cue(run).align)return false
  }else if(run.phase!=='call')return false
  if(lock(run,run.stage+1)){run.phase='locked';return false}
  if(crew[run.stage+1].skill==='balance'&&!run.anchored){
    run.phase='anchor';run.time=0;run.anchored=true;run.cursor=0
    return false
  }
  run.stage++
  run.phase='arrive'
  run.time=run.stall=run.surgeTime=run.burst=run.charge=run.cursor=0
  run.held=false
  return true
}
export function expedite(run:Fight){
  if(run.phase!=='arrive'||run.seen<=run.stage)return false
  run.time=crew[run.stage].arrival
  return true
}
// Pure time-stepped simulation shared by the solo client and the co-op server.
export function reel(run:Fight,dt:number,held:boolean,assist=0){
  if(run.phase==='anchor'){run.time+=dt;return}
  if(run.phase==='arrive'){
    run.time+=dt
    if(run.time>=crew[run.stage].arrival){
      run.phase='pull';run.time=0
      run.seen=Math.max(run.seen,run.stage+1)
    }
    return
  }
  if(run.phase!=='pull')return
  const {skill,stuck,window,surge}=cue(run)
  const {floor}=tug(run)
  const rod=gear[run.rod]
  const pressed=held&&!run.held
  run.held=held
  run.time+=dt
  run.surgeTime+=dt
  if(skill==='pulse'&&!held)run.charge=Math.min(1,run.charge+dt*.88)
  const impulse=!stuck&&(skill==='pass'||skill==='pulse')
  if(impulse&&pressed&&window&&!surge){
    run.burst=.62
    run.charge=0
  }
  const driving=impulse?run.burst>0:held&&window&&!surge
  const forcing=held&&(surge||(!window&&run.burst<=0))
  run.burst=Math.max(0,run.burst-dt)
  const stress=forcing?(surge?1.12:.64):held?(stuck?.16:.225+run.zone*.018):-.82
  run.tension=clamp(run.tension+stress*dt/(stress>0?rod.strength:1),0,1.18)
  run.overload=run.tension>=1?run.overload+dt:0
  if(run.overload>1){run.phase='lost';return}
  if(stuck){
    if(held&&!surge&&run.tension<.82)run.stall+=dt
    if(run.stall>=2){
      run.phase=lock(run,run.stage+1)?'locked':'call'
      run.held=false
    }
    return
  }
  if(!driving)return
  const speed=run.stage<0?rod.speed:crew[run.stage].speed*(1+run.rod*.16)
  const boost=(run.bonus?1.22:1)*(1+clamp(assist,0,5)*.16)
  run.depth=Math.max(floor,run.depth-speed*dt*boost*(impulse?2.45:1))
  if(run.depth<=0)run.phase='won'
}
