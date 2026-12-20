import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {stages,variants,fish,locations} from './catalog.mjs'
import {rods,trainingEdge} from './rules.mjs'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const touch of [false,true]){
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1120,height:680},hasTouch:touch,isMobile:touch})
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
  await page.addInitScript(()=>{
   // Drive the browser animation loop manually to test precise input timing.
   let queue=[],time=0
   window.requestAnimationFrame=f=>queue.push(f)
   window.step=(n=1)=>{for(let i=0;i<n;i++){
     const pending=queue;queue=[];time+=85;pending.forEach(fn=>fn(time))
   }}
  })
  const get=s=>page.locator(s).innerText()
  const step=n=>page.evaluate(n=>window.step(n),n)
  const click=s=>page.locator(s).evaluate(e=>e.click())
  async function legacyDepth(limit){
    await page.addInitScript(limit=>{
      if(sessionStorage['legacy'+limit])return
      sessionStorage['legacy'+limit]='yes'
      const key='ice-brigade-local-v1',p=JSON.parse(localStorage.getItem(key))
      delete p.trainingLevel;delete p.trainingHits
      p.limit=limit
      localStorage.setItem(key,JSON.stringify(p))
    },limit)
    await page.reload()
    await page.waitForFunction(()=>!document.querySelector('main').hidden,undefined,{polling:100})
    await step(2)
  }
  const shot=name=>page.screenshot({path:fileURLToPath(new URL('../../tmp/local-'+(touch?'phone-':'')+name+'.jpg',import.meta.url)),quality:90})
  async function point(s){
    const b=await page.locator(s).boundingBox()
    return [b.x+b.width/2,b.y+b.height/2]
  }
  await page.goto(new URL('../../Ледовая бригада.html',import.meta.url).href)
  await page.waitForFunction(()=>!document.querySelector('main').hidden,undefined,{polling:100,timeout:10000})
  await step(3);await shot('home')
  for(const id of ['forest','aurora','volcano','bay']){
    await click('#map');assert.equal(await page.locator('.destination').count(),4)
    if(id==='forest')await shot('map')
    const card=`[data-action="travel ${id}"]`
    if(touch)await page.touchscreen.tap(...await point(card))
    else await page.mouse.click(...await point(card))
    await step(3)
    assert.ok((await get('#limit')).includes(locations[id].name))
    if(id==='aurora'){
      await page.reload();await page.waitForFunction(()=>!document.querySelector('main').hidden,undefined,{polling:100})
      await step(2);assert.ok((await get('#limit')).includes(locations[id].name))
    }
    if(id==='bay')break
    await click('#cast');await step(24)
    assert.equal(await page.locator('#tags .special').count(),4)
    assert.equal(await page.locator('#tags .special').first().textContent().then(s=>s.includes('★×2')),true)
    await click('#pause');await click('[data-action="home"]');await step(2)
  }
  console.log('Travel, location bonuses and reload passed',touch)
  await click('#log');assert.equal(await page.locator('.species').count(),fish.length);await shot('book');await click('#close')
  await click('#shop');assert.equal(await page.locator('.entry').count(),rods.length);await shot('rods');await click('#close')
  await click('#garage');await shot('garage')
  assert.equal(await page.locator('.vehicle[aria-pressed=true]').count(),4)
  for(const key of Object.keys(variants))await click(`[data-action="vehicle ${key} 1"]`)
  await shot('fleet')
  for(const key of Object.keys(variants))await click(`[data-action="vehicle ${key} 0"]`)
  await click('#close')
  if(touch)await page.touchscreen.tap(...await point('#cast'))
  else await page.mouse.click(...await point('#cast'))
  await step(9);await shot('water')
  await step(85);await shot('bottom')
  assert.equal(await get('#depth'),'15 м')
  assert.equal(await page.locator('#shade').isVisible(),false)
  if(touch)await page.touchscreen.tap(...await point('#shallower'))
  else await page.mouse.click(...await point('#shallower'))
  await step(4)
  assert.equal(await get('#depth'),'14,5 м')
  await page.mouse.click(...await point('#deeper'));await step(4)
  assert.equal(await get('#depth'),'15 м')
  if(!touch){
    await page.keyboard.down('w');await step(8);await page.keyboard.up('w')
    const manual=await get('#depth')
    await step(25);assert.equal(await get('#depth'),manual)
    assert.notEqual(manual,'15 м')
    await page.keyboard.down('ArrowDown');await step(10);await page.keyboard.up('ArrowDown')
    assert.equal(await get('#depth'),'15 м')
    await page.mouse.wheel(0,-100);await page.waitForTimeout(100);await step(4)
    assert.equal(await get('#depth'),'14 м')
  }
  const rail=await page.locator('#rail').boundingBox()
  const choose=[rail.x+rail.width/2,rail.y+rail.height*7/15]
  if(touch)await page.touchscreen.tap(...choose)
  else await page.mouse.click(...choose)
  await step(18);await shot('aim')
  assert.equal(await get('#depth'),'7 м')
  assert.match(await get('#pull'),/Подсечь/i)
  if(touch)await page.touchscreen.tap(...await point('#pull'))
  else await page.keyboard.press('Space')
  await step(5);await shot('pull')
  assert.match(await get('#target'),/Окунь/)
  await page.mouse.move(...await point('#pull'));await page.mouse.down()
  await step(55);await page.mouse.up()
  await step(18);await shot('result')
  assert.equal(await page.locator('#keep').isVisible(),true)
  assert.match(await get('#sell'),/120/);await click('#tank');await step(20);await shot('base')
  await page.reload()
  await page.waitForFunction(()=>!document.querySelector('main').hidden,undefined,{polling:100})
  await step(2)
  assert.match(await get('#rate'),/1/)
  console.log('First catch + saved tank',touch)
  const edge=()=>page.locator('#track').evaluate(el=>parseFloat(getComputedStyle(el).getPropertyValue('--edge'))/100)
  await click('#train');await step(1)
  assert.ok(Math.abs(await edge()-trainingEdge(1))<.00001)
  await click('#hit');assert.match(await get('#trainHint'),/Рано/)
  assert.equal(await get('#trainProgress'),'0 / 3')
  await step(5);await shot('train')
  assert.match(await get('#trainHint'),/Сейчас/)
  // Press while green, release during the NEXT green crossing; no second score.
  await page.mouse.move(...await point('#hit'));await page.mouse.down()
  assert.equal(await get('#trainProgress'),'1 / 3')
  await step(13);await page.mouse.up()
  assert.equal(await get('#trainProgress'),'1 / 3')
  if(touch)await page.touchscreen.tap(...await point('#track'))
  else await page.mouse.click(...await point('#track'))
  assert.equal(await get('#trainProgress'),'2 / 3')
  await step(13)
  if(touch)await page.touchscreen.tap(...await point('#hit'))
  else await page.keyboard.press('Space')
  assert.match(await get('#trainHint'),/Новый уровень/)
  assert.equal(await get('#trainDepth'),'16 м')
  assert.ok(Math.abs(await edge()-trainingEdge(2))<.00001)
  assert.equal(await get('#trainProgress'),'0 / 3')
  assert.equal(await page.locator('#training').isVisible(),true)
  await step(5);await shot('trained')
  await step(9);await click('#hit');await click('#hit')
  assert.equal(await get('#trainProgress'),'1 / 3')
  await step(13);await page.keyboard.press('Space')
  await step(13);await click('#hit')
  assert.equal(await get('#trainDepth'),'17 м')
  await step(13);await click('#hit')
  if(touch)await page.touchscreen.tap(...await point('#leaveTrain'))
  else await click('#leaveTrain')
  await step(4)
  assert.equal(await page.locator('#prompt').isVisible(),true)
  assert.match(await get('#prompt'),/Тренировка/)
  await page.reload()
  await page.waitForFunction(()=>!document.querySelector('main').hidden,undefined,{polling:100})
  await click('#train')
  assert.ok(Math.abs(await edge()-trainingEdge(3))<.00001)
  assert.equal(await get('#trainProgress'),'1 / 3')
  assert.equal(await get('#trainDepth'),'17 м')
  await click('#leaveTrain')
  console.log('Continuous training, manual exit and partial save passed',touch)
  await legacyDepth(30)
  await click('#cast');await step(110)
  const carp=await point('#tags span:nth-child(4)')
  if(touch)await page.touchscreen.tap(...carp)
  else await page.mouse.click(...carp)
  await step(10)
  assert.match(await get('#target'),/карп/)
  await page.keyboard.down('Space');await step(26);await page.keyboard.up('Space')
  assert.match(await get('#pull'),/Трактор/i)
  await page.keyboard.press('Space');await step(32);await shot('tractor')
  await page.keyboard.down('Space');await step(90);await page.keyboard.up('Space')
  assert.match(await get('#name'),/карп/)
  await click('#sell');await click('#shop');await click('[data-action="rod 1"]')
  await click('#close')
  assert.match(await get('#limit'),/Прилив/)
  console.log('Tractor + sale + rod',touch)
  if(!touch){
    await click('#shop');await click('[data-action="rod 0"]');await click('#close')
    await click('#garage')
    for(const key of Object.keys(variants))await click(`[data-action="vehicle ${key} 1"]`)
    await click('#close')
    await legacyDepth(60)
    await click('#train');await step(6);await click('#hit')
    await step(13);await click('#hit');await step(13);await click('#hit')
    assert.equal(await get('#trainDepth'),'61 м')
    assert.equal(await page.locator('#hit').isVisible(),true)
    await click('#leaveTrain')
    await click('#cast');await step(21);await shot('shells');await click('#skip')
    await step(211)
    await page.keyboard.down('w');await step(6);await page.keyboard.up('w')
    await page.keyboard.press('Space');await step(2)
    assert.match(await get('#target'),/Листохвост/)
    await page.keyboard.down('Space');await step(25);await page.keyboard.up('Space')
    for(const [stage,base] of stages.entries()){
      const [id,name]=variants[stage]??base
      assert.match(await get('#pull'),/Вызвать/i)
      await page.mouse.click(...await point('#pull'));await step(stage===2?48:31)
      assert.equal(await get('#target'),name)
      await shot(id)
      await page.keyboard.down('Space');await step(29);await page.keyboard.up('Space')
    }
    await step(15)
    assert.equal(await page.locator('#keep').isVisible(),true)
    assert.match(await get('#name'),/Листохвост/)
    console.log('All nine stages passed')
  }
  // Simulate opening a v0.1 save with two occupied tanks and five boxed fish.
  await page.addInitScript(()=>{
    if(sessionStorage.seeded)return
    sessionStorage.seeded='yes'
    const key='ice-brigade-local-v1',p=JSON.parse(localStorage.getItem(key))
    const fish=Array.from({length:7},(_,kind)=>({id:kind+1,kind,weight:kind+1,price:60}))
    p.tanks=fish.slice(0,2);p.box=fish.slice(2);p.caught=7
    localStorage.setItem(key,JSON.stringify(p))
  })
  await page.reload()
  await page.waitForFunction(()=>!document.querySelector('main').hidden,undefined,{polling:100})
  await click('#base');await click('[data-action="base"]');await step(3)
  assert.equal(await page.locator('.tankGrid>div').count(),6)
  assert.equal(await page.locator('.tankGrid button').count(),2)
  for(let i=3;i<=6;i++){
    await click('[data-action="box"]');await click('[data-action="move '+i+'"]')
  }
  await step(10);await shot('full')
  assert.match(await get('#heading'),/24/)
  await click('[data-action="box"]');await click('[data-action="move 7"]')
  await click('[data-action="place 7 5"]')
  await page.reload()
  await page.waitForFunction(()=>!document.querySelector('main').hidden,undefined,{polling:100})
  await step(2)
  assert.match(await get('#rate'),/29/)
  await click('#base');await click('[data-action="box"]')
  assert.equal(await page.locator('[data-action="move 6"]').count(),1)
  console.log('Old save, six aquariums, swap and reload passed',touch)
  await page.close()
 }
}finally{await browser.close()}
assert.deepEqual(errors,[])


