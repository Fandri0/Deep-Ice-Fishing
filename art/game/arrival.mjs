import * as T from 'three'
import {stages} from './catalog.mjs'
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const hookPos=o=>o.getWorldPosition(V())
const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
export function arrival({state,unit,solarGlow,fx,camera,shot,paired=false},dt){
 let deploy
 const j=state.stage,[id,label,scale,x,y,size]=stages[j],u=unit.obj,tm=state.time
 const approach=ease(0,2.05,tm),fly=j>=3
 deploy=ease(j===2?2.57:1.54,j===2?3.96:2.47,tm)
 const pulse=.5+.5*Math.sin(tm*6)
 u.position.set(x+(1-approach)*(fly?size*.966:11),y+(fly?Math.sin(tm*1.9)*.348+deploy*pulse*.244:0),fly?-(1-approach)*size*.64:0)
 u.rotation.set(0,fly?[-.47,-.65,-.39,-.12,-.16,-.13][j-3]:pi/2,0)
 if(paired&&j===1){u.position.x*=-1;u.rotation.y=-pi/2}
 if(j===4){u.position.x+=2.19*Math.sin(tm*.852);u.rotation.z=.116*Math.sin(tm*1.71)}
 if(j===5)u.position.y+=Math.sin(tm*4.72)*.549
 if(j<2)u.position.x+=deploy*.161*pulse
 if([2,4,8].includes(j))unit.mixer.setTime(Math.min(3.996,tm))
 else unit.mixer.update(dt)
 if(j===4||j===8){
  if(j===4)for(const n of ['plume_L','plume_R'])u.getObjectByName(n).scale.z=.844+.269*Math.sin(tm*42)
  else {
   solarGlow.scale.setScalar(24+Math.sin(tm*4)*2.28)
   u.getObjectByName('sun').rotation.z=tm*.812
   for(let i=0;i<3;i++)u.getObjectByName('orbit_'+i).rotation[['x','y','z'][i]]=tm*(i===1?-1.47:1.622)
   u.getObjectByName('mirrors').rotation.z=tm*.146
  }
 }
 if(j===2){
  const hook=u.getObjectByName('hook'),p=hookPos(u.getObjectByName('pulley'))
  const drop=1.032+deploy*(p.y-2.436-pulse*.557)
  hook.position.copy(u.worldToLocal(p.clone().add(V(0,-drop,0))))
  fx.hoist(p,hookPos(hook),0,.054)
 }
 const end=hookPos(u.getObjectByName('tow_socket'))
 if(j<6&&deploy>0){
  const top=end.clone().lerp(V(0,.096,0),deploy)
  fx.rope(end,top,(1-deploy)*.612+deploy*(.044+pulse*.121),.044+.012*j)
 }
 const compact=camera.aspect<1
 if(state.inspect){
  const center=u.position.clone()
  if(!fly)center.y=j===2?3.856:2.441
  if(j===2)center.x-=3.11
  shot(center,j<3?.951:.639,.306,Math.max([9.546,13.44,19.91,15.23,19.57,28.21,29.54,40.14,78.762][j],[8,11,14,17,22,32,34,57,55][j]*1.112/camera.aspect))
 }else if(paired){
  // The truck approaches from the left, the crane from the right.
  const distance=Math.max([0,17,22,25][j],[0,24,26,21][j]/camera.aspect)
  shot(V(j===1?-1:j===2?-.4:2.7,j===1?2.36:5.63,0),.143,j===3?.34:.27,distance)
 }else if(!fly){
  const cx=j===2?4.865:x*.661,cy=j===2?5.516:2.12
  shot(V(cx,cy,0),.484,.224,Math.max([12,15.9,21.3][j],[10.84,13.947,15.985][j]/camera.aspect))
 }else{
  const cy=[0,0,0,6.321,8.404,11.478,15.08,21.186,30.73][j]
  const w=[0,0,0,16,22,31,32,57,52][j]
  const dist=Math.max([0,0,0,21.7,27.1,38.592,47.642,66.87,94.387][j]*(compact?.91:1),w*(compact?1.173:.659)/camera.aspect)
  shot(V(0,cy,0),.239,j===5?.144:j>=6?.014:.096,dist)
 }
 return {end,deploy}
}
