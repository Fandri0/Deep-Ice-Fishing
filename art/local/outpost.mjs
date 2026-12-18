import * as T from 'three'
import {mesh,texture,halo,segment} from '../game/world.mjs'
import {tr} from './i18n.mjs'
export function outpost(scene,lake,assets,rods){
  const workshop=assets.workshop.obj
  scene.add(workshop);workshop.position.set(6.7,0,-5.7)
  for(const [i,[id]] of rods.entries()){
    const rod=assets[id].obj.clone()
    rod.scale.setScalar(.68);rod.rotation.x=-1.52
    workshop.getObjectByName('slot_'+(i+1)).add(rod)
  }
  const sign=(parent,text,w,x,y,z)=>{
    const map=texture(c=>{
      c.fillStyle='#153561';c.fillRect(0,0,512,128)
      c.lineWidth=10;c.strokeStyle='#ffcb48';c.strokeRect(4,4,504,120)
      c.fillStyle='white';c.font='900 72px Arial';c.textAlign='center'
      c.fillText(text,256,89,480)
    },512,128)
    return mesh(parent,new T.PlaneGeometry(w,w/4),null,x,y,z,new T.MeshBasicMaterial({map}))
  }
  sign(workshop,tr('МАСТЕРСКАЯ','WORKSHOP'),3.2,0,3.55,1.56)
  const market=new T.Group();scene.add(market);market.position.set(-7,0,5.6)
  const box=(parent,color,x,y,z,w,h,d)=>mesh(parent,new T.BoxGeometry(w,h,d),color,x,y,z)
  for(let i=-3;i<=3;i++)box(market,0xbd713d,i*.66,.08,0,.63,.18,2.65)
  for(const s of [-1,1])box(market,0x603842,s*1.72,1.5,0,.18,2.87,.2)
  box(market,0x0d7389,0,.62,0,3.48,.93,1.1)
  box(market,0xe3fcff,0,1.14,0,3.65,.18,1.24)
  for(let i=-4;i<=4;i++)box(market,i%2?0xff542d:0xfff4d0,i*.47,2.98,0,.472,.34,1.8)
  sign(market,tr('РЫНОК','MARKET'),2.4,0,2.58,.91)
  const display=assets.perch.obj.clone()
  display.scale.setScalar(2.2);display.position.set(0,1.56,0);market.add(display)
  market.rotation.y=2.16
  const depot=new T.Group();scene.add(depot)
  depot.position.set(16.9,0,0);depot.rotation.y=-Math.PI/2
  for(const s of [-1,1]){
    box(depot,0x226a97,s*3.1,2.68,0,.45,5.45,7.56)
    box(depot,0xffac20,s*3,2.65,3.8,.65,5.3,.32)
    halo(depot,s*2.9,5.32,4,0xffc900,2)
  }
  box(depot,0x0e2b55,0,2.65,-3.68,6.52,5.3,.44)
  box(depot,0xf5ffff,0,5.58,0,7,.55,8.6)
  const gate=box(depot,0x0d638b,0,4.35,3.6,5.8,1.94,.18)
  sign(depot,tr('АНГАР','HANGAR'),2.75,0,5.44,4.36)
  const parked=assets.tractor.obj.clone()
  parked.rotation.y=Math.PI;parked.position.z=.2;parked.scale.setScalar(1.48)
  depot.add(parked)
  const oldRope=mesh(scene,new T.CylinderGeometry(1,1,1,7),0x212a43)
  const anchor=new T.Group()
  scene.add(anchor);anchor.position.set(2.72,0,-.8)
  box(anchor,0xff8114,0,.24,0,.94,.46,.74)
  box(anchor,0xffed62,0,.94,0,.15,1.47,.15)
  halo(anchor,0,1.61,0,0xffbd30,2.55)
  lake.walls.push([6.7,-5.7,2.68],[-7,5.6,2.33],[16.9,0,4.83])
  return (state,run)=>{
    const pulling=state.mode==='pull'
    const stage=pulling?state.stage:-1
    anchor.visible=pulling&&run.anchored
    gate.position.y=4.35+(stage<0?0:stage===0?Math.min(1.63,state.time*4):1.63)
    const supporting=stage===3
    parked.visible=stage<0||supporting
    depot.visible=stage<=0||state.mode==='free'
    oldRope.visible=supporting
    if(supporting){
      if(parked.parent!==scene)scene.add(parked)
      parked.position.set(6,0,0);parked.rotation.y=Math.PI/2
      segment(oldRope,parked.getObjectByName('tow_socket').getWorldPosition(new T.Vector3()),anchor.position,.047)
    }else if(parked.parent!==depot){
      depot.add(parked);parked.position.set(0,0,.2);parked.rotation.y=Math.PI
    }
    market.visible=workshop.visible=stage<1&&state.mode!=='base'
  }
}
