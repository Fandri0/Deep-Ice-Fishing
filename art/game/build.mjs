import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {build} from 'esbuild'
import fs from 'node:fs'
import {T} from '../src/forms.mjs'
import {stages,fish} from './catalog.mjs'
import validator from 'gltf-validator'
globalThis.FileReader=class {async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const data={}
function pack(g){
 for(const m of [...g.children])if(m.isGroup)pack(m)
 for(const lit of [false,true]){
  const parts=g.children.filter(o=>o.isMesh&&!o.material.transparent&&!!o.userData.light===lit)
  if(!parts.length)continue
  const geos=parts.map(m=>{
   m.updateMatrix()
   const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   geo.applyMatrix4(m.matrix);geo.deleteAttribute('uv')
   const rgb=new Float32Array(geo.attributes.position.count*3)
   const color=lit?m.material.emissive:m.material.color
   for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
   geo.setAttribute('color',new T.BufferAttribute(rgb,3))
   return geo
  })
  const geo=mergeVertices(mergeGeometries(geos),1e-6)
  g.remove(...parts)
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.45}))
  mesh.name=g.name+(lit?'_glow':'_mesh')
  g.add(mesh)
 }
}
for(let [id] of stages){
 const model=(await import('./units/'+id+'.mjs')).create()
 pack(model)
 const buf=Buffer.from(await new GLTFExporter().parseAsync(model,{binary:true,animations:model.animations,trs:true}))
 const {issues,info}=await validator.validateBytes(new Uint8Array(buf))
 if(issues.numErrors||issues.numWarnings)throw Error(id+JSON.stringify(issues).slice(0,700))
 console.log(id,info.totalTriangleCount)
 fs.writeFileSync('exports/'+id+'.glb',buf)
 data[id]=buf.toString('base64')
}
for(const id of ['angler','splinter',...fish])data[id]=fs.readFileSync('../models/'+id+'.glb').toString('base64')
if(fs.existsSync('main.mjs')){
 const code=(await build({entryPoints:['main.mjs'],write:false,bundle:true,minify:true,format:'esm',legalComments:'inline'})).outputFiles[0].text
 const html=fs.readFileSync('page.html','utf8').replace('/*GAME*/',()=> 'const resources='+JSON.stringify(data)+';'+code)
 fs.writeFileSync('index.html',html)
}
