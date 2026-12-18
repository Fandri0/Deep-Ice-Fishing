// The same mastered tracks are embedded in both editions, so neither needs a media host.
export function audioPlayer(files){
  let context,buffers={},music,unlocked=false,enabled=false,song=false
  const playing=new Set()
  function play(name,rate=1,volume=.36,loop=false){
    if(!enabled||!buffers[name]||!context||context.state!=='running')return
    const node=context.createBufferSource(),gain=context.createGain()
    node.buffer=buffers[name];node.playbackRate.value=rate;node.loop=loop
    gain.gain.value=volume
    node.connect(gain).connect(context.destination)
    node.onended=()=>{playing.delete(node);node.disconnect();gain.disconnect()}
    node.start();playing.add(node)
    return node
  }
  function sync(){
    if(!enabled||!song){
      music?.stop();music=null
    }else if(!music)music=play('lanterns',1,.15,true)
    if(!enabled)for(const source of playing)source.stop()
  }
  async function wake(){
    if(!window.AudioContext||!enabled)return
    try{
      context??=new AudioContext()
      if(context.state==='suspended')await context.resume()
      if(!unlocked){
        unlocked=true
        await Promise.all(Object.entries(files).map(async([name,data])=>{
          const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
          buffers[name]=await context.decodeAudioData(bytes.buffer)
        }))
      }
      sync()
    }catch{unlocked=false}
  }
  return {play,wake,set(active,musicOn){enabled=active;song=musicOn;sync()}}
}
