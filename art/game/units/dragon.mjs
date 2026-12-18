import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'dragon'),ice=0x42c6ec,blue=0x2673c5,tracks=[]
 box(p,blue,0,0,0,2.835,2.666,5.246,.462)
 box(p,0xb3efff,0,-.867,.456,2.454,1.315,4.576,.331)
 for(let k=0;k<5;k++)cyl(p,mint,0,1.717,-2+k*.916,.496,1.419,'y',4,.012).rotation.x=-.46
 bar(p,ice,[0,0,1.723],[0,2.478,4.179],1.22,.825,8)
 const head=node(p,'head',0,2.475,4.233)
 box(head,ice,0,0,.611,2.683,2.024,2.766,.314)
 box(head,0x75e5f8,0,-.301,2.132,2.317,.942,2.056,.178)
 box(head,navy,0,-.912,2.027,2.11,.329,1.763,.065)
 box(head,white,0,-1.17,1.814,2.209,.329,2.273,.103)
 tracks.push(...motion('nod',4,[[head,[.242,.457,.242,.457,.242].map(a=>[a,0,0])]]).tracks)
 for(let s of sides){
  bar(head,0xb3f9ff,[s*.884,.688,.09],[s*1.687,2.46,-1.437],.421,0,5)
  bar(head,blue,[s*1.02,.177,0],[s*2.489,.626,-1.017],.44,0,4)
  box(head,ink,s*1.07,.343,1.898,.665,.666,.455,.095)
  lit(box(head,white,s*1.134,.369,2.09,.431,.369,.146,.03),0x13efff,2.6)
  box(head,blue,s*1.081,.711,1.92,.944,.284,.753,.064,0,0,s*.297)
  box(head,navy,s*.591,.161,2.733,.284,.136,.375)
  for(let j=0;j<3;j++)cyl(head,white,s*1.011,-.955,2.727-j*.54,0,.55,'y',4,.173)
  const w=node(p,s>0?'wing_L':'wing_R',s*1.072,.812,.642)
  const P=[[0,-1],[3.34,-3.014],[9.746,-1.614],[7.472,.833],[7.913,3.436],[5.065,2.717],[4.32,4.924],[2.93,3.486],[.549,3.981]]
  const wing=plate(w,ice,P.map(([x,y])=>[s*x,y]),0,.191,.026)
  wing.rotation.x=-pi/2
  const joint=[s*3.34,0,3.014]
  bar(w,blue,[0,0,0],joint,.41,.299,6)
  for(let j of [2,4,6,8])bar(w,blue,joint,[s*P[j][0],0,-P[j][1]],.275,.089,6)
  bar(w,white,joint,[s*4.61,.092,4.134],.333,0,5)
  const arm=node(p,s>0?'claw_L':'claw_R',s*1.13,-.459,1.531)
  bar(arm,ice,[0,0,0],[s*.271,-1.37,.444],.493,.419,6)
  bar(arm,blue,[s*.271,-1.37,.444],[-s*.873,-2.183,1.011],.417,.346,6)
  for(let j=0;j<3;j++)bar(arm,white,[-s*.726,-2.177,.717+.302*j],[-s*1.199,-2.637,.81+.302*j],.186,0,5)
  box(p,ice,s*1.24,-1.223,-1.949,1.037,1.569,1.165,.182,.54)
  box(p,blue,s*1.24,-1.853,-2.733,.764,.703,1.45,.122)
  for(let j=-1;j<=1;j++)bar(p,white,[s*1.24+j*.23,-2,-2.959],[s*1.24+j*.23,-2.4,-3.895],.17,0,4)
  const waves=Array.from({length:25},(_,k)=>Math.sin(k*pi/4))
  tracks.push(...motion('flight',4,[[w,waves.map(a=>[0,0,s*(.138+.526*a)])],[arm,waves.map(a=>[a*.074,0,0])]]).tracks)
 }
 tow(p,0,-2.983,2.557)
 let tail=p
 for(let k=0;k<7;k++){
  tail=node(tail,'tail_'+k,0,0,k===0?-2.081:-1.294)
  const r=1.152-.141*k
  cyl(tail,ice,0,0,-.664,r-.119,1.556,'z',7,r)
  cyl(tail,white,0,r,-.88,r*.415,r*.984,'y',4,0)
  tracks.push(...motion('wave',4,[[tail,Array.from({length:17},(_,j)=>[.109,.178*Math.sin(j*pi/4-k*.58),0])]]).tracks)
 }
 p.animations=[new T.AnimationClip('flight',4,tracks)];return p
}
