import {stages} from './catalog.mjs'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const file='../../tmp/proof.html',main=fs.readFileSync('main.mjs','utf8').replace('renderer.setAnimationLoop(frame)',`
window.run=(mode,sec=mode==='luck'?2.14:mode==='series'?9:4)=>{
 if(typeof mode==='number')startStage(mode)
 else if(mode==='free')home()
 else if(mode==='luck')luck()
 else if(mode==='catch'){state.fish=5;state.tier=2;state.mult=5;reveal()}
 else if(mode==='panel')panel("list")
 else if(mode==='inspect')$('inspect').click()
 else if(mode==='series')all()
 t=sec;state.time=sec;boot=true
 if(state.stage===8)warm=1;else warm=0
 if(unit)unit.mixer.setTime(sec)
 if(state.mode==='stage'&&state.auto&&sec>8){for(let j=0;j<9;j++){state.time=8;update(0)}}
 update(.02);render(warm,.02)
 return [state.mode,state.stage,renderer.info.render.calls,renderer.info.render.triangles]
}
window.run("free")`)
const bundle=(await build({stdin:{contents:main,resolveDir:process.cwd()},bundle:true,format:'esm',write:false})).outputFiles[0].text
const data=fs.readFileSync('index.html','utf8').split('const resources=')[1].split('};')[0]+'}'
fs.writeFileSync(file,fs.readFileSync('page.html','utf8').replace('/*GAME*/',()=> 'const resources='+data+';'+bundle))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader'],headless:true})
try{
 const page=await browser.newPage({viewport:{width:1024,height:620}})
 page.on('pageerror',e=>console.log('ERROR',e))
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,500))})
 await page.goto(pathToFileURL(process.cwd()+'/'+file).href)
 await page.waitForFunction(()=>window.run!==undefined,null,{timeout:13000})
 const shot=async(a,prefix='')=>{
  console.log(a,await page.evaluate(m=>window.run(m),a))
  await page.waitForTimeout(65);await page.screenshot({path:'../../tmp/game'+prefix+a+'.jpg',quality:89})
 }
 const args=process.argv.slice(2)
 for(let m of args.length?args:['free','panel',0,1,2,3,4,5,6,7,8,'luck','catch','series'])await shot(isNaN(+m)?m:+m)
 if(!args.length){
  const sheet=await browser.newPage({viewport:{width:1500,height:927}})
  const rows=stages.map(([id,name],i)=>'<section><img src="data:image/jpeg;base64,'+fs.readFileSync('../../tmp/game'+i+'.jpg').toString('base64')+'"><h2><b>0'+(i+1)+'</b> '+name+'</h2></section>')
  await sheet.setContent('<style>*{box-sizing:border-box;margin:0}body{background:#102341;color:white;display:grid;grid-template-columns:repeat(3,1fr);gap:15px;padding:20px;font:700 15px Arial}section{border-radius:13px;overflow:hidden;background:#213d5e}img{display:block;width:100%;height:auto;object-fit:cover;object-position:center}h2{font-size:20px;padding:12px 17px}b{color:#ffdc63;margin-right:10px}</style>'+rows.join(''))
  await sheet.screenshot({path:'helpers.jpg',type:'jpeg',quality:94,fullPage:true})
 }
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(120)
 for(let m of ['free',0,2,5,7,8,'catch'])await shot(m,'m')
}finally{await browser.close();fs.unlinkSync(file)}
