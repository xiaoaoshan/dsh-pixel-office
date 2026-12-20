const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
   const p=await b.newPage({viewport:{width:1200,height:670}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(3000)
   await p.goto(pathToFileURL('dist/studio.html').href)
   await p.click('#report')
   const count=p.locator('#spots .hit:visible')
   for(let i=0;i<14;i++){
     await p.click('#step')
     assert.equal(await count.count(),[4,4,5,3,1,9,1][i%7])
     if(i===5){await p.waitForTimeout(1300);await p.screenshot({path:'dist/preview.png'})}
   }
   assert.deepEqual(errors,[])
   console.log('offline preview 14 steps passed')
 }finally{await b.close()}
})()
