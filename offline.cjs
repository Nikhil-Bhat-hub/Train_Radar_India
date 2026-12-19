const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
const assert=require('assert').strict
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-webgl']})
 try{
 const page=await b.newPage({viewport:{width:1366,height:768}})
 const errs=[]
 page.on('pageerror',e=>errs.push(e.message))
 await page.route(/^https?:/,route=>route.abort())
 await page.goto(pathToFileURL(require('path').resolve('dist/index.html')).href)
 await page.waitForTimeout(2400)
 assert.ok(await page.getByText('2D only',{exact:false}).count())
 assert.equal(await page.locator('.row').count(),5)
 await page.locator('.row').first().click()
 await page.waitForTimeout(900)
 assert.ok(await page.getByText('Full route').isVisible())
 assert.deepEqual(errs,[])
 console.log('Offline fallback passed')
 }finally{await b.close()}
}
run()
