import assert from 'node:assert/strict'
import {Room,expeditions} from './room.mjs'
import {cue} from './rules.mjs'
const room=new Room()
let logs={}
const connect=()=>{
  const messages=[]
  const id=room.join(msg=>messages.push(JSON.parse(JSON.stringify(msg))))
  if(id)logs[id]=messages
  return id
}
let lead=connect(),mate=connect()
const visitors=Array.from({length:4},connect)
assert.equal(connect(),null)
room.input(lead,{type:'presence',x:9999,tanks:[0,1,77,2,14,null,4]})
room.broadcast()
assert.deepEqual(logs[mate].at(-1).players[0].tanks,[0,1,null,2,14,null])
room.input(lead,{type:'start',kind:999})
assert.equal(room.trip,null)
for(const kind of expeditions){
  room.input(lead,{type:'start',kind})
  const {run,id:trip}=room.trip
  room.input(mate,{type:'join',trip})
  room.broadcast()
  assert.deepEqual(logs[mate].at(-1).trip,logs[lead].at(-1).trip)
  room.input(mate,{type:'reward',trip,price:999999})
  room.input(visitors[0],{type:'control',held:true,trip})
  assert.equal(room.players.get(visitors[0]).held,0)
  let steps=0
  while(room.trip&&steps++<7000){
    if(steps===100&&kind===6){
      const depth=run.depth
      room.leave(lead)
      assert.equal(room.trip.run.depth,depth)
      assert.equal(room.trip.leader,mate)
      lead=mate;mate=connect()
      room.input(mate,{type:'join',trip})
    }
    const c=cue(run)
    const held=c.window&&!c.warning&&!c.surge&&run.tension<.71&&
     (c.stuck||!['pass','pulse'].includes(c.skill)||!run.held&&run.burst===0)
    for(const id of [lead,mate]){
      room.input(id,{type:'control',trip,aim:c.target,held})
      if(run.phase==='call'||run.phase==='anchor')room.input(id,{type:'call',trip})
    }
    room.tick(1/30)
  }
  assert.equal(room.trip,null)
  for(let i=0;i<5;i++){
    room.input(lead,{type:'call',trip})
    room.tick(1/30)
  }
  const rewards=Object.values(logs).flat().filter(m=>m.trip===trip&&m.reward)
  assert.equal(rewards.length,1)
  assert.equal(rewards[0].reward.kind,kind)
  assert.equal(rewards[0].leader,lead)
  assert.ok(logs[mate].at(-1).won)
}
console.log('Co-op: six slots, synchronized fish, visitor tanks, transfer, three expeditions and one reward per win passed')
