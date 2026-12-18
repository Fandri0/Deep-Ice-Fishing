import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'jet'),tracks=[],blue=0x1767bf
 cyl(p,white,0,0,-1,1.355,8,'z',8,1.05)
 cyl(p,blue,0,0,4.985,1.056,4,'z',8,.129)
 box(p,0x10294e,0,1.002,2.145,1.582,1.159,3.871,.537,.164)
 box(p,0x23bff6,0,1.384,2.542,1.496,.385,2.487,.105,.198)
 for(let s of sides){
  const wing=plate(p,blue,[[0,-2.544],[s*8.5,3.389],[s*8.609,5.09],[s*1.41,3.639],[0,3.518]],0,.356,.049)
  wing.rotation.x=-pi/2
  box(p,orange,s*8.421,.266,-4.013,.275,.897,1.963,.051)
  box(p,blue,s*1.263,1.573,-4.824,.291,3.55,1.921,.044,-.546,0,-s*.27)
  box(p,orange,s*1.638,2.936,-5.579,.314,.45,1.886,.024,-.546,0,-s*.27)
  const x=s*3.485
  cyl(p,white,x,-.758,-1.899,1.042,4.817,'z',12)
  disk(p,ink,x,-.758,.569,.844,.233)
  disk(p,steel,x,-.758,.736,.307,.248)
  disk(p,ink,x,-.758,-4.526,.95,.548)
  lit(ring(p,0x2ba9ff,x,-.758,-4.845,.717,.127),0x16cfff,2.5)
  const flame=node(p,s>0?'plume_L':'plume_R',x,-.758,-4.835)
  lit(cyl(flame,0x067fff,0,0,-1.945,.015,3.91,'z',9,.71),0x008aff,2)
  lit(cyl(flame,0x87faff,0,0,-1.105,.03,2.235,'z',9,.778),0x54ffff,2)
  tracks.push(keys(flame,'scale',Array.from({length:41},(_,j)=>[1,1,j%2?.68:1])))
  const hinge=node(p,s>0?'hitch_L':'hitch_R',s*.89,-.644,0)
  box(hinge,ink,0,-.824,0,.291,1.747,.442)
  cyl(hinge,yellow,0,-1.654,0,.305,.433,'x')
  tracks.push(...motion('drop',4,[[hinge,[1.22,0,0,0,0].map(x=>[x,0,0])]]).tracks)
 }
 const axle=node(p,'hitch',0,-2.278,0)
 cyl(axle,steel,0,0,0,.16,1.967,'x')
 tow(axle,0,-.225,0)
 tracks.push(keys(axle,'position',[1.22,0,0,0,0].map(x=>[0,-.644-1.654*Math.cos(x),-1.654*Math.sin(x)])))
 p.animations=[new T.AnimationClip('afterburner',4,tracks)]
 return p
}
