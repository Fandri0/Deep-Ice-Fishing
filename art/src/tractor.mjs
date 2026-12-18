import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from './forms.mjs'
export function tractor(){
 const p=node(null,'tractor'),wheels=[]
 const amber=0xf79913,tire=0x1a2536,tread=0x293b50
 box(p,ink,0,.594,0,1.04,.33,2.75,.071)
 box(p,navy,0,.794,-.435,1.293,.165,1.79,.045)
 for(let rear of [true,false]){
  const z=rear?-.85:1.04,r=rear?.79:.494,w=rear?.518:.362
  cyl(p,steel,0,r,z,.145,1.93,'x',12)
  for(let s of sides){
   const f=node(p,'wheel_'+(rear?'rear':'front')+(s<0?'_R':'_L'),s*(rear?.948:.839),r,z)
   wheels.push([f,rear?tau:tau*1.5])
   cyl(f,tire,0,0,0,r*.926,w,'x',24)
   for(let side of sides){
    cyl(f,tire,side*w*.507,0,0,r*.836,w*.104,'x',24)
    cyl(f,black,side*w*.56,0,0,r*.64,.028,'x',20)
    cyl(f,amber,side*w*.57,0,0,r*.59,.039,'x',20)
    cyl(f,yellow,side*w*.59,0,0,r*.467,.06,'x',16)
    cyl(f,steel,side*w*.656,0,0,r*.231,.06,'x',12)
    cyl(f,ink,side*w*.695,0,0,r*.161,.051,'x',10)
   }
   radial(6,a=>cyl(f,ink,s*w*.664,r*.34*Math.sin(a),r*.34*Math.cos(a),.033,.035,'x',6))
   radial(rear?18:14,a=>{
    for(let j of sides){
     const m=box(f,tread,j*w*.227,.925*r*Math.cos(a),.925*r*Math.sin(a),w*.604,r*.14,r*.175,0)
     m.rotation.set(a,j*.47,0)
    }
   })
  }
 }
 // Hood, recessed grille, tow bumper and lights
 box(p,amber,0,1.104,.92,1.052,.55,1.53,.081)
 box(p,yellow,0,1.361,.912,1.14,.469,1.62,.097)
 box(p,milk,0,1.604,.939,.167,.018,1.35,.008)
 box(p,ink,0,1.203,1.704,.731,.58,.103,.052)
 for(let k=-3;k<=3;k++)box(p,steel,k*.088,1.198,1.761,.035,.44,.028,.01)
 box(p,navy,0,.788,1.736,1.301,.218,.313,.042)
 for(let s of sides){
  disk(p,ink,s*.478,1.337,1.725,.131,.116)
  disk(p,milk,s*.478,1.337,1.79,.099,.04)
  box(p,silver,s*.487,.786,1.893,.206,.138,.026,.009)
  for(let k=0;k<5;k++)box(p,navy,s*.569,1.348,.723+k*.121,.022,.215,.057,.003,-.23)
  box(p,ink,s*.545,1.044,.88,.044,.131,1.02,.012)
  box(p,yellow,s*.924,1.684,-.876,.711,.128,1.267,.047)
  box(p,amber,s*.924,1.64,-.882,.716,.075,1.29,.032)
  box(p,yellow,s*.924,1.56,-.123,.695,.101,.36,.033,-.65)
  box(p,orange,s*.948,1.689,-1.532,.303,.095,.082,.014)
  box(p,steel,s*.675,.62,.22,.137,.409,.289,.013)
  for(let i=0;i<2;i++){
   box(p,navy,s*(.742+i*.072),.64-i*.216,.245,.321,.083,.46,.015)
   box(p,yellow,s*(.899+i*.072),.64-i*.216,.245,.024,.05,.39,.006)
  }
  // Open roll cage
  box(p,navy,s*.546,1.789,-1.18,.117,1.91,.137,.021)
  bar(p,navy,[s*.535,1.21,.105],[s*.535,2.695,-.093],.05)
  box(p,ink,s*.531,2.494,-.64,.09,.088,1.068,.012)
  box(p,ink,s*.438,2.69,.204,.293,.133,.111,.021)
  box(p,white,s*.438,2.692,.264,.242,.071,.035,.011)
 }
 box(p,amber,0,2.701,-.615,1.516,.127,1.605,.041)
 box(p,yellow,0,2.781,-.616,1.538,.096,1.644,.039)
 box(p,milk,0,2.839,-.614,1.105,.036,1.086,.016)
 cyl(p,ink,.47,2.881,-.88,.131,.067)
 cyl(p,orange,.47,2.997,-.88,.098,.181,'y',12,.076)
 cyl(p,yellow,.47,3.075,-.88,.075,.035)
 cyl(p,ink,-.382,1.986,.685,.072,.804)
 cyl(p,steel,-.382,1.811,.685,.096,.421)
 cyl(p,ink,-.382,2.41,.685,.102,.063)
 // Driver's seat and steering wheel
 cyl(p,steel,0,1.022,-.798,.127,.434)
 box(p,ink,0,1.256,-.811,.757,.181,.702,.072)
 box(p,navy,0,1.576,-1.096,.722,.743,.179,.077,-.13)
 box(p,0x396079,0,1.637,-.995,.571,.45,.054,.024,-.13)
 bar(p,ink,[0,.87,.118],[0,1.663,-.259],.044)
 ring(p,ink,0,1.663,-.259,.22,.03,'y').rotation.x=1.12
 bar(p,steel,[-.221,1.663,-.259],[.221,1.663,-.259],.025)
 box(p,ink,0,.853,-1.535,1.122,.593,.436,.057)
 for(let s of sides)box(p,steel,s*.402,.925,-1.804,.116,.53,.491,.025)
 const winch=node(p,'winch',0,.936,-1.916)
 cyl(winch,navy,0,0,0,.21,.725,'x')
 for(let k=-5;k<=5;k++)ring(winch,silver,k*.053,0,0,.153,.03,'x',tau,12)
 for(let s of sides)cyl(winch,yellow,s*.313,0,0,.237,.061,'x')
 box(p,steel,0,.762,-2.11,.161,.127,.213,.027)
 ring(p,orange,0,.678,-2.287,.146,.048,'x').rotation.y=.69
 node(p,'tow_socket',0,.678,-2.287)
 p.animations=[motion('drive',2,wheels.map(([o,a])=>[o,Array.from({length:9},(_,k)=>[k*a/8,0,0])])),spin('haul',winch)]
 return p
}
