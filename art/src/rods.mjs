import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from './forms.mjs'
export const names=['splinter','tide','tug','amethyst','zenith']
export function rod(i,custom){
 const p=node(null,custom?.id??names[i]),g=node(p,'grip')
 const [shaft,trim,reel,edge,R,L]=custom?.palette??[
 [0xd57c32,milk,orange,0xa5451d,.099,1.32],
 [0x184275,mint,teal,navy,.115,1.41],
 [0x314b60,yellow,yellow,ink,.142,1.48],
 [0x492a73,0xff9bf7,0x9e55ee,0x6235a8,.124,1.56],
 [white,0xffbb37,0x2478e4,0x14346b,.127,1.64]][i]
 const wrap=i===2?black:ink,z=.248,y=-R-.043,r=i===2?.048:.032
 disk(g,wrap,0,0,-.023,.039,.39,12)
 for(let a of [-.207,-.166,.13,.17])disk(g,a===-.166?trim:shaft,0,0,a,.042,.02)
 disk(g,trim,0,0,-.224,.031,.017)
 cyl(g,shaft,0,0,(L+.173)/2,r,L-.173,'z',12,.008)
 disk(g,edge,0,0,.248,r+.005,.116)
 for(let a of [.2,.298,.341])disk(g,trim,0,0,a,r+.009,.016)
 box(g,edge,0,y/2,.248,.055,-y,.065,.007)
 const spool=node(g,'reel',0,y,z),n=i===3?6:16
 cyl(spool,silver,0,0,0,R*.72,.109,'x')
 for(let s of sides){
  cyl(spool,edge,s*.049,0,0,R,.025,'x',n)
  cyl(spool,reel,s*.063,0,0,R*.87,.018,'x',n)
  cyl(spool,i===4?yellow:trim,s*.075,0,0,R*.36,.014,'x',12)
  if(i)radial(i===3?6:8,a=>cyl(spool,edge,s*.072,Math.cos(a)*R*.63,Math.sin(a)*R*.63,R*.105,.007,'x',8))
 }
 box(spool,edge,-.089,0,-R*.37,.013,.02,R*.81,.004)
 cyl(spool,ink,-.109,0,-R*.71,.019,.048,'x',10)
 cyl(spool,trim,-.134,0,-R*.71,.013,.004,'x')
 if(i===1)plate(g,teal,[[.19,.03],[.244,.116],[.31,.143],[.297,.089],[.397,.028]],0,.032).rotation.y=-pi/2
 if(i===2)for(const s of sides)bar(g,silver,[s*.037,.035,.19],[s*.021,.036,.617],.014,.009)
 if(i===3)for(let k=0;k<3;k++){
  const mesh=cyl(g,[0xb176ff,0xe893ff,0x875aff][k],0,.093-k*.019,.227+k*.086,.05-k*.006,.192-k*.04,'y',5,0)
  mesh.rotation.x=.3
 }
 if(i===4){
  const arc=ring(g,white,0,y,z,.153,.017,'x',pi*1.6)
  arc.rotation.order='YXZ';arc.rotation.x=pi*.29
  for(let k=0;k<2;k++){
   const a=ring(g,trim,0,.006,.423+.138*k,.09-k*.016,.012,'z',pi)
   a.rotation.x=.48
   disk(g,0x2478e4,0,0,.426+.138*k,.038,.045)
  }
 }
 for(let k=0;k<4;k++){
  const pos=.47+(L-.47)*k/3,rr=.035-k*.004,dy=-rr-.031+k*.004
  disk(g,trim,0,0,pos,r-(r-.008)*(pos-.173)/(L-.173)+.006,.031)
  box(g,edge,0,(dy+rr)/2,pos,.015,-dy-rr+.007,.017,.002)
  ring(g,i===4?trim:steel,0,dy,pos,rr,.006,'z',tau,12)
  if(k===3)node(g,'tip',0,dy,pos)
 }
 p.animations=[spin('wind',spool)];return p
}
export function hook(){
 const p=node(null,'hook')
 node(p,'line_socket')
 ring(p,yellow,0,0,0,.026,.008)
 tube(p,gold,[[0,-.024,0],[0,-.13,0],[.014,-.172,0],[.052,-.187,0],[.091,-.16,0],[.093,-.127,0]],.011,18)
 bar(p,yellow,[.093,-.131,0],[.079,-.077,0],.014,0)
 bar(p,yellow,[.088,-.112,0],[.064,-.135,0],.01,0)
 for(let k=0;k<3;k++)cyl(p,k===1?milk:orange,0,-.037-.012*k,0,.016,.012)
 return p
}
