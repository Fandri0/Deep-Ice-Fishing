import {build} from 'esbuild'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resources} from './resources.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const data=await resources()
const code=(await build({absWorkingDir:process.cwd(),entryPoints:['main.mjs'],bundle:true,write:false,minify:true,format:'esm',legalComments:'inline'})).outputFiles[0].text
const html=fs.readFileSync('page.html','utf8')
  .replace('</head>',()=> '<!--\n'+fs.readFileSync('../game/THREE-LICENSE.txt','utf8')+'\n--></head>')
  .replace('/*CSS*/',()=>fs.readFileSync('style.css','utf8').replace(/postcards\/\w+\.jpg/g,file=>'data:image/jpeg;base64,'+fs.readFileSync(file,'base64')))
  .replace('/*GAME*/',()=> 'const resources='+JSON.stringify(data)+';'+code)
fs.writeFileSync('../../tmp/deep-check/index.html',html)
console.log('Local build',Buffer.byteLength(html),'bytes')

