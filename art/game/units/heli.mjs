import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
export function create(){
 const p=node(null,'heli')
 box(p,red,0,0,0,2.725,2.555,4.679,.582)
 box(p,white,0,-.438,.652,2.853,1.113,4.733,.296)
 box(p,ink,0,-.702,1.98,2.432,.436,2.169,.17)
 glass(box(p,0x196992,0,.408,2.041,2.675,1.845,2.414,.483))
 box(p,red,0,-.624,2.62,2.687,.644,1.464,.248)
 box(p,red,0,.51,3.268,.095,1.45,.068,.02)
 box(p,red,0,1.279,1.599,2.37,.233,2.513,.062)
 for(let s of sides){
  box(p,0x21476b,1.369*s,.371,-.727,.102,1.099,1.465,.039)
  for(let z of [-1.159,1.037])bar(p,steel,[s*.797,-.981,z],[s*1.512,-1.912,z],.107)
  bar(p,white,[s*1.512,-1.899,-2.122],[s*1.512,-1.899,2.263],.129)
  bar(p,white,[s*1.512,-1.899,2.242],[s*1.512,-1.62,2.639],.126,.097)
  disk(p,black,s*.732,-.824,3.098,.277,.313)
  lit(disk(p,milk,s*.732,-.824,3.271,.206,.116),0xffe8b0,2.4)
  box(p,red,s*.711,1.25,-.528,.962,.793,2.509,.18)
  disk(p,ink,s*.711,1.295,-1.842,.305,.338)
 }
 bar(p,red,[0,0,-1.8],[0,1.212,-7.83],.633,.231,8)
 box(p,white,0,1.714,-7.604,.317,2.48,.828,.071,-.38)
 box(p,red,0,2.802,-8.009,.352,.451,.871,.026)
 box(p,white,0,.997,-6.549,3.426,.156,.576,.021)
 cyl(p,ink,0,1.77,0,.208,1.169)
 const rotor=node(p,'main_rotor',0,2.204,0),back=node(p,'tail_rotor',.29,1.599,-7.575)
 cyl(rotor,steel,0,0,0,.57,.285)
 for(let s of sides)for(let k=0;k<2;k++){
  let a=[0,0];a[k]=s*3.479
  box(rotor,ink,a[0],0,a[1],k?.519:6.495,.095,k?6.495:.519,0)
  box(rotor,yellow,a[0]*1.86,0,a[1]*1.86,k?.526:.595,.105,k?.595:.526,0)
 }
 for(let j=0;j<3;j++){
  let a=tau*j/3
  box(back,black,0,.591*Math.cos(a),.591*Math.sin(a),.113,1.262,.22,0,a)
 }
 cyl(back,orange,0,0,0,.203,.277,'x')
 cyl(p,ink,0,-1.328,0,.408,.38)
 tow(p,0,-1.679,0)
 p.animations=[new T.AnimationClip('hover',4,[rot(rotor,'y',9),rot(back,'x',15)])]
 return p
}
