import {T,pi,tau,sides,ink,navy,steel,silver,white,milk,orange,yellow,black,node,box,cyl,disk,bar,ring,motion} from '../src/forms.mjs'
import {rot,tow,wheel} from '../game/units/parts.mjs'

function crawler(monster){
 const p=node(null,monster?'monster':'snowcat'),paint=monster?0xa4eb22:orange
 const tracks=[],y=monster?2.19:1.04,z=monster?.66:.17
 box(p,ink,0,y-.22,0,2.1,.42,4.24,.06)
 box(p,paint,0,y+.115,0,2.374,.52,4.49,.07)
 box(p,navy,0,y+.806,z,2.111,1.053,1.893,.107)
 box(p,paint,0,y+1.398,z,2.334,.17,2.065,.044)
 box(p,ink,0,y+1.526,z+.78,2.154,.167,.16)
 for(let j=-3;j<=3;j++)disk(p,milk,j*.294,y+1.535,z+.877,.089,.073,8)
 for(const s of sides){
  box(p,0x4ab6e1,s*.489,y+.855,z+.948,.85,.794,.036)
  box(p,0x3f94c0,s*1.065,y+.855,z,.034,.776,1.57)
  box(p,white,s*1.078,y+.85,z,.055,.86,.084,0,-.17)
  box(p,white,s*1.193,y+.108,0,.03,.096,4.31,0)
  box(p,paint,s*1.253,y-.092,0,.562,.143,4.473,.02)
  cyl(p,ink,s*.918,y+.79,z-1.153,.103,1.465)
  cyl(p,silver,s*.918,y+1.474,z-1.153,.122,.382)
  disk(p,milk,s*.919,y+.174,2.267,.14,.08,10)
  if(monster){
   for(const a of sides){
    const n=wheel(p,s*1.414,1.235,a*1.548,1.005,s+'_'+a)
    tracks.push(rot(n,'x',3))
    ring(n,paint,s*.612,0,0,.687,.047,'x')
    bar(p,silver,[0,.962,a*1.548],[s*1.05,2.072,a*.582],.093)
    box(p,ink,s*1.417,2.555,a*1.548,1.092,.133,1.635,.034)
   }
  }else{
   // Continuous tracks with independent rollers, skids and a striped blade.
   const x=s*1.118
   box(p,black,x,.484,0,.802,.935,4.029,.251)
   for(const a of sides){
    cyl(p,black,x,.49,a*1.872,.466,.823,'x',12)
    for(let i=0;i<5;i++){
     const angle=i*pi/4
     box(p,ink,x,.5+.445*Math.cos(angle),a*(1.872+.438*Math.sin(angle)),.882,.112,.23,0,a*angle)
    }
    bar(p,steel,[s*.714,.6,1.67],[s*1.176,.415,2.537],.08)
   }
   for(let j=-2;j<=2;j++){
    const roller=node(p,'roller_'+s+'_'+j,x+s*.409,.476,j*.799)
    cyl(roller,steel,0,0,0,.362,.063,'x',12)
    cyl(roller,yellow,s*.047,0,0,.248,.082,'x',8)
    box(roller,ink,s*.098,0,0,.025,.089,.376,0)
    tracks.push(rot(roller,'x',6))
   }
   for(let j=-7;j<=7;j++)box(p,steel,x,.108,j*.244,.869,.119,.098,0)
   box(p,orange,s*1.007,.591,2.593,2.085,1.033,.173,.035,-.19,-s*.134)
   box(p,ink,s*1.007,.138,2.679,2.107,.194,.211,0,0,-s*.134)
   for(let j=0;j<4;j++)box(p,yellow,s*(.42+.382*j),.717,2.803-.052*j,.166,.577,.039,0,-.19,-s*.134,.41*s)
  }
 }
 box(p,black,0,y+.144,2.252,1.219,.37,.09)
 for(let i=-3;i<=3;i++)box(p,silver,i*.146,y+.14,2.304,.063,.297,.035,0)
 const drum=node(p,'drum',0,y+.536,-1.784)
 cyl(drum,steel,0,0,0,.348,1.36,'x')
 for(let k=-4;k<=4;k++)cyl(drum,k%2?yellow:ink,k*.166,0,0,.388,.092,'x',12)
 for(const s of sides)box(p,paint,s*.774,y+.412,-1.762,.173,.972,.86,.063)
 tracks.push(rot(drum,'x',4))
 tow(p,0,y+.251,-2.323)
 p.animations=[new T.AnimationClip('drive',4,tracks)]
 return p
}
function tandem(){
 const p=node(null,'tandem'),blue=0x235cf0,tracks=[]
 box(p,blue,0,0,-.352,2.76,2.523,7.233,.562)
 box(p,white,0,-.565,-.273,2.841,.763,7.14,.28)
 box(p,navy,0,.296,2.45,2.816,1.621,1.897,.356)
 box(p,blue,0,.374,3.396,.12,1.406,.066)
 for(const s of sides){
  box(p,0x55c6ec,s*.632,.31,3.404,1.044,1.177,.081,.072)
  disk(p,yellow,s*.732,-.824,3.271,.234,.176)
  box(p,orange,s*1.406,-.478,-.628,.099,.302,5.866)
  for(let i=0;i<5;i++)box(p,ink,s*1.376,.397,1.385-i, .088,.758,.729,.065)
  for(const a of sides){
   bar(p,steel,[s*.931,-1,a*2],[s*1.535,-1.814,a*2],.109)
   cyl(p,ink,s*1.561,-1.82,a*2,.412,.268,'x',12)
   cyl(p,yellow,s*1.747,-1.82,a*2,.187,.134,'x',10)
  }
  const z=s*2.824-.338,h=s>0?1.982:2.646
  box(p,blue,0,h/2,z,1.742,h-.369,1.936,.288)
  cyl(p,ink,0,h,z,.198,.83)
  const blades=node(p,'rotor_'+s,0,h+.281,z)
  cyl(blades,steel,0,0,0,.493,.244)
  for(let i=0;i<3;i++){
   const a=tau*i/3
   for(const [color,x,len] of [[ink,2.19,3.957],[yellow,4.293,.474]])box(blades,color,x*Math.cos(a),0,-x*Math.sin(a),len,.087,.392,0,0,a)
  }
  tracks.push(rot(blades,'y',s*10))
 }
 cyl(p,ink,0,-1.328,0,.408,.38);tow(p,0,-1.679,0)
 p.animations=[new T.AnimationClip('fly',4,tracks)]
 return p
}
// A folding lattice boom with a counterweight, mounted on two continuous tracks.
function lattice(){
 const p=node(null,'lattice'),red=0xef384a,tracks=[]
 for(const s of sides){
  const x=s*1.52
  box(p,black,x,.74,0,1.176,1.45,7.37,.48)
  for(let k=-3;k<=3;k++){
   const roller=node(p,'axle_'+s+'_'+k,x+s*.576,.74,k*.98)
   cyl(roller,steel,0,0,0,.465,.14,'x',12)
   cyl(roller,red,s*.078,0,0,.345,.098,'x',10)
   box(roller,white,s*.135,0,0,.044,.114,.549,0)
   tracks.push(rot(roller,'x',3,2))
  }
  for(let k=-10;k<=10;k++)for(const y of [.083,1.39])box(p,ink,x,y,k*.341,1.296,.148,.176,0)
  box(p,red,x,1.56,0,1.342,.202,7.352)
 }
 box(p,ink,0,1.312,0,3.54,.659,6.615)
 cyl(p,steel,0,1.795,0,1.552,.559)
 box(p,red,0,2.246,0,3.919,.56,6.712,.082)
 box(p,navy,0,3.026,2.004,3.686,1.247,2.607,.13)
 for(let k=-4;k<=4;k++)box(p,yellow,k*.379,3.032,3.336,.167,1.02,.036,0,0,0,-.323)
 box(p,white,-1.34,3.492,-1.908,1.258,2.28,2.654,.146)
 box(p,0x23547e,-1.34,3.725,-1.946,1.293,1.216,2.684,.085)
 box(p,red,-1.34,4.582,-1.908,1.452,.235,2.812)
 for(const s of sides){
  bar(p,red,[s*1.137,2.42,.97],[s*.644,5.206,1.556],.175)
  bar(p,ink,[s*.644,5.206,1.556],[s*1.232,3.582,3.083],.05)
 }
 cyl(p,yellow,0,5.202,1.556,.295,1.888,'x')
 const boom=node(p,'boom',0,2.774,-.92)
 // The same hook and pulley sockets are driven by the normal crane controller.
 for(const s of sides)for(const d of sides){
  bar(boom,red,[s*.544,d*.544,0],[s*.544,d*.544,-10.88],.096)
  for(let j=0;j<8;j++){
   const h=(j%2?1:-1)*.544,z=-1.36*j,color=j<6?white:yellow
   if(d<0)bar(boom,color,[s*.544,h,z],[s*.544,-h,z-1.36],.059)
   else bar(boom,color,[h,s*.544,z],[-h,s*.544,z-1.36],.059)
  }
 }
 box(boom,red,0,0,-10.804,1.39,1.247,.642)
 cyl(boom,yellow,0,0,-11,.41,1.642,'x')
 node(boom,'pulley',0,0,-11.213)
 const hook=node(p,'hook')
 box(hook,ink,0,.141,0,.774,.584,.703,.046)
 box(hook,yellow,0,.152,0,.789,.249,.719)
 ring(hook,red,0,-.278,0,.232,.083,'x',pi*1.72)
 tow(hook,0,-.585,0)
 tracks.push(...motion('raise',4,[[boom,[.264,.645,.947,.947,.947].map(a=>[a,0,0])]]).tracks)
 p.animations=[new T.AnimationClip('deploy',4,tracks)]
 return p
}
export function extraMachines(){return [crawler(false),crawler(true),lattice(),tandem()]}
