import fs from 'node:fs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import validator from 'gltf-validator'
import {combine} from '../src/forms.mjs'
import {fish as existing} from '../game/catalog.mjs'
import {names as existingRods} from '../src/rods.mjs'
import {stages,fish} from './catalog.mjs'
import {rods} from './rules.mjs'
import {extraFish,extraRod} from './catch-models.mjs'
import {extraMachines} from './machines.mjs'

// Only the resulting GLBs go into the offline page, not the modelling tools.
globalThis.FileReader=class {async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
export async function resources(){
 const data={}
 for(const [id] of stages)data[id]=fs.readFileSync('../game/exports/'+id+'.glb','base64')
 for(const id of ['angler','hook','aquarium',...existingRods,...existing])data[id]=fs.readFileSync('../models/'+id+'.glb','base64')
 const models=[...extraMachines(),...fish.filter(id=>!existing.includes(id)).map(extraFish),
  ...rods.filter(r=>!existingRods.includes(r.id)).map(r=>extraRod(r.id))]
 for(const m of models){
  const buffer=Buffer.from(await new GLTFExporter().parseAsync(combine(m),{binary:true,animations:m.animations,trs:true}))
  const {issues}=await validator.validateBytes(buffer)
  if(issues.numErrors||issues.numWarnings)throw Error(m.name+' '+JSON.stringify(issues).slice(0,600))
  data[m.name]=buffer.toString('base64')
 }
 return data
}
