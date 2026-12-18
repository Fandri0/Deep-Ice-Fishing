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
const license=fs.readFileSync('fonts/RUBIK-OFL.txt','utf8')
const css=fs.readFileSync('style.css','utf8').replace(/fonts\/[\w-]+\.woff2/g,file=>'data:font/woff2;base64,'+fs.readFileSync(file,'base64'))
const html=fs.readFileSync('page.html','utf8')
  .replace('</head>',()=> '<!--\n'+fs.readFileSync('../game/THREE-LICENSE.txt','utf8')+'\n'+license+'\n--></head>')
  .replace('/*CSS*/',()=>css)
  .replace('/*GAME*/',()=> 'const resources='+JSON.stringify(data)+';'+code)
fs.writeFileSync('../../Ледовая бригада.html',html)
console.log('Local build',Buffer.byteLength(html),'bytes')

