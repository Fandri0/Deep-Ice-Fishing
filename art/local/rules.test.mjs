import assert from 'node:assert/strict'
import {fresh,collect,restoreProfile,trainHit,training,buy,award,place,sell,income,capacity,
  start,descend,aimHook,strike,summon,reel,stock,rods,crew,cue,steer,blocked,expedite,tug} from './rules.mjs'
const dt=1/60
const mock=(p,kind=0)=>award(p,{phase:'won',kind,mult:1},()=>.5)
const p=fresh(0)
assert.equal(p.tanks.length,2)
assert.equal(place(p,mock(p).id,0),true)
for(const hours of [0,1,24,48]){
  const copy=structuredClone(p)
  assert.equal(collect(copy,hours*3600000),Math.min(24,hours)*3600)
  assert.equal(collect(copy,hours*3600000),0)
  assert.equal(collect(copy,-1000),0)
}
collect(p,60000)
const second=mock(p)
assert.ok(sell(p,second.id))
assert.equal(sell(p,second.id),false)
assert.equal(p.coins,120)
assert.ok(buy(p,'rod',1)&&buy(p,'rod',0))
assert.equal(p.coins,0)
const legacy={...p,version:1,limit:30,tanks:[...p.tanks,null,null,null,null],records:{}}
delete legacy.trainingLevel
delete legacy.trainingHits
const upgraded=restoreProfile(legacy)
assert.equal(upgraded.trainingLevel,2)
assert.equal(upgraded.tanks.length,6)
assert.equal(upgraded.records[0],p.tanks[0].weight)
assert.deepEqual(restoreProfile(upgraded),upgraded)
for(const bad of [{version:9},{coins:-1},{caught:0},{records:{16:1}},{records:[]},{trainingHits:3},
  {tanks:[null]},{box:[null]},{box:[p.tanks[0]]},{box:[{...second,price:null}]},
  {box:[{...second,id:'2'}]},{box:[{...second,kind:16}]},{box:[{...second,weight:0}]},{rod:3}]){
  assert.throws(()=>restoreProfile({...legacy,...bad}))
}
const full=fresh()
for(let i=0;i<capacity;i++)mock(full)
assert.equal(mock(full),undefined)
assert.equal(place(full,1,2),false)
full.coins=3e5
for(let i=2;i<6;i++)assert.ok(buy(full,'tank',i)&&!buy(full,'tank',i))
for(let i=0;i<6;i++)assert.ok(place(full,i+1,i))
assert.ok(place(full,7,5))
assert.equal(full.box.at(-1).id,6)
assert.equal(income(full),6)
assert.equal(buy(full,'hangar',2),false)
for(let i=1;i<=3;i++)assert.ok(buy(full,'hangar',i))
const trainee=fresh()
for(let i=0;i<3;i++)trainHit(trainee,true)
assert.equal(trainee.limit,30)
assert.equal(trainee.coins,6)
const auto=start(trainee)
for(let i=0;i<600;i++)descend(auto,dt)
assert.equal(auto.kind,3)
assert.equal(auto.need,1)
for(let i=0;i<120;i++)trainHit(trainee)
assert.equal(trainee.limit,200)
assert.equal(training(trainee).next,undefined)
const wait=start(fresh())
aimHook(wait,-3,15)
for(let i=0;i<360;i++)descend(wait,dt)
assert.equal(wait.phase,'return')
const broken=start(fresh())
for(let i=0;i<300;i++)descend(broken,dt)
assert.equal(broken.kind,0)
for(let i=0;i<300;i++)reel(broken,dt,true)
assert.equal(broken.phase,'lost')
assert.equal(award(p,broken),undefined)
const locked=start(trainee)
assert.equal(blocked(locked,15),3)
aimHook(locked,0,198,15)
for(let i=0;i<1200;i++)descend(locked,dt)
assert.equal(locked.kind,15)
const attempt={...locked,phase:'call',stage:2}
assert.equal(summon(attempt),false)
assert.equal(attempt.phase,'locked')
const cancelled={...auto,phase:'cancel'}
reel(cancelled,100,true)
assert.equal(award(p,cancelled),undefined)
let longest=0
for(const [kind,s] of stock.entries())for(let rod=0;rod<rods.length;rod++){
  const profile={...fresh(0),limit:200,tractor40:true,hangar:3,rod,owns:[0,rod]}
  const r=start(profile)
  assert.equal(blocked(r,kind),-1)
  aimHook(r,0,s.depth,kind)
  for(let n=0;n<1500&&r.phase==='sink';n++)descend(r,dt)
  if(s.depth>40){
    assert.equal(r.phase,'bite')
    descend(r,.6);strike(r);assert.equal(r.bonus,true)
  }
  assert.equal(r.kind,kind)
  let seconds=0
  while(r.phase!=='won'&&seconds<240){
    const before=r.depth
    if(r.phase==='call'||r.phase==='anchor'){
      if(r.phase==='anchor'){assert.ok(cue(r).tracking);steer(r,cue(r).target)}
      if(summon(r))assert.equal(summon(r),false)
    }
    const a=cue(r)
    if(a.tracking)steer(r,a.target)
    const b=cue(r)
    const tap=!b.stuck&&['pass','pulse'].includes(b.skill)
    const pull=b.window&&!b.surge&&!b.warning&&r.tension<.72&&(!tap||(!r.held&&r.burst===0))
    if(r.phase==='arrive'){
      assert.equal(expedite(r),false)
      const seen={...r,seen:9}
      assert.equal(expedite(seen),true)
      const tension=r.tension
      reel(r,dt,true)
      assert.equal(r.tension,tension)
    }else reel(r,dt,pull)
    assert.ok(r.depth<=before)
    seconds+=dt
  }
  assert.equal(r.phase,'won',JSON.stringify(r))
  assert.equal(tug(r).floor,0)
  assert.equal(r.stage+1,Math.max(0,s.resistance-1-rod))
  if(kind===15&&rod===0)assert.equal(r.stage+1,crew.length)
  longest=Math.max(longest,seconds)
  const f=award(profile,r)
  assert.equal(award(profile,r),undefined)
  assert.ok(place(profile,f.id,0))
  assert.equal(collect(profile,3600000),3600*s.rate)
}
console.log('80 fish/rod combinations, longest lift '+Math.ceil(longest)+' s, training, break, locks, storage and economy passed')
