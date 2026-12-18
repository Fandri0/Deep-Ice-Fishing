import {build} from 'esbuild'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {stages,fish} from '../game/catalog.mjs'
import {rods,crew} from './rules.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const release=process.argv.includes('--playgama'),online=process.argv.includes('--coop')
if(online&&release)throw Error('The hosted co-op server has a separate build')
const data={},audio={}
for(const {id} of crew){
  if(!stages.some(([model])=>model===id))throw Error('Unknown rig '+id)
  data[id]=fs.readFileSync('../game/exports/'+id+'.glb','base64')
}
for(const id of ['angler','hook','aquarium','workshop',...rods.map(r=>r[0]),...fish]){
  data[id]=fs.readFileSync('../models/'+id+'.glb','base64')
}
for(const file of fs.readdirSync('audio').filter(s=>s.endsWith('.mp3')).sort()){
  audio[file.slice(0,-4)]=fs.readFileSync('audio/'+file,'base64')
}
const code=(await build({absWorkingDir:process.cwd(),entryPoints:['main.mjs'],bundle:true,
 define:{__BRIDGE__:String(release),__CREW__:String(online)},write:false,minify:true,format:'esm',legalComments:'inline'})).outputFiles[0].text
const license=['../game/THREE-LICENSE.txt','fonts/RUBIK-OFL.txt'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
const css=fs.readFileSync('style.css','utf8').replace(/fonts\/[\w-]+\.woff2/g,file=>'data:font/woff2;base64,'+fs.readFileSync(file,'base64'))
const source=fs.readFileSync('page.html','utf8')
const script='const resources='+JSON.stringify(data)+',tracks='+JSON.stringify(audio)+';\n'+code
if(!release){
  const html=source.replace('</head>',()=> '<!--\n'+license+'\n--></head>')
    .replace('/*CSS*/',()=>css).replace('/*GAME*/',()=>script)
  const out=online?'../../tmp/co-op.html':'../../Ледовая бригада.html'
  fs.mkdirSync('../../tmp',{recursive:true})
  fs.writeFileSync(out,html)
  if(!online){
    fs.mkdirSync('../../dist',{recursive:true})
    fs.writeFileSync('../../dist/Ice-Brigade.html',html)
  }
  console.log(out,Buffer.byteLength(html),'bytes')
}else{
  const path='../../tmp/playgama/',config='playgama-bridge-config.json'
  fs.mkdirSync(path,{recursive:true})
  const body=source.split('<body>')[1].split('<script>')[0]
  const html=`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Ice Brigade</title></head><body style="margin:0;background:#0c2547;color:white">
<script type="module">
try {
  await window.bridge.initialize()
  bridge.setGameLoadingProgress(0)
  await import('./game.js')
} catch(error) {
  document.body.textContent='Unable to start Ice Brigade. Check your connection and WebGL 2, then reload.'
  console.error(error)
}
</script></body></html>`
  const js=`/*!\n${license}\n*/\nbridge.setGameLoadingProgress(20)
document.body.removeAttribute('style')
document.body.innerHTML=${JSON.stringify('<style>'+css+'</style>'+body)}
document.getElementById('loading').textContent=''
${script}`
  if(/localStorage|sessionStorage|indexedDB/.test(js))throw Error('Storage bypass in release')
  fs.writeFileSync(path+'index.html',html)
  fs.writeFileSync(path+'game.js',js)
  JSON.parse(fs.readFileSync(config,'utf8'))
  fs.copyFileSync(config,path+config)
  const zip='../../Ice-Brigade-Playgama.zip'
  const files=['index.html','game.js',config]
  const size=files.reduce((sum,f)=>sum+fs.statSync(path+f).size,0)
  if(size>300e6)throw Error('Archive too large')
  execFileSync('zip',['-q','-X','-FS',zip,...files],{cwd:path})
  console.log('Playgama',size,'bytes, ZIP',fs.statSync(zip).size)
}
