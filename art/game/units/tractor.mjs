import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'
import {red,glass,lit,tow,wheel,panel,rot,keys,studs} from './parts.mjs'
import {tractor} from '../../src/tractor.mjs'
export function create(){
 const n=tractor()
 for(const m of n.children){
  if(!m.isMesh)continue
  const c=m.material.color.getHex(),y=m.position.y
  if([yellow,0xf79913,milk].includes(c)&&y>2.69&&y<2.86)m.material.color.setHex(white)
  else if([yellow,0xf79913].includes(c)&&y<2.65)m.material.color.setHex(c===yellow?red:0xb81231)
 }
 glass(box(n,0x56c9ef,0,2.045,-.613,1.054,1.201,1.071,.025))
 box(n,red,0,1.34,-1.19,1.2,.28,.14,.03)
 for(const s of sides){
  box(n,red,s*.54,2.01,-1.179,.128,1.28,.134,.01)
  box(n,red,s*.55,1.46,-.591,.153,.31,1.15,.017)
  lit(disk(n,white,s*.478,1.337,1.818,.094,.033),0xffd357)
  lit(disk(n,orange,s*.932,1.683,-1.58,.067,.038),red)
  studs(n,red,s*.92,1.76,-.87,3,5)
  bar(n,black,[s*.5,2.37,-.15],[s*.83,2.45,-.15],.03)
  box(n,ink,s*.82,2.36,-.145,.15,.262,.084,.015)
 }
 cyl(n,ink,.387,1.985,.662,.079,.789)
 cyl(n,steel,.387,1.812,.662,.096,.42)
 cyl(n,black,.387,2.42,.662,.108,.08)
 studs(n,white,0,2.87,-.58,4,4)
 n.animations=[new T.AnimationClip('pull',4,[...n.children.filter(m=>m.name.startsWith('wheel_')).map(o=>rot(o,'x',o.name.includes('rear')?4:6)),rot(n.getObjectByName('winch'),'x',5)])]
 return n
}
