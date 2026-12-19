import assert from 'node:assert/strict'
import {restoreProfile,restoreTraining,trainHit,fishDepth,capacity} from './rules.mjs'
import {fresh,collect,award,place,sell,start,descend,aimHook,strike,summon,reel,stock,rods,expandTanks,income} from './rules.mjs'
const dt=.016
// A v0.1 save with two tanks and an incomplete journal must survive the migration.
const legacy={...fresh(0),limit:30,tanks:[null,null]}
delete legacy.trainingLevel
delete legacy.trainingHits
const first=award(legacy,{phase:'won',kind:0,mult:2},()=>.5)
place(legacy,first.id,1)
const second=award(legacy,{phase:'won',kind:1,mult:1},()=>.5)
legacy.records={1:4.1}
const restored=restoreProfile(JSON.parse(JSON.stringify(legacy)))
assert.equal(restored.trainingLevel,2)
assert.deepEqual(restored.tanks,[null,first,null,null,null,null])
assert.deepEqual(restored.box,[second])
assert.deepEqual(restored.records,{0:first.weight,1:4.1})
assert.deepEqual(restoreProfile(structuredClone(restored)),restored)
for(const bad of [
  {owns:'0'}, {rod:2}, {coins:-1}, {caught:1}, {records:{8:1}}, {records:[]}, {trainingHits:3},
  {tanks:[null]}, {box:[null]}, {box:[first]}, {box:[{...second,price:null}]},
  {box:[{...second,id:'2'}]}, {box:[{...second,kind:8}]}, {box:[{...second,weight:0}]}
])assert.throws(()=>restoreProfile({...structuredClone(legacy),...bad}))

const returnAt=48*3600000+999
assert.equal(collect(restored,returnAt),86400)
assert.equal(collect(restored,returnAt+1),0)
assert.equal(collect(restored,returnAt+1999),1)
assert.equal(collect(restored,returnAt+2000),1)
assert.equal(collect(restored,returnAt),0)
assert.equal(restored.coins,86402)

const full=fresh(0)
for(let i=0;i<capacity;i++)award(full,{phase:'won',kind:0,mult:1})
const delayed={phase:'won',kind:2,mult:3}
assert.equal(award(full,delayed),undefined)
assert.equal(full.caught,capacity)
assert.ok(place(full,1,0))
assert.equal(place(full,1,1),false)
assert.equal(award(full,delayed).price,stock[2].price*3)
assert.equal(full.box.length,capacity)

const veteran={limit:60}
restoreTraining(veteran)
assert.equal(veteran.trainingLevel,4)
for(let i=0;i<10000;i++){
  assert.equal(trainHit(veteran),false)
  assert.equal(trainHit(veteran),false)
  assert.equal(trainHit(veteran),true)
}
assert.equal(veteran.limit,10060)
assert.equal(veteran.trainingLevel,10004)
const deep=start({...fresh(),limit:151})
aimHook(deep,0,fishDepth(3,145),3)
for(let i=0;i<1000;i++)descend(deep,dt)
assert.equal(deep.kind,3)
assert.equal(deep.phase,'pull')
assert.equal(deep.depth,147)
const shallow=start(fresh())
aimHook(shallow,0,27,3)
assert.equal(shallow.selected,-1)
assert.equal(shallow.aim.depth,15)
aimHook(shallow,0,7,0)
descend(shallow,dt,1)
assert.equal(shallow.selected,-1)
assert.equal(shallow.aim,null)
for(const [kind,s] of stock.entries()){
  for(let rod=0;rod<rods.length;rod++){
    const p=fresh(0)
    p.rod=rod
    p.limit=60
    const r=start(p)
    aimHook(r,0,s.depth,kind)
    for(let n=0;n<500&&r.phase==='sink';n++)descend(r,dt)
    assert.equal(r.kind,kind)
    assert.equal(r.distance,s.depth)
    for(let i=0;i<15000&&r.phase!=='won';i++){
      const before=r.depth
      if(r.phase==='call')summon(r)
      reel(r,dt,true)
      assert.ok(r.depth<=before)
    }
    assert.equal(r.phase,'won',JSON.stringify(r))
    assert.equal(r.stage+1,Math.max(0,s.helpers-rod))
    const f=award(p,r)
    assert.equal(award(p,r),undefined)
    assert.ok(place(p,f.id,0))
    assert.equal(collect(p,0),0)
    assert.equal(collect(p,-3600000),0)
    assert.equal(collect(p,3600000),s.rate*3600)
    assert.equal(collect(p,3600000+48*3600000),s.rate*86400)
    assert.equal(collect(p,3600000+48*3600000),0)
    const next=award(p,{kind,phase:'won',mult:2})
    place(p,next.id,0)
    assert.deepEqual(p.box,[f])
    assert.ok(sell(p,f.id))
    assert.equal(sell(p,f.id),false)
    assert.equal(p.coins,(86400+3600)*s.rate+s.price)
  }
}
const p=fresh()
const run=start(p)
for(let i=0;i<3000;i++)descend(run,dt)
assert.equal(run.phase,'sink')
assert.equal(run.depth,15)
for(let i=0;i<80;i++)descend(run,dt,0,-1)
const chosen=run.depth
assert.ok(Math.abs(chosen-7)<.5)
for(let i=0;i<3600;i++)descend(run,1)
assert.equal(run.phase,'sink')
assert.equal(run.depth,chosen)
strike(run)
assert.equal(run.kind,0)
for(let i=0;i<500;i++)reel(run,dt,true)
assert.equal(run.phase,'won')
assert.equal(p.tanks.length,6)
p.tanks=[null,null]
for(let kind=0;kind<6;kind++){
  if(kind===2)expandTanks(p)
  const f=award(p,{phase:'won',kind,mult:1})
  assert.ok(place(p,f.id,kind))
}
expandTanks(p)
assert.deepEqual(p.tanks.map(f=>f.id),[1,2,3,4,5,6])
assert.equal(income(p),24)
const replacement=award(p,{phase:'won',kind:7,mult:1})
assert.equal(place(p,replacement.id,6),false)
assert.ok(place(p,replacement.id,5))
assert.equal(income(p),39)
assert.equal(p.box[0].id,6)
const empty=start(p)
aimHook(empty,0,30)
for(let i=0;i<300;i++)descend(empty,dt)
strike(empty)
assert.equal(empty.phase,'sink')
assert.equal(empty.depth,15)
for(let i=0;i<300;i++)descend(empty,dt,0,-1)
assert.equal(empty.depth,0)
for(let i=0;i<300;i++)descend(empty,dt,0,1)
assert.equal(empty.depth,15)
console.log('40 fish/rod combinations, depth selection, manual strike, helpers, income, inventory and save migration passed')


