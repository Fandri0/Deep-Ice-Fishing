import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'crane'),tracks=[]
 box(p,ink,0,1.031,0,2.9,.769,8.372,.042)
 box(p,yellow,0,1.593,0,3.395,.37,8.552,.047)
 for(const s of sides){
  for(const [j,z] of [-3.332,-1.978,-.623,1.794,3.19].entries()){
   const w=wheel(p,s*1.456,.644,z,.636,j+(s>0?'L':'R'))
   tracks.push(rot(w,'x',1,1.2))
  }
  for(const z of [-2.616,2.64]){
   const n=node(p,'support_'+(s>0?'L':'R')+(z>0?'F':'B'),s*1.647,1.194,z)
   box(n,ink,-s*1.119,0,0,2.32,.4,.39,0)
   box(n,yellow,0,0,0,.558,.795,.568,.031)
   cyl(n,silver,0,-.591,0,.127,.782)
   cyl(n,ink,0,-1.036,0,.416,.248)
   for(let k=0;k<3;k++)box(n,black,-s*(k*.382+.59),0,.205,.131,.394,.032,0,0,0,.25)
   tracks.push(keys(n,'position',[1.73,3.38,3.38,3.38,3.38].map(x=>[s*x,1.194,z])))
  }
  box(p,ink,s*1.52,2.683,3.088,.085,1.188,1.665)
  box(p,0x227297,s*1.568,2.681,3.088,.039,.816,1.44)
  lit(disk(p,white,s*1.162,1.942,4.288,.184,.102),yellow)
 }
 box(p,yellow,0,2.475,3.132,3,1.671,2.19,.103)
 box(p,0x214568,0,2.676,4.211,2.827,1.021,.1)
 box(p,ink,0,2.676,4.28,.12,1.016,.061)
 box(p,yellow,0,3.315,3.136,3.103,.178,2.314)
 cyl(p,black,0,1.925,-.924,1.363,.325)
 box(p,yellow,0,2.347,-.917,2.975,.591,3.965,.07)
 box(p,ink,1.01,3.323,-1.934,1.35,1.731,1.956,.089)
 box(p,0x4495b0,1.094,3.552,-1.994,1.346,1.067,1.954,.035)
 box(p,yellow,1.012,4.167,-1.936,1.563,.215,2.181,.031)
 box(p,yellow,1.033,2.832,-1.913,1.497,.525,2.127,.04)
 const arm=node(p,'boom',-.45,2.899,-.166)
 box(arm,ink,0,0,-2.33,1.145,1.156,5.379,.068)
 box(arm,yellow,0,.025,-2.337,1.185,.906,5.186,.043)
 for(let k=0;k<5;k++)for(let s of sides)box(arm,black,s*.6,.04,-3.22-k*.341,.033,.782,.146,0,.369)
 const ext=node(arm,'extension',0,0,-4.37)
 box(ext,silver,0,0,-2.74,.801,.802,5.729,.042)
 box(ext,ink,0,0,-5.563,1.033,1.137,.725)
 cyl(ext,yellow,0,0,-5.512,.433,1.249,'x',10)
 node(ext,'pulley',0,0,-5.796)
 const hook=node(p,'hook',-.45,3,-8)
 box(hook,yellow,0,.157,0,.616,.617,.562,.044)
 ring(hook,ink,0,-.278,0,.232,.083,'x',pi*1.72)
 tow(hook,0,-.585,0)
 tracks.push(...motion('tilt',4,[[arm,[.16,.69,.87,.87,.87].map(a=>[a,0,0])]]).tracks,
 keys(ext,'position',[-.11,-2,-5.267,-5.267,-5.267].map(z=>[0,0,z])))
 p.animations=[new T.AnimationClip('deploy',4,tracks)]
 return p
}
