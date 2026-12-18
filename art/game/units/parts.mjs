import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from '../../src/forms.mjs'

export const red=0xeb293e
export function glass(m){Object.assign(m.material,{transparent:true,opacity:.62,roughness:.16,depthWrite:false});m.name='glass';return m}
export function lit(m,c,p=1.4){
 m.material.emissive.setHex(c);m.material.emissiveIntensity=p
 m.userData.light=true
 return m
}
export function tow(p,x,y,z){
 const n=node(p,'tow_socket',x,y,z)
 ring(n,orange,0,0,0,.18,.049,'x',tau,12);return n
}
export function studs(p,c,x,y,z,i,j,d=.23){
 for(let a=0;a<i;a++)for(let b=0;b<j;b++)box(p,c,x+(a-(i-1)/2)*d,y,z+(b-(j-1)/2)*d,d*.56,d*.2,d*.56,0)
}
export function wheel(p,x,r,z,w,id){
 const s=Math.sign(x),n=node(p,'wheel_'+id,x,r,z)
 cyl(n,black,0,0,0,r*.89,w,'x',16)
 radial(16,a=>{
  box(n,0x273247,0,r*.922*Math.cos(a),r*.922*Math.sin(a),w*1.05,r*.153,r*.23,0,a,.17)
 })
 for(const [color,rad,dep] of [[ink,.74,.49],[silver,.58,.535],[yellow,.49,.578],[ink,.267,.63],[steel,.16,.69]])
 cyl(n,color,s*w*dep,0,0,r*rad,w*.092,'x',12)
 radial(6,a=>cyl(n,black,s*w*.636,r*.38*Math.cos(a),r*.38*Math.sin(a),r*.045,.04,'x',6))
 return n
}
export function panel(p,w,h){
 box(p,0x384b72,0,0,0,w,h,.18,0)
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)box(p,(i+j)%2?0x1761bf:0x254194,(i-2.5)*w/6,(j-1)*h/3,0,w/6-.055,h/3-.06,.239,0)
 for(let s of sides)box(p,0xffb92f,0,s*h/2,0,w+.04,.105,.28,0)
}
export function keys(n,property,values,d=4){
 return new T.VectorKeyframeTrack(n.name+'.'+property,values.map((_,i)=>i*d/(values.length-1)),values.flat())
}
export function rot(n,axis,turns=1,d=4){
 const count=Math.max(8,Math.ceil(Math.abs(turns)*4))
 return motion('cycle',d,[[n,Array.from({length:count+1},(_,i)=>['x','y','z'].map(a=>a===axis?turns*tau*i/count:0))]]).tracks[0]
}
