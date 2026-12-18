import assert from 'node:assert/strict'
import {storage,lifecycle} from './platform.mjs'
import {fresh,award,place} from './rules.mjs'
globalThis.__BRIDGE__=true
const seed=fresh(0)
place(seed,award(seed,{phase:'won',kind:0,mult:1}).id,1)
let data=JSON.stringify(seed),reads=0,active=0,failures=0,writes=[]
const bridge={storage:{
  async get(keys){
    reads++
    assert.deepEqual(keys,['ice-brigade-local-v1'])
    return [data]
  },
  async set([key],[value]){
    assert.equal(key,'ice-brigade-local-v1')
    assert.equal(++active,1)
    await new Promise(resolve=>setImmediate(resolve))
    data=value;writes.push(value);active--
  }
}}
const db=storage(bridge,()=>failures++)
const {profile,offline}=await db.open(48*3600000)
assert.equal(offline,86400)
assert.equal(reads,1)
assert.equal(writes.length,1)
assert.equal((await storage(bridge).open(48*3600000)).offline,0)
profile.coins=801
const pending=db.save(profile)
profile.coins=800;db.save(profile)
profile.coins=700;db.save(profile)
await pending
assert.equal(writes.length,3)
assert.equal(JSON.parse(writes[1]).coins,801)
assert.equal(JSON.parse(data).coins,700)
assert.equal(failures,0)
for(const result of [()=>Promise.reject(Error('offline')),()=>['{'],()=>[{}],()=>[undefined],()=>[],()=>[''],()=>null]){
  const broken=storage({storage:{...bridge.storage,get:result}},()=>failures++)
  const {writable,profile}=await broken.open()
  assert.equal(writable,false)
  await broken.save(profile)
  assert.equal(writes.length,3)
}
const events={},on=(id,f)=>events[id]=f
let ads=0,state
const ad={on,isInterstitialSupported:true,showInterstitial(id){
  assert.equal(id,'expedition_end')
  ads++;events.ad('loading')
  if(ads===2)throw Error('Ad unavailable')
}}
const platform=lifecycle({platform:{on,isAudioEnabled:false},advertisement:ad,
  EVENT_NAME:{INTERSTITIAL_STATE_CHANGED:'ad',PAUSE_STATE_CHANGED:'pause',AUDIO_STATE_CHANGED:'audio'}},
  (...next)=>state=next)
assert.deepEqual(state,[false,false])
events.audio(true);events.pause(true)
platform.ad();assert.equal(ads,0)
events.pause(false);platform.ad();platform.ad()
assert.equal(ads,1)
assert.deepEqual(state,[true,false])
events.ad('opened');events.pause(true);events.ad('closed')
assert.equal(state[0],true)
events.pause(false);platform.ad()
assert.deepEqual(state,[false,true])
ad.isInterstitialSupported=false;platform.ad()
assert.equal(ads,2)
console.log('Bridge storage, offline cap, failure safety, write order, pause, audio and ad refusal passed')
