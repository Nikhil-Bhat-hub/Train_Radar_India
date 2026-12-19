const {chromium}=require('playwright-core'),assert=require('assert').strict
const {pathToFileURL}=require('url')
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const c=await b.newContext({viewport:{width:1365,height:820},permissions:['geolocation'],geolocation:{longitude:77.22,latitude:28.61,accuracy:15}})
 const p=await c.newPage();p.setDefaultTimeout(15000)
 const errors=[]
 p.on('pageerror',e=>{console.log('error',e.message.slice(0,240));errors.push(e.message)})
 await p.goto(pathToFileURL(require('path').resolve('dist/index.html')).href)
 await p.waitForTimeout(3000)
 await p.locator('.row').first().click()
 await p.waitForTimeout(1100)
 await p.getByRole('button',{name:'3D',exact:true}).click()
 await p.waitForTimeout(6700)
 await p.screenshot({path:'train3d.png'})
 await p.locator('.ride button').click()
 await p.waitForTimeout(2000)
 const msg=await p.locator('.ride small').innerText()
 console.log(msg)
 assert.ok(msg.includes('accuracy'))
 await p.locator('.ride button').click()
 assert.equal(errors.length,0)
 console.log('GPS test passed')
 }finally{await b.close()}
}
run()
