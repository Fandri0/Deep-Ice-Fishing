import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader'],headless:true})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:960,height:550}})
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await page.click('#all')
 for(let k=1;k<=9;k++){
  await page.waitForFunction(n=>document.getElementById('index').textContent.startsWith('0'+n),k,{timeout:45000})
  console.log(new Date().toISOString(),await page.locator('#title').innerText())
  assert.deepEqual(errors,[])
 }
 await page.waitForSelector('#result:visible',{timeout:45000})
 assert.equal(await page.locator('#rank').textContent(),'HUGE')
 assert.deepEqual(errors,[])
 console.log('Nine stages and giant catch completed')
}finally{await browser.close()}
