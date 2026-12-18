import {T,V,pi,sides,node,form,box,cyl,disk,ring,ball,bar,tube,plate,motion} from './forms.mjs'
import {hairstyle} from './hair.mjs'
const skin=0xc7c9c8,jacket=0x1c1d22,seam=0x101116,denim=0x171e20,sole=0xbfc2c3

function face(head){
 const points=[[0,2],[56,2],[68,7],[81,22],[85,31],[85,163],[81,171],[67,185],[0,185]]
 const geo=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),32)
 form(head,geo,skin)
 for(const s of sides)ball(head,0x111118,19*s,130,82.6,5.8,13.4,2.4)
 const smile=[]
 for(let i=-6;i<=6;i++){
  const x=i*5.35
  smile.push([x,34+31*(i/6)**2,Math.sqrt(85*85-x*x)])
 }
 tube(head,seam,smile,3.15,20)
 for(let i of [0,12])ball(head,seam,...smile[i],3.16,3.16,3.16,8)
 hairstyle(head)
}

function motorcycle(chest){
 // Raised silhouette just above the shirt, clipped at the edges of the jacket.
 const ink=0x0a1621,metal=0x17324b,z=76
 const line=(x,y,u,v,w,c=ink)=>bar(chest,c,[x,y,z],[u,v,z],w,w,6)
 for(let [x,y,r] of [[-31,144,15],[30,130,17]]){
  ring(chest,ink,x,y,z,r,3,'z',pi*2,14)
  disk(chest,ink,x,y,z,4,2,8)
  for(let i=0;i<4;i++){
   const dx=Math.cos(i*pi/4)*r,dy=Math.sin(i*pi/4)*r
   line(x-dx,y-dy,x+dx,y+dy,.91,metal)
  }
 }
 line(-31,144,0,139,2.3);line(-31,144,-10,169,2.1)
 line(31,129,16,182,3);line(23,126,12,177,1.7)
 line(16,182,24,198,2);line(18,183,-2,196,2)
 line(-2,196,-15,196,2.6);line(-6,141,-9,121,1.6)
 line(-40,190,-18,181,4)
 plate(chest,ink,[[-45,196],[-24,190],[-17,184],[-8,185],[1,192],[15,192],[20,174],[5,161],[1,143],[-11,137],[-23,163],[-43,171]],z,1,.6)
 disk(chest,ink,23,179,z,6,2,9);disk(chest,metal,25,180,z+2,3,1,9)
 disk(chest,metal,-8,151,z+2,8,1,9)
 for(let i=0;i<3;i++)line(-16,162+i*4,0,158+i*4,1,metal).position.z+=2
}
function clothes(chest){
 // Body coordinates start at the belt, 652 px from the top of the reference.
 plate(chest,jacket,[[-115,5],[-112,96],[-131,119],[-132,223],[-127,256],[-90,265],[-42,269],[42,269],[90,265],[127,256],[132,223],[131,119],[112,96],[115,5]],0,116,6)
 box(chest,0x115390,0,137,65,103,273,16,3)
 plate(chest,0x9e2720,[[-45,273],[45,273],[37,262],[24,253],[12,249],[-10,249],[-25,253],[-39,263]],74,1,1)
 motorcycle(chest)
 for(const s of sides){
  const side=(pts,c,z,depth,b)=>plate(chest,c,pts.map(([x,y])=>[s*x,y]),z,depth,b)
  side([[47,3],[116,3],[116,39],[112,106],[130,119],[130,229],[126,257],[87,267],[46,270]],jacket,66,14,3)
  side([[43,2],[54,2],[53,177],[47,241]],seam,76,2,1)
  side([[45,270],[85,269],[72,229],[57,214]],0x14161b,77,3,1)
  side([[54,107],[111,107],[126,114],[54,114]],0x18191e,77,1,.5)
 }
 cyl(chest,skin,0,276,0,54,20)
}
function armParts(arm,s){
 const taper=(top,bottom,wt,wb,c)=>{
  const o=plate(arm,c,[[-wt,top],[wt,top],[wb,bottom],[-wb,bottom]],0,105,4)
  return o
 }
 taper(6,-111,42,43,jacket)
 taper(-117,-204,43,45,skin)
 cyl(arm,0xb6b9b9,0,-211,0,32,15,'y',12)
 const hand=node(arm,s<0?'hand_R':'hand_L',s*4,-257,0)
 hand.rotation.z=-s*.64
 const outer=[[-24,-43],[-39,-29],[-49,-11],[-49,10],[-42,27],[-27,40],[-12,44],[14,44],[29,38],[43,23],[48,4],[46,-13],[37,-28],[29,-34],[23,-33],[22,-27],[25,-13],[25,15],[-24,15],[-24,-17],[-18,-36],[-20,-42]]
 plate(hand,skin,outer.map(([x,y])=>[-s*x,y]),0,49,3)
 if(s<0){
  const socket=node(hand,'rod_socket',0,-4,0)
  socket.quaternion.setFromEuler(new T.Euler(0,0,-.333)).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),.27))
 }
}
function legParts(leg,s){
 plate(leg,denim,[[-51,9],[51,9],[51,-75],[48,-84],[48,-235],[-48,-235],[-48,-84],[-51,-75]],0,107,3)
 box(leg,0x202a2c,0,-203,0,103,6,114,1)
 box(leg,0x202528,s*49,-117,0,4,224,8,1)
 const foot=node(leg,'shoe_'+(s<0?'R':'L'),0,-241,0)
 foot.rotation.z=-s*.103
 leg=node(foot,'sole_'+(s<0?'R':'L'),0,241,0)
 box(leg,0x131519,0,-241,5,101,61,125,8)
 ball(leg,0xd8dcdd,0,-258,59,50,32,48,18)
 const shoe=(c,y,h,r,z)=>{
  const m=cyl(leg,c,0,y,z,r,h,'y',24)
  m.geometry.scale(1,1,1.024)
 }
 box(leg,sole,0,-281,5,102,18,121,4)
 shoe(sole,-281,18,51,55)
 for(let k=-8;k<=8;k++){
  const a=k*.17
  cyl(leg,0xb4b8bb,Math.sin(a)*50.6,-281,55+Math.cos(a)*51.8,1.5,14,'y',5)
 }
}
export function angler(){
 const root=node(null,'angler'),chest=node(root,'torso',0,292,0),head=node(chest,'head',0,277,0)
 face(head);clothes(chest)
 const arms=[],legs=[]
 for(let s of sides){
  const suffix=s<0?'R':'L'
  const arm=node(chest,'arm_'+suffix,s*137,247,0)
  arm.rotation.z=s*.307
  armParts(arm,s);arms.push(arm)
  const leg=node(root,'leg_'+suffix,s*58,291,0)
  leg.rotation.z=s*.103
  legParts(leg,s);legs.push(leg)
 }
 // Bake the conversion to metres so attached rods inherit unit scale.
 const bounds=new T.Box3().setFromObject(root,true)
 const unit=1.8/(bounds.max.y-bounds.min.y)
 for(const c of root.children)c.position.y-=bounds.min.y
 root.traverse(o=>{
  o.position.multiplyScalar(unit)
  if(o.isMesh)o.geometry.scale(unit,unit,unit)
 })
 const armKeys=(i,xs)=>[arms[i],xs.map(x=>[x,0,i?.307:-.307])]
 const walk=motion('walk',.85,[
  ...legs.map((leg,i)=>[leg,[.46,-.46,.46].map(x=>[i?-x:x,0,i?.103:-.103])]),
  armKeys(0,[-.78,-.28,-.78]),armKeys(1,[.36,-.36,.36])])
 const pull=motion('pull',.85,[armKeys(0,[-.53,-.42,-1.47,-1.31,-.85,-.53]),armKeys(1,[0,-.17,-.91,-.86,-.4,0]),[chest,[[0,0,0],[.105,0,0],[-.165,0,0],[-.123,0,0],[0,0,0]]]])
 const look=[head,[[0,0,0],[.01,-.07,0],[.025,-.04,0],[0,0,0]]]
 const idle=motion('idle',3.6,[look,armKeys(0,[0,-.022,0]),armKeys(1,[0,.022,0])])
 const hold=motion('hold',3.6,[look,armKeys(0,[-.53,-.566,-.53])])
 root.animations=[idle,walk,pull,hold]
 return root
}
