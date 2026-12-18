import {start,fresh,stock,school,strike,reel,summon,steer,award,tankCount} from './rules.mjs'

// A co-op expedition loans the team a standard rig and an open hangar.
// Profiles stay private. The server accepts controls, never a depth, a reward or a balance.
export const expeditions=[3,6,15]
export const maxPlayers=6
const clamp=(v,n)=>Number.isFinite(v)?Math.max(-n,Math.min(v,n)):0
export class Room {
  players=new Map()
  serial=0
  nextId=0
  trip=null

  join(send){
    if(this.players.size>=maxPlayers)return null
    const id=++this.nextId
    this.players.set(id,{id,send,x:0,z:3,tanks:[],active:false,held:0})
    send({type:'welcome',id})
    return id
  }
  leave(id){
    this.players.delete(id)
    this.transfer()
  }
  transfer(){
    if(!this.trip||this.players.get(this.trip.leader)?.active)return
    const next=[...this.players.values()].find(p=>p.active)
    if(next)this.trip.leader=next.id
    else this.trip=null
  }
  input(id,msg){
    const p=this.players.get(id)
    if(!p||!msg||typeof msg!=='object')return
    const {type}=msg
    if(type==='presence'){
      p.x=clamp(msg.x,17);p.z=clamp(msg.z,18)
      if(Array.isArray(msg.tanks))p.tanks=msg.tanks.slice(0,tankCount).map(k=>Number.isInteger(k)&&stock[k]?k:null)
      return
    }
    if(type==='start'&&!this.trip&&expeditions.includes(msg.kind)){
      const run=start({...fresh(),limit:200,hangar:3,tractor40:true})
      run.depth=stock[msg.kind].depth;run.x=school(run,msg.kind)
      strike(run)
      if(run.phase==='bite')strike(run)
      this.trip={id:++this.serial,leader:id,run,elapsed:0}
      p.active=true;p.held=0
      return
    }
    if(!this.trip||this.trip.id!==msg.trip)return
    if(type==='join'){p.active=true;return}
    if(!p.active)return
    if(type==='quit'){
      p.active=false;p.held=0;this.transfer();return
    }
    const {run}=this.trip
    if(type==='call')summon(run)
    if(type==='control'){
      // Expire lost releases within a quarter second.
      p.held=msg.held===true?.25:0
      if(Number.isFinite(msg.aim))steer(run,msg.aim)
    }
  }
  tick(dt){
    if(!this.trip)return
    const trip=this.trip,{run}=trip
    let pulling=0
    for(const p of this.players.values())if(p.active){
      if(p.held>0)pulling++
      p.held=Math.max(0,p.held-dt)
    }
    trip.elapsed+=dt
    reel(run,dt,pulling>0,Math.max(0,pulling-1))
    if(run.phase!=='won'&&run.phase!=='lost'&&trip.elapsed<600)return
    const reward=award(fresh(),run)
    this.trip=null
    for(const p of this.players.values())if(p.active){
      p.active=false;p.held=0
      p.send({type:'end',trip:trip.id,leader:trip.leader,won:!!reward,
        reward:p.id===trip.leader?reward:undefined})
    }
  }
  broadcast(){
    const players=[...this.players.values()].map(({id,x,z,tanks,active})=>({id,x,z,tanks,active}))
    for(const p of this.players.values())p.send({type:'state',players,trip:this.trip})
  }
}
