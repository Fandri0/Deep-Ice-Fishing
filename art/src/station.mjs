import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from './forms.mjs'
const wood=0xba6c43, blue=0x1767a1, snow=0xe2f7ff
function deck(p,w,d,n=9){
 box(p,navy,0,.081,0,w-.06,.162,d-.06,.03)
 for(let k=0;k<n;k++){
  let z=(k-(n-1)/2)*d/n
  box(p,[wood,0xcd8151,0xbf7548][k%3],0,.211,z,w,.119,d/n-.012,.009)
  if(k%2===0)for(let s of sides)cyl(p,ink,s*(w/2-.101),.273,z,.023,.008,'y',8)
 }
}
export function trainer(){
 const p=node(null,'trainer');deck(p,4,3)
 for(let s of sides){
  box(p,ink,s*.988,.36,-.422,.495,.202,1.266,.032)
  box(p,navy,s*.988,1.176,-.46,.316,1.764,.51,.04)
  box(p,steel,s*.988,.824,-.193,.158,.686,.032,.011)
  cyl(p,steel,s*1.155,1.32,-.46,.255,.135,'x',12)
  for(let j=0;j<2;j++)disk(p,silver,s*.988,.582+j*.491,-.173,.046,.037,6)
 }
 box(p,navy,0,2.084,-.461,2.482,.215,.615,.04)
 box(p,snow,0,2.22,-.463,2.483,.092,.612,.032)
 const d=node(p,'drum',0,1.32,-.46)
 cyl(d,steel,0,0,0,.337,1.885,'x')
 for(let s of sides)cyl(d,0xf39c21,s*.729,0,0,.507,.125,'x',20)
 for(let k=-6;k<=6;k++)ring(d,yellow,k*.1,0,0,.37,.056,'x')
 const c=node(p,'crank',1.32,1.32,-.46)
 cyl(c,orange,-.066,0,0,.165,.236,'x')
 box(c,orange,0,-.273,0,.136,.681,.174,.035)
 cyl(c,ink,.217,-.557,0,.088,.411,'x')
 cyl(c,silver,.436,-.557,0,.098,.049,'x')
 disk(p,ink,0,2.182,-.151,.511,.191,32)
 disk(p,orange,0,2.182,-.041,.456,.05,32)
 disk(p,white,0,2.182,-.003,.417,.043,32)
 for(let a of [-.91,0,.91])box(p,navy,-Math.sin(a)*.309,2.182+Math.cos(a)*.309,.026,.045,.118,.018,.003,0,0,a)
 const n=node(p,'needle',0,2.182,.051)
 plate(n,0xf13222,[[-.051,-.052],[0,.286],[.051,-.052]],0,.025)
 disk(n,ink,0,0,.03,.067,.038)
 n.rotation.z=.91
 box(p,ink,0,.303,.828,2.289,.058,1.031,.024)
 for(let k=-7;k<=7;k++)box(p,navy,k*.139,.338,.828,.083,.024,.831,.007)
 p.animations=[spin('crank_turn',c),spin('wind',d),motion('tick',.24,[[n,[[0,0,.91],[0,0,0]]]])]
 return p
}

