// Exercise the real models, animations, cameras, scene graph and input state in Node.
// Only DOM, image decoding and the GPU boundary are fakes. This does not measure FPS.
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {readFileSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import assert from 'node:assert/strict'
import {stages,fish} from '../game/catalog.mjs'
import {rods,stock,cue,aimHook,steer} from './rules.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const noop=()=>{}
const context=new Proxy({
  createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({data:new Uint8Array(w*h*4)})
},{get:(target,key)=>target[key]??noop})
const node=()=>{
  const flags=new Set()
  return {style:{},dataset:{},children:[],hidden:true,firstElementChild:{style:{}},
    offsetHeight:20,offsetWidth:100,getContext:()=>context,
    classList:{toggle:(k,on)=>on?flags.add(k):flags.delete(k),contains:k=>flags.has(k),remove:k=>flags.delete(k)},
    getBoundingClientRect:()=>({left:0,top:570,right:85,bottom:112,width:85,height:85}),
    focus:noop,addEventListener:noop,insertAdjacentHTML:noop,replaceChildren:noop,setAttribute:noop,
    append:noop,toDataURL:()=>'',querySelector:()=>({})}
}
const elements=Object.fromEntries([...readFileSync('page.html','utf8').matchAll(/id="(\w+)"/g)].map(([,id])=>[id,node()]))
const events={}
const gpu={domElement:{width:1066,height:750},shadowMap:{},setSize:noop,setPixelRatio:noop,setRenderTarget:noop,
  getRenderTarget:noop,getClearAlpha:noop,setClearAlpha:noop,readRenderTargetPixels:noop,
  setAnimationLoop:noop,clearDepth:noop,setViewport:noop,render(scene,camera){camera.updateMatrixWorld();scene.updateMatrixWorld()}}
const resources={}
for(const [id] of stages)resources[id]=readFileSync('../game/exports/'+id+'.glb','base64')
for(const id of ['angler','aquarium','hook','workshop',...fish,...rods.map(r=>r[0])])resources[id]=readFileSync('../models/'+id+'.glb','base64')
Object.assign(globalThis,{
  window:globalThis,self:globalThis,innerWidth:1066,innerHeight:750,devicePixelRatio:1,
  document:{documentElement:node(),hidden:false,getElementById:id=>elements[id],querySelector:()=>node(),
    addEventListener:noop,querySelectorAll:()=>[],createElement:node},
  createImageBitmap:async()=>({width:1,height:1}),addEventListener:(k,fn)=>events[k]=fn,
  matchMedia:()=>({matches:false}),ResizeObserver:class {observe(){}},
  requestAnimationFrame:fn=>fn(),resources,tracks:{},gpu
})
let saved
Object.defineProperty(globalThis,'localStorage',{value:{getItem:()=>saved,setItem:(key,v)=>saved=v},configurable:true})
const source=readFileSync('main.mjs','utf8')
  .replace(/new T\.WebGLRenderer\(.*\)/,'globalThis.gpu')+
  '\nexport {state,scene,profile,frame,run,home,cast,sink,keys,call,hookAction,inventory,train,hit,shop,journal,close,resize}'
const code=await build({stdin:{contents:source,resolveDir:process.cwd()},define:{__BRIDGE__:'false',__CREW__:'false'},
  bundle:true,format:'esm',write:false,platform:'node'})
const dir='../../tmp'
mkdirSync(dir,{recursive:true})
const path=dir+'/test-scene-'+process.pid+'.mjs'
writeFileSync(path,code.outputFiles[0].text)
let g
try{g=await import(path)}finally{rmSync(path)}
let ms=0
function step(n=1){while(n--)g.frame(ms+=50)}
function count(){
  let nodes=0
  g.scene.traverse(obj=>{
    nodes++
    assert.ok(obj.matrixWorld.elements.every(Number.isFinite),obj.name)
  })
  return nodes
}
step()
assert.equal(g.state.mode,'free')
const begin=count()
for(let n=0;n<20;n++){
  g.cast();step(3);g.home();step()
  assert.equal(count(),begin)
}
g.cast();step(46)
assert.equal(g.state.mode,'pull')
g.keys.add('Space');step(50)
events.blur()
const snap=structuredClone(g.run)
step(8);events.focus();step(5)
assert.deepEqual(g.run,snap)
g.close();g.keys.add('Space');step(55)
assert.equal(g.run.phase,'lost')
g.close()
assert.equal(g.state.mode,'free')
const play=()=>{
  let n=0
  while(g.state.mode==='pull'&&n++<4000){
    const run=g.run
    const a=cue(run)
    if(run.phase==='anchor')assert.equal(elements.aimPad.hidden,false)
    if(a.tracking)steer(run,a.target)
    if(run.phase==='call'||run.phase==='anchor')g.call()
    const c=cue(run)
    const hold=c.window&&!c.surge&&!c.warning&&run.tension<.71&&
     (c.stuck||!['pass','pulse'].includes(c.skill)||!run.held&&run.burst===0)
    if(hold)g.keys.add('Space');else g.keys.delete('Space')
    step()
    if(n%50===0)count()
  }
  assert.equal(g.state.mode,'catch',JSON.stringify(g.run))
  step(25)
}
g.cast();step(45);play()
elements.tank.onclick()
assert.equal(g.profile.tanks[0].kind,0);step();g.close()
g.train()
for(let j=0;j<3;j++){step(j?22:11);g.hit()}
assert.equal(g.profile.limit,30)
g.home();g.cast();step(153);play()
assert.equal(g.run.stage,0)
elements.sell.onclick()
assert.ok(g.profile.coins>=240)
g.shop();g.close();g.journal();g.close()
Object.assign(g.profile,{limit:200,hangar:3,tractor40:true})
globalThis.innerWidth=390;globalThis.innerHeight=844;g.resize()
g.cast()
if(g.state.mode==='luck')g.sink()
aimHook(g.run,0,stock[15].depth,15);step(260)
g.hookAction();play()
assert.equal(g.run.stage,8)
elements.tank.onclick();step(10)
assert.equal(JSON.parse(saved).tanks[1].kind,15)
g.close();step(2);count()
console.log('3D graph: '+begin+' objects stable after 20 casts. Focus loss, snap, retry, tank, training, tractor and nine rigs passed')
