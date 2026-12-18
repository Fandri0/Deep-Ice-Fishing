import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
const fish=JSON.parse(fs.readFileSync('models/catalog.json')).slice(8,16)
const data=fish.map(m=>fs.readFileSync('models/'+m.file).toString('base64'))
const js=(await build({stdin:{contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const loader=new GLTFLoader()
const items=await Promise.all(data.map(async (str,i)=>{
 const glb=await loader.parseAsync(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer,'')
 const scene=new T.Scene(),model=glb.scene
 const sun=new T.DirectionalLight(0xfff0dc,2.15),rim=new T.DirectionalLight(0xc7f7ff,1.65)
 sun.position.set(-4,8,4);rim.position.set(3,4,-4)
 scene.add(model,new T.HemisphereLight(0xfffaff,0xc8dafa,1.83),sun,rim)
 const box=new T.Box3().setFromObject(model,true),size=box.getSize(new T.Vector3())
 model.position.sub(box.getCenter(new T.Vector3()))
 const cam=new T.OrthographicCamera(-1,1,1,-1,.01,60)
 cam.position.z=10
 const area=document.querySelectorAll('figure')[i],controls=new OrbitControls(cam,area)
 controls.enableZoom=false;controls.enablePan=false;controls.saveState()
 area.ondblclick=()=>controls.reset()
 const mix=new T.AnimationMixer(model);mix.clipAction(glb.animations[0]).play()
 return {area,cam,scene,mix,size,controls}
}))
const proof=location.search.includes('proof')
let playing=!proof
const btn=document.querySelector('button')
btn.onclick=()=>{playing=!playing;btn.textContent=playing?'Пауза':'Пуск'}
document.querySelector('#reset').onclick=()=>items.forEach(a=>{a.controls.reset();a.mix.setTime(0)})
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false)}
resize();window.onresize=resize
let last=0
function draw(time){
 const dt=Math.min(.05,(time-last)/1000);last=time
 renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true)
 for(const {area,scene,cam,mix,size} of items){
  const {left,top,width:w,height:h}=area.getBoundingClientRect()
  if(top+h<0||top>innerHeight)continue
  const a=w/h,k=Math.max(size.y,size.x/a,size.z)/1.68
  Object.assign(cam,{left:-a*k,right:a*k,top:k,bottom:-k})
  cam.updateProjectionMatrix()
  renderer.setScissor(left,innerHeight-top-h,w,h);renderer.setViewport(left,innerHeight-top-h,w,h)
  if(playing)mix.update(dt)
  renderer.render(scene,cam)
 }
 window.ready=true
}
renderer.setAnimationLoop(draw)
`,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',minify:true})).outputFiles[0].text
const doc=`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Рыбы бухты</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#e6f4fa;color:#14314b;font:600 19px Arial,sans-serif}main{max-width:1120px;margin:auto;padding:26px 36px 34px}
h2{margin:12px 0 6px;display:flex;align-items:center;gap:16px;font-size:26px;letter-spacing:-.6px}
h2:after{content:'';flex:1;height:1px;background:#acd2de}
small{color:#156c80;font-size:18px;letter-spacing:.2px}section{display:grid;grid-template-columns:1fr 1fr;gap:12px 18px;margin:15px 0 28px}section:last-child{margin-bottom:0}
article{background:#f8fcfe;border-radius:18px;overflow:hidden}figure{margin:0;height:199px;cursor:grab}figure:active{cursor:grabbing}
footer{display:flex;align-items:center;justify-content:space-between;padding:0 22px 15px;font-size:23px}footer small{font-weight:500;color:#466883}
canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
nav{display:flex;align-items:center;gap:8px;margin-bottom:24px;font-size:15px;flex-wrap:wrap}nav span{margin-right:auto}button{font:inherit;background:#14314b;color:white;border:0;padding:9px 16px;border-radius:12px;cursor:pointer}
@media(max-width:700px){section{grid-template-columns:1fr}main{padding:12px}h2{font-size:20px}footer{font-size:18px}figure{height:170px}small{font-size:15px}}</style>
<main><nav><span>Перетаскивайте рыбу, чтобы её повернуть. Длина указана для каждой модели.</span><button>Пауза</button><button id="reset">Вид сбоку</button></nav>
${['Мелководье','Затонувший лес'].map((title,j)=>'<h2>'+title+'<small>'+(j?'15–40 м':'до 15 м')+'</small></h2><section>'+fish.slice(j*4,j*4+4).map(m=>'<article><figure aria-label="'+m.title+'"></figure><footer>'+m.title+'<small>'+Math.round(m.size[0]*100)+' см</small></footer></article>').join('')+'</section>').join('')}</main><canvas></canvas>
<script type="module">const data=${JSON.stringify(data)};${js}</script></html>`
fs.writeFileSync('fish.html',doc)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:1280}})
 page.on('pageerror',e=>console.error(e))
 const url=pathToFileURL(process.cwd()+'/fish.html').href
 await page.goto(url+'?proof')
 await page.addStyleTag({content:'nav{display:none}'})
 await page.waitForFunction(()=>window.ready)
 const height=await page.locator('main').evaluate(e=>e.offsetHeight)
 await page.setViewportSize({width:1100,height})
 await page.waitForTimeout(160)
 await page.screenshot({path:'fish.png'})
 await page.goto(url)
 await page.waitForFunction(()=>window.ready)
 await page.locator('button').first().click()
 console.log(await page.locator('button').first().textContent(),height)
}finally{await browser.close()}
