import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'hauler'),body=0x08d1cb,trim=0x008995,tracks=[]
 box(p,ink,0,1.17,0,2.37,.48,5.92,.06)
 for(let s of sides){
  for(let [i,z] of [-2.06,-.27,2.04].entries()){
   const n=wheel(p,s*1.47,.885,z,.756,i+(s>0?'L':'R'))
   tracks.push(rot(n,'x',4))
   cyl(p,steel,0,.83,z,.158,2.71,'x',10)
   bar(p,silver,[s*1.19,.85,z],[s*1.04,1.98,z+.35],.085)
   for(let k=0;k<6;k++)ring(p,yellow,s*1.126,1.36+.074*k,z+.162,.13,.022,'y',tau,8)
  }
  box(p,trim,s*1.49,1.866,.012,.899,.172,5.91,.042)
  box(p,body,s*1.49,1.967,.012,.901,.11,5.91,.02)
  box(p,black,s*1.654,2.117,-1.57,.183,.27,2.636,.01)
  for(let z of [-2.68,-1.48,-.4])box(p,ink,s*1.638,2.415,z,.143,.551,.17,.01)
  cyl(p,ink,s*1.219,2.797,-.462,.13,1.693)
  cyl(p,silver,s*1.219,3.542,-.462,.171,.24)
  box(p,ink,s*1.161,2.811,1.828,.137,1.412,.154,.02)
  box(p,ink,s*1.161,2.833,-.112,.151,1.55,.154,.02)
  box(p,body,s*1.266,2.146,1.049,.18,.56,1.789,.025)
  lit(disk(p,milk,s*.953,2.31,2.965,.149,.077),0xffe09d)
 }
 box(p,body,0,2.174,.385,2.477,.76,4.469,.059)
 box(p,body,0,2.211,2.308,2.697,.712,1.208,.093)
 box(p,0x10324b,0,2.957,.853,2.213,.971,2.086,.077)
 for(let s of sides)box(p,0x3691ad,.537*s,2.982,1.916,.992,.767,.052,.02)
 box(p,body,0,3.548,.862,2.668,.209,2.46,.054)
 studs(p,trim,0,3.67,1.01,7,5,.32)
 for(let i=-2;i<=2;i++)lit(disk(p,milk,i*.407,3.713,2.048,.127,.13,10),0xffdd8b)
 box(p,black,0,2.253,2.923,1.348,.569,.105,.01)
 for(let j=-3;j<=3;j++)box(p,silver,j*.169,2.251,2.985,.059,.46,.039,0)
 for(let y of [1.34,1.82,2.67])box(p,ink,0,y,3.133,3.678,.18,.205,.028)
 for(let s of sides)box(p,ink,s*1.441,2,3.127,.163,1.497,.195,.02)
 const win=node(p,'winch',0,2.134,-2.467)
 cyl(win,steel,0,0,0,.525,2,'x')
 for(let k=-6;k<=6;k++)ring(win,0x354863,k*.135,0,0,.52,.075,'x',tau,12)
 for(let s of sides){
  box(p,trim,1.145*s,2.076,-2.436,.202,1.575,1.219,.039)
  cyl(win,yellow,.971*s,0,0,.697,.119,'x')
 }
 tracks.push(rot(win,'x',3))
 box(p,steel,0,1.845,-3.041,.42,.26,.37)
 tow(p,0,1.829,-3.343)
 p.animations=[new T.AnimationClip('pull',4,tracks)];return p
}
