import {collect,fresh,restoreProfile} from './rules.mjs'
const key='ice-brigade-local-v1'

// The release bundle is compiled without the standalone storage backend.
export function storage(bridge,onFailure){
  const load=async()=>{
    if(__BRIDGE__){
      const values=await bridge.storage.get([key])
      if(!Array.isArray(values)||values.length!==1||values[0]===undefined)throw Error('Missing storage response')
      return values[0]
    }else return localStorage.getItem(key)
  }
  let writable=false,running=false,pending,previous
  async function flush(){
    if(running)return
    running=true
    try{
      while(pending!==undefined){
        const value=pending
        pending=undefined
        if(__BRIDGE__)await bridge.storage.set([key],[value])
        else localStorage.setItem(key,value)
        previous=value
      }
    }catch{
      previous=undefined
      onFailure()
    }finally{
      running=false
      if(pending!==undefined)flush()
    }
  }
  function save(profile){
    if(!writable)return
    const value=JSON.stringify(profile)
    if(!running&&previous===value)return
    pending=value
    return flush()
  }
  async function open(now=Date.now()){
    try{
      const data=await load()
      const raw=typeof data==='string'?JSON.parse(data):data
      const profile=data==null?fresh(now):restoreProfile(raw)
      const offline=collect(profile,now)
      writable=true
      if(offline||raw?.version===1)await save(profile)
      return {profile,offline,writable}
    }catch{
      writable=false
      return {profile:fresh(now),offline:0,writable}
    }
  }
  return {open,save}
}
export function lifecycle(bridge,notify){
  if(!bridge)return {ad(){}}
  const {platform,advertisement:ads,EVENT_NAME}=bridge
  let audio=platform.isAudioEnabled!==false,paused=false,adActive=ads?.interstitialState==='opened'
  const sync=()=>notify(paused||adActive,audio&&!adActive)
  platform.on(EVENT_NAME.AUDIO_STATE_CHANGED,value=>{audio=value;sync()})
  platform.on(EVENT_NAME.PAUSE_STATE_CHANGED,value=>{paused=value;sync()})
  ads?.on(EVENT_NAME.INTERSTITIAL_STATE_CHANGED,state=>{
    adActive=state==='opened'||state==='loading'
    sync()
  })
  sync()
  return {ad(){
    if(!ads?.isInterstitialSupported||adActive||paused)return
    const failed=()=>{adActive=false;sync()}
    try{Promise.resolve(ads.showInterstitial('expedition_end')).catch(failed)}catch{failed()}
  }}
}
