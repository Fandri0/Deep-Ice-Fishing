import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from './forms.mjs'
// Shoreline geometry and ice. The equipment is instanced from layout.json.
export function bay(){
 const p=node(null,'bay'),snow=0xeef8fc,ice=0x7bd1df,frost=0xc6f9ff
 let seed=337
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 const r=1.32,lines=node(p,'ice')
 const surface=new T.Shape([[-16,-12],[16,-12],[16,12],[-16,12]].map(v=>new T.Vector2(...v)))
 const hole=new T.Path();hole.absarc(0,-1,r,0,tau,true);surface.holes.push(hole)
 const geo=new T.ExtrudeGeometry(surface,{depth:.54,bevelEnabled:false,curveSegments:20})
 form(lines,geo,ice,0,-.54,0,-pi/2)
 const pool=node(p,'water',0,-.205,1)
 cyl(pool,0x093962,0,0,0,1.328,.01,'y',40)
 for(let j=0;j<3;j++){
  const m=ring(pool,j===1?0x1d6794:0x269ec1,0,.009,0,.82+j*.156,.014,'y',1.45+j*.76)
  m.rotation.order='YXZ';m.rotation.y=j*2.09
 }
 radial(24,(a,i)=>{
  const dist=1.409+rng()*.024,h=.077+.11*rng()
  box(lines,i%4===0?snow:i%3?0x89ffe3:frost,Math.sin(a)*dist,h*.28,1+Math.cos(a)*dist,.357,h,.21+rng()*.17,.022,0,a,0)
  if(i%3===0){
   for(let j=0;j<3;j++){
    const A=a+.36*rng(),d=1.66+.37*rng()
    cyl(lines,j===1?0xacf3fa:frost,Math.sin(A)*d,.011,1+Math.cos(A)*d,.03+rng()*.081,.053,'y',5)
   }
  }
 })
 for(let j=0;j<81;j++){
  let x=(rng()-.5)*30,z=(rng()-.5)*21
  if(Math.hypot(x,z-1)<3.1)continue
  const a=tau*rng()
  for(let k=0;k<3;k++){
   const angle=a+(k===1?.91:0),w=rng()*.76+.156
   const x2=x+w*Math.sin(angle),z2=z+w*Math.cos(angle)
   bar(lines,0xb4edf4,[x,.001,z],[x2,.001,z2],.012,k===2?.002:.014,4)
   x=x2;z=z2
  }
 }
 const shore=node(p,'coast')
 function tree(x,z,h){
  cyl(shore,0x784132,x,h*.19,z,h*.064,h*.41,'y',6)
  for(let i=0;i<3;i++){
   let y=h*(.367+i*.196),R=h*(.289-i*.049)
   cyl(shore,[0x12616a,0x19817c,0x25a48e][i],x,y,z,R,.429*h,'y',6,.014)
   cyl(shore,snow,x,y+.071*h,z,R*.917,.391*h,'y',6,0)
  }
 }
 function bank(x,z,h){
  const w=1.54+rng()*.82
  cyl(shore,0x639cbc,x,h*.48,z,w,h,'y',7,w*.87)
  cyl(shore,snow,x,h,z,w*.925,.453,'y',7,w*.84)
  if(rng()>.36){const start=shore.children.length;tree(x,z,2.32+2.83*rng());shore.children.slice(start).forEach(m=>m.position.y+=h+.165)}
 }
 for(let s of sides)for(let j=0;j<10;j++)bank(s*(14.5+.59*rng()),-10.5+j*2.37,.49+2.63*rng())
 for(let j=0;j<12;j++){
  const x=-13.5+2.45*j
  if(Math.abs(x)>4.02)bank(x,-11.66,1.79+rng()*2.64)
  bank(x,11.698,.38+.62*rng())
 }
 for(let s of sides)for(let j=0;j<7;j++){
  const x=s*((s<0&&j===0?11.75:9.96)+2.26*rng()),z=-8.37+j*2.86
  cyl(shore,snow,x,.013,z,1.92,.235,'y',7,1.626)
  tree(x,z,2.11+rng()*2.56)
 }
 for(let j=0;j<3;j++)tree(5+j*1.66,-7-j*.62,2.55+1.58*rng())
 const shed=node(p,'hangar',0,0,-9.346)
 box(shed,ink,0,2.07,-2.022,6.63,4.14,.304)
 for(let s of sides){
  box(shed,steel,3.091*s,2.068,0,.431,4.148,4.165)
  box(shed,navy,s*2.876,2.079,1.997,.918,4.161,.347)
  box(shed,yellow,s*2.414,2.021,2.177,.132,4.047,.103)
  for(let k=0;k<5;k++)box(shed,orange,s*2.871,.24+k*.532,2.186,.748,.22,.09,0,0,0,-s*.325)
  for(let k=0;k<3;k++)box(shed,snow,s*3.343,1.982,k*1.346-1.4,.105,1.104,.954,.018)
  box(shed,yellow,s*2.878,3.626,2.196,.527,.262,.142,.032)
 }
 box(shed,navy,0,4.244,0,7.1,.345,4.687,.062)
 box(shed,snow,0,4.508,0,7.151,.237,4.765,.097)
 const door=node(shed,'garage_door',0,4.038,1.969)
 for(let k=0;k<4;k++)box(door,k===3?yellow:steel,0,-.246-k*.494,0,4.829,.469,.18,.017)
 
 box(shed,navy,0,5.022,1.96,5.04,2.049,.476,.061)
 box(shed,snow,0,6.083,1.942,5.217,.159,.555,.032)
 box(shed,navy,0,5.117,2.275,1.137,1.137,.181,.042,0,0,pi/4)
 ring(shed,yellow,0,5.117,2.436,.438,.093)
 for(let s of sides)box(shed,snow,s*1.488,5.145,2.224,1.031,.152,.096)
 p.animations=[new T.AnimationClip('open',1.5,[new T.VectorKeyframeTrack('garage_door.scale',[0,1.5],[1,1,1,1,.075,1])])]
 node(p,'hole_socket',0,0,1);node(p,'spawn',-.94,0,3.62).rotation.y=pi-.366
 return p
}
export const layout=[
 ['workshop',-6,0,-1.89,.407],['trainer',4.51,0,.085,-.374],
 ['aquarium',-8.805,0,-7.796,0],['aquarium',-5.205,0,-7.796,0],
 ['tractor',0,0,-3.66,pi],['angler',-.94,0,3.62,pi-.366]
]
