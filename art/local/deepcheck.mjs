import {build} from 'esbuild'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {stages,fish} from '../game/catalog.mjs'
import {rods} from './rules.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const data={}
for(const [id] of stages)data[id]=fs.readFileSync('../game/exports/'+id+'.glb','base64')
for(const id of ['angler','hook','aquarium',...rods.map(r=>r[0]),...fish]){
  data[id]=fs.readFileSync('../models/'+id+'.glb','base64')
}
const code=(await build({absWorkingDir:process.cwd(),entryPoints:['main.mjs'],bundle:true,write:false,minify:true,format:'esm',legalComments:'inline'})).outputFiles[0].text
const html=fs.readFileSync('page.html','utf8')
  .replace('</head>',()=> '<!--\n'+fs.readFileSync('../game/THREE-LICENSE.txt','utf8')+'\n--></head>')
  .replace('/*CSS*/',()=>fs.readFileSync('style.css','utf8'))
  .replace('/*GAME*/',()=> 'const resources='+JSON.stringify(data)+';'+code)
fs.writeFileSync('../../tmp/deep-check/index.html',html)
console.log('Local build',Buffer.byteLength(html),'bytes')

