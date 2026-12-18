import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader'],headless:true})
const errors=[]
try {
for(let mobile of [false,true]){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},isMobile:mobile,hasTouch:mobile})
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.goto(pathToFileURL(process.cwd()+'/index.html').href)
 const click=async q=>mobile?page.locator(q).tap():page.locator(q).click()
 await page.waitForSelector('#controls:visible',{timeout:12000})
 await page.waitForTimeout(420)
 await page.screenshot({path:'../../tmp/start'+mobile+'.jpg',quality:94})
 if(!mobile){
  await page.keyboard.down('a');await page.waitForTimeout(250);await page.keyboard.up('a')
  await page.keyboard.press('Escape')
 }
 await click('#menu')
 assert.equal(await page.locator('#list button').count(),9)
 await click('#list button:nth-child(6)')
 assert.equal(await page.locator('#title').innerText(),'Ледяной дракон')
 await click('#inspect')
 await click('#again')
 await click('#next')
 assert.equal(await page.locator('#title').innerText(),'Инопланетный корабль')
 await click('#home')
 await click('#cast')
 await page.waitForSelector('#luck:visible')
 await click('#skip')
 assert.equal(await page.locator('#title').innerText(),'Трактор')
 await click('#home')
 await click('#all')
 for(let k=0;k<9;k++)await click('#next')
 await page.waitForSelector('#result:visible')
 await page.waitForTimeout(1850)
 await page.screenshot({path:'../../tmp/result'+mobile+'.jpg',quality:94})
 await click('#skip')
 await page.waitForSelector('#controls:visible')
 console.log(mobile?'touch':'desktop','passed',errors)
 await page.close()
}
}finally{await browser.close();assert.deepEqual(errors,[])}
