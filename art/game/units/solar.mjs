import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'solar'),tracks=[]
 const core=node(p,'sun')
 lit(form(core,new T.IcosahedronGeometry(5.36,1),0xffad11),0xff6500,1.69)
 radial(16,(a,k)=>{
  const r=5.366
  lit(box(core,0xffc61e,r*Math.sin(a),r*Math.cos(a),0,.676,k%2?1.237:2.064,1.08,0,0,0,-a),0xff8d00,1.962)
 })
 for(let k=0;k<3;k++){
  const n=node(p,'orbit_'+k)
  ring(n,k===1?0xff7914:yellow,0,0,0,6.447+k*1.347,.377,'z',tau,36)
  lit(ring(n,white,0,0,0,6.781+k*1.347,.093,'z',tau,36),0xffbf17,2)
  tracks.push(rot(n,['x','y','z'][k],k===1?-1:1))
 }
 const rim=node(p,'mirrors')
 ring(rim,gold,0,0,0,10.142,.585,'z',tau,40)
 radial(12,(a,k)=>{
  const hub=node(rim,'pivot_'+k,10.05*Math.sin(a),10.05*Math.cos(a),0)
  hub.rotation.z=-a
  box(hub,yellow,0,1.476,0,.867,3.24,1.169)
  disk(hub,ink,0,0,.378,.962,1.056,10)
  lit(disk(hub,milk,0,0,.966,.51,.26,10),0xffda27)
  const leaf=node(hub,'mirror_'+k,0,1.712,0),sub=node(leaf,'cells_'+k,0,3.387,0)
  sub.rotation.z=pi/2
  panel(sub,6.661,4.016)
  for(let s of sides)box(leaf,yellow,s*2.124,3.379,0,.27,6.94,.515,0)
  tracks.push(...motion('deploy',4,[[leaf,[1.25,.18,.115,.18,.115].map(x=>[x,0,0])]]).tracks)
 })
 node(p,'tow_socket',0,-2,0)
 p.animations=[new T.AnimationClip('ignite',4,[...tracks,rot(core,'z'),rot(rim,'z',.083333)])];return p
}
