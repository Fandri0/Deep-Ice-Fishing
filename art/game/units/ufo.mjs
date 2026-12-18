import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'ufo'),purple=0x9748f6
 cyl(p,ink,0,0,0,6.457,1.675,'y',24,8.304)
 cyl(p,purple,0,1.377,0,8.671,1.459,'y',24,4.668)
 ball(p,0x374178,0,1.915,0,4.732,3.901,4.732,20)
 glass(ball(p,0x6ef0ef,0,2.063,0,4.764,3.955,4.764,20))
 cyl(p,steel,0,-1.231,0,3.891,1.006,'y',20,6.744)
 const disc=node(p,'disc'),lower=node(p,'lens')
 lit(ring(disc,white,0,.703,0,8.71,.133,'y',tau,36),0xb31fff,2)
 ring(disc,silver,0,.319,0,8.329,.296,'y',tau,32)
 radial(18,(a,k)=>{
  box(disc,0x593aab,7.956*Math.sin(a),.263,7.956*Math.cos(a),2.428,1.081,1.89,.132,0,a)
  lit(box(disc,white,8.913*Math.sin(a),.236,8.913*Math.cos(a),1.659,.423,.116,.051,0,a),k%3?0xa853fc:0x02ffbb,1.82)
  cyl(lower,ink,5.467*Math.sin(a),-1.564,5.467*Math.cos(a),.557,.485,'y',8)
  lit(cyl(lower,mint,5.467*Math.sin(a),-1.817,5.467*Math.cos(a),.375,.12,'y',8),0x24ffad)
 })
 lit(ball(p,mint,0,-1.753,0,3.043,1.443,3.043),0x14ff82,1.55)
 for(let r of [3.392,4.063])lit(ring(lower,white,0,-1.958,0,r,.122,'y'),0x23ff98)
 node(p,'tow_socket',0,-2.591,0)
 p.animations=[new T.AnimationClip('levitate',4,[rot(disc,'y'),rot(lower,'y',-1)])];return p
}
