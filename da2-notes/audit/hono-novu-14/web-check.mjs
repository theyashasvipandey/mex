import {chromium} from 'file:///C:/Users/yasha/MEX/mex/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
for(const width of [1280,390]){
 const p=await b.newPage({viewport:{width,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(pathToFileURL('C:/Users/yasha/MEX/reports/Learn Deeper on Hono and Novu.html').href)
 const read=()=>p.locator('.rule:visible').count()
 assert.equal(await read(),139)
 await p.getByLabel('Repository').selectOption('novu')
 await p.getByLabel('Version').selectOption('candidate')
 await p.getByLabel('Judgment').selectOption('Both')
 assert.equal(await read(),21)
 await p.getByLabel('Search rules').fill('tenantId')
 assert.ok(await read()>0)
 await p.locator('.rule:visible>summary').first().click()
 assert.equal(await p.locator('details.rule[open]').count(),1)
 console.log(width,await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,header:document.querySelector('h2').textContent,rows:document.querySelectorAll('tr').length})),errors)
 assert.equal(errors.length,0)
}
}finally{await b.close()}