export function aquarium(){
 const p=node(null,'aquarium');deck(p,3.6,2,7)
 const frame=node(p,'frame')
 box(frame,navy,0,.512,0,3.49,.488,1.865,.052)
 box(frame,ink,0,.53,.943,1.671,.287,.081,.025)
 box(frame,steel,0,.53,.987,1.568,.208,.036,.014)
 box(frame,0x0b5276,0,1.564,-.85,3.336,1.78,.113)
 for(let s of sides){
  for(let t of sides)box(frame,navy,s*1.64,1.558,t*.811,.181,1.845,.191,.017)
  box(frame,mint,s*1.564,1.563,.927,.054,1.638,.046)
  box(frame,mint,0,1.562+s*.806,.926,3.177,.055,.047)
  box(frame,navy,0,1.562+s*.917,0,3.486,.186,1.864,.031)
  for(let k=0;k<3;k++)form(frame,new T.DodecahedronGeometry(.162+k*.036),[steel,navy,0x599799][k],s*(1.106+k*.149),.865,-.192+k*.157)
 }
 box(frame,0xffdf98,0,.803,0,3.19,.129,1.639,.03)
 box(frame,mint,0,2.587,0,2.676,.068,1.3,.028)
 const glass=node(p,'glass'),water=node(p,'water')
 function transparent(parent,name,c,w,h,d,x,y,z,alpha){
  const m=box(parent,c,x,y,z,w,h,d,0)
  m.name=name;Object.assign(m.material,{transparent:true,opacity:alpha,depthWrite:false,roughness:.32})
 }
 transparent(glass,'window',0x80f6ff,3.17,1.61,.024,0,1.56,.839,.085)
 for(const s of sides)transparent(glass,'pane'+(s<0?'R':'L'),mint,.018,1.606,1.573,s*1.635,1.56,0,.145)
 transparent(water,'volume',0x09abc7,3.199,1.43,1.574,0,1.577,0,.16)
 node(p,'display_socket',0,1.548,0)
 return p
}
export function workshop(){
 const p=node(null,'workshop');deck(p,5.1,3.6,11)
 box(p,blue,0,1.786,-.226,4.631,3.005,2.671,.047)
 for(let s of sides){
  box(p,navy,2.247*s,1.746,1.101,.162,3.025,.197)
  box(p,navy,2.247*s,1.746,-1.507,.162,3.025,.197)
  for(let k=0;k<7;k++)box(p,0x297ab0,s*2.317,.563+.365*k,-.218,.027,.046,2.526,.003)
  box(p,navy,s*1.19,3.602,-.153,2.737,.218,3.444,.023,0,0,-s*.306)
  box(p,snow,s*1.193,3.768,-.153,2.803,.185,3.497,.043,0,0,-s*.306)
  const port=node(p,'port'+(s<0?'R':'L'),s*2.345,1.75,-.207)
  port.rotation.y=s*pi/2
  disk(port,navy,0,0,0,.684,.139,24)
  disk(port,yellow,0,0,.081,.555,.091,24)
  ring(port,wood,0,0,.123,.587,.071)
  for(let j=0;j<2;j++)box(port,milk,0,0,.129,.064,1.051,.045,.004,0,0,j*pi/2)
 }
 plate(p,blue,[[-2.245,3.144],[0,3.911],[2.245,3.144]],-.201,2.607,.007)
 box(p,snow,0,4.155,-.153,.254,.131,3.488,.046)
 box(p,navy,-1.387,1.466,1.143,1.381,2.401,.154,.032)
 box(p,wood,-1.387,1.416,1.24,1.138,2.229,.083,.023)
 disk(p,ink,-1.387,1.828,1.319,.463,.104,24)
 disk(p,0xffd051,-1.387,1.828,1.384,.372,.051,24)
 ring(p,0xde8140,-1.387,1.828,1.434,.399,.051)
 disk(p,yellow,-.993,1.058,1.375,.071,.142)
 disk(p,navy,-1.347,3.027,1.399,.458,.23)
 disk(p,orange,-1.347,3.027,1.546,.399,.12)
 disk(p,milk,-1.347,3.027,1.611,.151,.051)
 radial(6,a=>disk(p,navy,-1.347+.277*Math.cos(a),3.027+.277*Math.sin(a),1.611,.056,.029))
 box(p,ink,.764,1.752,1.136,2.632,2.51,.19,.039)
 box(p,0x235476,.764,1.752,1.243,2.445,2.289,.04)
 for(let j=0;j<5;j++){
  const x=-.173+j*.467
  box(p,ink,x,1.71,1.281,.145,1.944,.073)
  box(p,wood,x,.769,1.445,.219,.132,.286,.018)
  disk(p,yellow,x,.779,1.592,.041,.026)
  node(p,'slot_'+(j+1),x,1.062,1.428).rotation.x=-pi/2
 }
 for(let j of [.582,2.915])box(p,wood,.764,j,1.373,2.714,.146,.515,.019)
 return p
}
