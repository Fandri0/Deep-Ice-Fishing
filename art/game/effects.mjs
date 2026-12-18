import * as T from 'three'
import {mesh,segment,halo,texture} from './world.mjs'
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=2*pi
export function effects(scene){
 const N=520,geo=new T.BufferGeometry(),xyz=new Float32Array(N*3)
 for(let i=0;i<N;i++)xyz.set([Math.random()*60-30,Math.random()*28,Math.random()*60-30],i*3)
 geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 const snow=new T.Points(geo,new T.PointsMaterial({size:.071,color:0xffffff,opacity:.81,transparent:true,depthWrite:false}))
 scene.add(snow);snow.frustumCulled=false
 const bits=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),125)
 bits.frustumCulled=false;scene.add(bits)
 const o=new T.Object3D()
 const bubbles=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0x88eeff,transparent:true,opacity:.78}),22)
 scene.add(bubbles);bubbles.frustumCulled=false
 const beam=new T.Group();scene.add(beam)
 const rays=[.23,.59,1].map((r,i)=>mesh(beam,new T.CylinderGeometry(.31*r,1.389*r,1,24,1,true),null,0,0,0,new T.MeshBasicMaterial({transparent:true,opacity:[.9,.42,.19][i],depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})))
 const flash=halo(scene,0,.32,0,0x66ffff,4)
 const sea=mesh(scene,new T.TorusGeometry(1,.064,5,48),null,0,.14,0,new T.MeshBasicMaterial({color:0xbafcff,transparent:true}));sea.rotation.x=pi/2
 const light=new T.PointLight(0x60dfff,0,9);scene.add(light);light.position.set(0,1.55,0)
 const strand=(n,c,m=1)=>{
  const arr=new Float32Array((n+1)*3),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(arr,3))
  const obj=new T.Line(g,new T.LineBasicMaterial({color:c}))
  obj.frustumCulled=false;scene.add(obj)
  const cable=m>1?new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),new T.MeshStandardMaterial({color:c}),n):null
  if(cable){scene.add(cable);cable.frustumCulled=false}
  return (a,b,sag=0,w=.038)=>{
   obj.visible=!!a&&!cable;if(cable)cable.visible=!!a
   if(!a)return
   let prev=a
   for(let j=0;j<=n;j++){
    const f=j/n,v=a.clone().lerp(b,f);v.y-=sag*Math.sin(f*pi)
    arr.set(v.toArray(),3*j)
    if(j&&cable){segment(o,prev,v,w);o.updateMatrix();cable.setMatrixAt(j-1,o.matrix)}
    prev=v
   }
   g.attributes.position.needsUpdate=true
   if(cable)cable.instanceMatrix.needsUpdate=true
  }
 }
 const line=strand(12,0xffffff),rope=strand(16,0x263041,2),hoist=strand(2,0x162540,2)
 const spots=[]
 for(let s of [-1,1]){
  const m=mesh(scene,new T.CylinderGeometry(.115,1.148,1,12,1,true),null,0,0,0,new T.MeshBasicMaterial({color:0xfff5a6,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.225}))
  spots.push(m)
 }
 let flakes=N
 return {line,rope,hoist,reduce(){
  flakes=180;geo.setDrawRange(0,flakes);bits.count=56;bubbles.count=12
 },update(t,dt,stage,unit,end,power,splash,run){
  for(let j=0;j<flakes;j++){
   xyz[j*3]+=(.146+.218*Math.sin(t+j))*dt
   if(xyz[j*3]>30)xyz[j*3]=-30
   xyz[j*3+1]-=dt*(.817+j%7*.134)
   if(xyz[j*3+1]<0)xyz[j*3+1]=27
  }
  geo.attributes.position.needsUpdate=true
  const energy=stage>=6&&!!end&&power>.01
  beam.visible=flash.visible=energy;light.intensity=energy?power*25:0
  const color=stage===6?0x27ff81:stage===7?0x2cbaff:0xffb30d
  if(energy){
   const aim=run&&stage===6?run.cursor*1.36:0
   if(run&&stage===8)power*=run.burst>0?1.38:.48+.4*run.charge
   flash.position.x=aim
   segment(beam,V(aim,.023,0),end,(.78+Math.sin(t*14)*.07)*power)
   rays.forEach(r=>r.material.color.setHex(color));flash.material.color.setHex(color)
   flash.scale.setScalar(6*power);light.color.setHex(color)
  }
  for(let j=0;j<2;j++){
   const m=spots[j];m.visible=stage===3
   if(m.visible){
    const pt=unit.localToWorld(V(j?.732:-.732,-.824,3.271))
    segment(m,V(j?1.8:-1.8,.04,1),pt,1.312)
   }
  }
  for(let j=0;j<bubbles.count;j++){
   const f=(t*(.71+power*.77)+j*.543)%1,a=j*4.58+t*.4,r=.31+j%7*.143
   o.position.set(Math.cos(a)*r,.01+(1.12*power+.24)*Math.sin(pi*f),Math.sin(a)*r)
   o.scale.setScalar((.043+power*.044)*Math.sin(pi*f));o.updateMatrix();bubbles.setMatrixAt(j,o.matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
  const surge=Math.max(splash,power)
  sea.visible=surge>.01;sea.scale.setScalar(.37+(t*1.64%1)*1.121);sea.material.opacity=surge*(1-t*1.64%1)
  bits.visible=surge>.01
  if(!bits.visible)return
  for(let j=0;j<bits.count;j++){
   let f=(t*(.935+j%5*.115)+j*.177)%1,a=j*1.93,r=.51+f*(1.03+(j%8)*.128)
   o.position.set(Math.cos(a)*r,.1+Math.sin(pi*f)*(.6+j%6*.246)*surge,Math.sin(a)*r)
   if(j>36&&stage>=0&&stage<2&&unit){
    const p=unit.localToWorld(V(j%2?1.03:-1.03,.15,stage===0?-.83:-1.94))
    o.position.add(p);o.position.x-=f*1.76
   }else if(j>36&&stage===3){
    o.position.x*=4;o.position.z*=4;o.position.y*=.44
   }else if(j>36&&energy){
    o.position.y=f*end.y;o.position.x*=.816;o.position.z*=.816
   }
   o.rotation.set(a,t*6+j,t*4);o.scale.setScalar((.06+.02*(j%5))*surge*(1-f*.659))
   o.updateMatrix();bits.setMatrixAt(j,o.matrix);bits.setColorAt(j,new T.Color(j%2?0xffffff:0x95efff))
  }
  bits.instanceMatrix.needsUpdate=bits.instanceColor.needsUpdate=true
 }}
}
export function shells(scene){
 const parent=new T.Group();scene.add(parent)
 const shells=[]
 for(let j=0;j<3;j++){
  const g=new T.Group();parent.add(g);g.position.set((j-1)*2.614,0,j===1?.765:0)
  const color=[0xffefe4,0x42c9ff,0xffb01a][j]
  const top=new T.Group();g.add(top);top.position.z=-.849
  for(let lid of [false,true]){
   const group=lid?top:g
   for(let k=-5;k<=5;k++){
    const a=k*.186,body=mesh(group,new T.SphereGeometry(1,10,6),k%2===0?color:[0xf4b9c2,0x5b84ed,0xf68017][j],.79*Math.sin(a),lid?.178:-.178,(lid?0:-.849)+.79*Math.cos(a))
    body.scale.set(.239,.243,.931);body.rotation.y=a
   }
  }
  const pearl=mesh(g,new T.SphereGeometry(.513,28,16),0xfff7f0,0,.165,0);pearl.material.roughness=.152
  const glow=halo(g,0,.741,.142,color,2.83)
  shells.push({top,pearl,glow,g})
 }
 parent.visible=false
 return (time,mult)=>{
  parent.visible=time>=0
  if(!parent.visible)return
  shells.forEach(({top,pearl,glow,g},i)=>{
   const k=T.MathUtils.smoothstep(time-.38*i,.12,.96)
   top.rotation.x=-k*1.419;glow.visible=pearl.visible=k>.31
   pearl.position.y=k*(.851+.105*Math.sin(4*time+i))
   pearl.material.emissive.setHex(i===2?0xf9870d:0x8e9cb2).multiplyScalar(.45)
   g.position.y=.21*Math.sin(time*2+i);g.scale.setScalar(.001+T.MathUtils.smoothstep(time,.01,.36))
  })
  parent.position.set(0,3.52,0)
 }
}
