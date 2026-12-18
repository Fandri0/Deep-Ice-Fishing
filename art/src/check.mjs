import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1350,height:820}})
page.on('pageerror',e=>console.log('ERROR',e))
page.on('console',m=>console.log(m.text().slice(0,140)))
await page.goto(pathToFileURL(process.cwd()+'/viewer.html').href+'?proof')
await page.waitForFunction(()=>window.ready,undefined,{timeout:15000})
const render=async(...a)=>page.evaluate(p=>window.shot(...p),a)
const titles=JSON.parse(fs.readFileSync('models/catalog.json'))
for(const [file,dir] of [['skin',[0,.095,1]],['../tmp/turn',[.79,.22,1]],['../tmp/back',[-.51,.23,-1]]]){
 const url=await render(0,690,920,dir,.875,-1)
 fs.writeFileSync(file+'.png',Buffer.from(url.split(',')[1],'base64'))
}
const all=[]
for(let i=0;i<19;i++){
 const rod=i>=2&&i<=6
 const url=await render(i,rod?920:640,rod?232:470)
 all.push('<figure class="f'+i+'"><img src="'+url+'"><figcaption>'+titles[i].title+'</figcaption></figure>')
}
const bay=await page.evaluate(()=>window.bayShot(1600,900,[1.29,2.48,6.99],[.32,1.15,-.04],59))
fs.writeFileSync('bay.png',Buffer.from(bay.split(',')[1],'base64'))
const sheet=await browser.newPage({viewport:{width:1500,height:1300}})
await sheet.setContent(`<style>*{box-sizing:border-box;margin:0}body{background:#e4f3f8;padding:32px 48px;color:#193650;font:600 21px Arial}header{display:flex;align-items:center;justify-content:space-between;font-size:19px;letter-spacing:2px;color:#246183}h1{font:900 48px Arial;color:#152e46;letter-spacing:-2px}b{color:#e75b2e}section{display:grid;grid-template-columns:repeat(4,1fr);border-top:2px solid #bcdae7;margin-top:17px;padding-top:12px}figure{text-align:center;min-width:0}img{display:block;width:100%;height:100%;object-fit:contain}figcaption{font-size:19px;margin-top:3px}section figure{height:225px;margin:0 0 36px}.first{grid-template-columns:1fr 1fr 1fr 1.5fr;grid-template-rows:repeat(5,90px)}.first figure{grid-row:1 / span 5;margin:0;height:406px}.first .rod{grid-row:auto;grid-column:4;height:88px;display:flex;align-items:center;justify-content:space-between}.rod img{width:76%}.rod figcaption{font-size:16px}article{display:grid;grid-template-columns:repeat(4,1fr);margin:0 0 32px}article figure{height:188px}</style><header><h1>Ледовая <b>бригада</b></h1>19 МОДЕЛЕЙ &nbsp; / &nbsp; 1 БУХТА</header><section class="first">${[0,1,16,2,3,4,5,6].map(i=>i<=1||i===16?all[i]:all[i].replace('class="','class="rod ')).join('')}</section><section>${all.slice(8,16).join('')}</section><article>${[17,18,7].map(i=>all[i]).join('')}<figure><img src="${await render(1,640,470,[-1,.5,-1.3])}"><figcaption>Задняя лебёдка</figcaption></figure></article>`)
await sheet.screenshot({path:'preview.png',fullPage:true})
await page.goto(pathToFileURL(process.cwd()+'/viewer.html').href)
await page.waitForFunction(()=>window.ready)
await page.screenshot({path:'../tmp/hero.png'})
await page.selectOption('#extra','6')
await page.selectOption('#clip','2')
await page.waitForTimeout(345)
await page.screenshot({path:'../tmp/pull.png'})
await page.locator('nav button').first().click()
await page.screenshot({path:'../tmp/overview.png'})
await page.setViewportSize({width:390,height:844})
await page.selectOption('#mobile','18')
await page.selectOption('#extra','13')
await page.screenshot({path:'../tmp/mobile.png'})
}finally{await browser.close()}
