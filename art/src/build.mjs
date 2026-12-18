import fs from 'node:fs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import validator from 'gltf-validator'
import {combine,T} from './forms.mjs'
import {weave,addTextile} from './denim.mjs'
import {angler} from './angler.mjs'
import {rod,hook,names} from './rods.mjs'
import {fish,species} from './fish.mjs'
import {tractor} from './tractor.mjs'
import {workshop,trainer,aquarium} from './station.mjs'
import {bay,layout} from './bay.mjs'
import {build} from 'esbuild'
globalThis.FileReader=class {
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
const list=[angler(),tractor(),...names.map((_,i)=>rod(i)),hook(),...species.map((_,i)=>fish(i)),trainer(),workshop(),aquarium(),bay()]
const titles=['Рыбак','Трактор','Щепка','Прилив','Буксир','Аметист','Зенит','Крючок','Окунь-полосатик','Снежок','Медная игла','Лопатонос','Коряжник','Янтарный карп','Щука-пила','Листохвост','Тренажёр','Мастерская','Аквариум','Бухта']
const info=[],data={}
for(const obj of list){
 combine(obj)
 if(obj.name==='angler')weave(obj)
 const buf=Buffer.from(await new GLTFExporter().register(addTextile).parseAsync(obj,{binary:true,animations:obj.animations,trs:true}))
 const {issues,info:stats}=await validator.validateBytes(new Uint8Array(buf))
 if(issues.numErrors||issues.numWarnings)throw Error(obj.name+JSON.stringify(issues).slice(0,600))
 const size=new T.Box3().setFromObject(obj,true).getSize(new T.Vector3()).toArray().map(x=>+x.toFixed(3))
 const file=obj.name+'.glb'
 fs.writeFileSync('models/'+file,buf)
 data[obj.name]=buf.toString('base64')
 const row={id:obj.name,file,title:titles[info.length],size,triangles:stats.totalTriangleCount,clips:obj.animations.map(a=>a.name)}
 info.push(row); console.log(row.id,size,row.triangles,buf.length)
}
fs.writeFileSync('models/catalog.json',JSON.stringify(info,null,2))
fs.writeFileSync('models/layout.json',JSON.stringify(layout,null,2))
// Keep gameplay models separate. This additional composition opens as a single scene.
const scene=list[19].clone()
function copy(i,parent){
 const m=list[i].clone();parent.add(m);return m
}
for(const [id,x,y,z,heading] of layout){
 const i=list.findIndex(m=>m.name===id),m=copy(i,scene)
 m.position.set(x,y,z);m.rotation.y=heading
 const slot=n=>m.getObjectByName(n)
 if(i===0){
  const mixer=new T.AnimationMixer(m)
  mixer.clipAction(list[0].animations.find(c=>c.name==='hold')).play()
  mixer.update(0)
  copy(2,slot('rod_socket'))
 }
 if(i===17)for(let j=0;j<5;j++)copy(j+2,slot('slot_'+(j+1)))
 if(i===18)copy(x<-6?8:15,slot('display_socket')).scale.setScalar(x<-6?1.7:1.16)
}
const a=scene.getObjectByName('angler').getObjectByName('tip').getWorldPosition(new T.Vector3()),b=new T.Vector3(0,-.25,1)
const line=new T.Mesh(new T.CylinderGeometry(.006,.006,a.distanceTo(b),6),new T.MeshStandardMaterial({color:0xffffff}))
line.position.copy(a).lerp(b,.5);line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.sub(b).normalize())
line.name='fishing_line';scene.add(line)
const assembled=Buffer.from(await new GLTFExporter().register(addTextile).parseAsync(scene,{binary:true,trs:true}))
const report=await validator.validateBytes(new Uint8Array(assembled))
if(report.issues.numErrors||report.issues.numWarnings)throw Error(JSON.stringify(report.issues).slice(0,600))
fs.writeFileSync('harbor.glb',assembled)
const code=(await build({entryPoints:['src/view.mjs'],write:false,bundle:true,minify:true,legalComments:'inline'})).outputFiles[0].text
const html=fs.readFileSync('src/view.html','utf8').replace('/*DATA*/',()=> 'const layout='+JSON.stringify(layout)+',catalog='+JSON.stringify(info)+',files='+JSON.stringify(data)+';').replace('/*CODE*/',()=>code)
fs.writeFileSync('viewer.html',html)
