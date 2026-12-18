import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'orbit'),tracks=[]
 cyl(p,white,0,0,0,2.011,9.189,'x',12)
 for(const s of sides){
  for(let k=0;k<3;k++)cyl(p,k===2?yellow:navy,s*(1.856+k*1.141),0,0,2.137,.376,'x',12)
  cyl(p,steel,s*10,0,0,.716,12,'x',8)
  const wing=node(p,s>0?'array_L':'array_R',s*11,0,0)
  for(let k of sides){
   const a=node(wing,'cells'+s+'_'+k,0,k*2.682,0)
   panel(a,11.753,4.742)
   box(p,ink,s*3.337,0,k*2.28,1.793,1.792,2.421,.157)
   disk(p,silver,s*3.339,0,k*3.665,.784,.644,12)
   lit(disk(p,0x86eeff,s*3.339,0,k*4.01,.546,.184),0x08aeff,2.3)
   lit(cyl(p,white,s*3.337,-1.632,k*2.896,.033,1.979,'y',8,.514),0x11acff)
  }
  tracks.push(...motion('track',4,[[wing,[.18,.56,.18,-.21,.18].map(a=>[a,0,0])]]).tracks)
 }
 cyl(p,white,0,0,0,1.669,8,'y',12)
 const dial=node(p,'ring')
 for(let y of [-3,2.392]){
  ring(dial,steel,0,y,0,3.103,.336,'y')
  radial(6,a=>box(dial,orange,1.96*Math.sin(a),y,1.96*Math.cos(a),.368,.317,2.385,0,0,a))
 }
 cyl(p,navy,0,-4,0,2.068,1.037,'y',12)
 lit(cyl(p,white,0,-4.664,0,1.65,.356,'y',12),0x17bcff)
 cyl(p,steel,0,4.56,0,1.307,1.129)
 cyl(p,white,0,5.926,0,.682,1.62,'y',12,3.355)
 bar(p,ink,[0,5.029,0],[0,7.955,0],.146)
 ball(p,orange,0,8,0,.343)
 node(p,'tow_socket',0,-4.79,0)
 p.animations=[new T.AnimationClip('orbit',4,[...tracks,rot(dial,'y')])];return p
}
