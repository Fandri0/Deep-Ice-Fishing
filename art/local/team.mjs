import {stock,capacity} from './rules.mjs'
import {expeditions,maxPlayers} from './room.mjs'
import {tr,names} from './i18n.mjs'

// Only the explicitly hosted co-op edition opens a socket.
export function team({scene,player,profile,state,modal,button,toast,visit,receive,end,control}){
  const el=document.getElementById('team')
  const socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/bay')
  const avatars=new Map()
  let self,players=[],trip=null,active=null,lastAim,requested=false,summary=''
  const send=msg=>{
    if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify(msg))
  }
  function show(){
    let html='<p>'+tr('Один улов на команду. Рыба достаётся ведущему. Если он уйдёт, роль перейдёт к напарнику.',
      'One catch for the crew. The leader keeps it. If they leave, another angler takes over.')+'</p>'
    const name=kind=>names[stock[kind].id]
    if(trip)html+=button(tr('Помочь · ','Help · ')+name(trip.run.kind),'join '+trip.id,'green')
    else for(const kind of expeditions)html+=button(name(kind)+' · '+stock[kind].depth+tr(' м',' m'),'expedition '+kind,'green')
    html+='<h3>'+tr('В гости на базу','Visit an aquarium')+'</h3>'
    const others=players.filter(p=>p.id!==self)
    if(!others.length)html+='<p>'+tr('Ты первый в бухте','You are the first here')+'</p>'
    for(const p of others)html+=button(tr('Рыбак №','Angler #')+p.id+' · '+p.tanks.filter(n=>n!==null).length+' 🐟','visit '+p.id)
    modal(tr('Команда','Crew')+' · '+players.length+'/'+maxPlayers,html,'crew')
  }
  el.onclick=()=>{if(!active)show()}
  const timer=setInterval(()=>{
    if(!self)return
    const {x,z}=player.position
    send({type:'presence',x,z,tanks:profile.tanks.map(f=>f?.kind??null)})
  },220)
  const input=setInterval(()=>{
    if(!active)return
    const {held,aim}=control()
    send({type:'control',trip:active,held,aim:aim===lastAim?undefined:aim})
    lastAim=aim
  },55)
  function roster(){
    const member=players.find(p=>p.id===self)
    if(!member)return
    for(const [id,obj] of avatars)if(!players.some(p=>p.id===id)){scene.remove(obj);avatars.delete(id)}
    for(const p of players){
      if(p.id===self)continue
      if(!avatars.has(p.id)){
        const guest=player.clone()
        guest.getObjectByName('rod_socket').clear()
        scene.add(guest);avatars.set(p.id,guest)
      }
      const guest=avatars.get(p.id)
      guest.visible=state.mode==='free'
      const x=p.x+(p.id%2?1:-1)*.52
      guest.position.set(x,.04,p.z)
      guest.rotation.y=Math.atan2(-x,-p.z)
    }
    const ready=state.mode==='free'&&!active
    el.hidden=!ready&&!active
    const text=active?tr('Ведущий №','Leader #')+trip.leader+' · '+players.filter(p=>p.active).length:
      tr('Команда ','Crew ')+players.length+'/'+maxPlayers+(trip?tr(' · Помочь',' · Join'):'')
    if(text!==summary){summary=text;el.textContent=text}
    if(member.active&&trip){
      active=trip.id;requested=false
      receive(trip.run)
    }
  }
  socket.onmessage=event=>{
    const msg=JSON.parse(event.data)
    if(msg.type==='welcome')self=msg.id
    if(msg.type==='state'){
      trip=msg.trip;players=msg.players
      if(requested&&trip&&!players.find(p=>p.id===self)?.active)requested=false
      roster()
    }
    if(msg.type==='end'&&active===msg.trip){
      active=null;lastAim=undefined
      end(msg)
    }
  }
  socket.onclose=()=>{
    clearInterval(timer);clearInterval(input)
    el.hidden=true
    for(const guest of avatars.values())scene.remove(guest)
    if(active){active=null;end({won:false})}
    toast(tr('Команда недоступна. Можно играть одному.','Crew unavailable. Solo play is available.'))
  }
  return {
    get active(){return active},
    call(){send({type:'call',trip:active})},
    quit(){if(active)send({type:'quit',trip:active});active=null;lastAim=undefined},
    action(op,n){
      if(op==='visit'){
        const guest=players.find(p=>p.id===n)
        if(guest)visit(guest)
        return
      }
      if(requested)return
      if(profile.box.length>=capacity){toast(tr('Сначала освободи место в ящике','Free up space in your box first'));return}
      if(op==='expedition'||op==='join'){
        if(trip&&op==='expedition'||op==='join'&&trip?.id!==n){show();return}
        requested=true
        send(op==='join'?{type:'join',trip:n}:{type:'start',kind:n})
      }
    }
  }
}
