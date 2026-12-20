const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:850}})
 p.setDefaultTimeout(2300)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('about:blank')
 for(const path of ['node_modules/react/umd/react.production.min.js','node_modules/react-dom/umd/react-dom.production.min.js'])await p.addScriptTag({path})
 await p.evaluate(()=>{
 window.__ModuleLoader__={load(m){
 const h=React.createElement,root=ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
 const entries=[{event:{type:'assistant/message',seq:1,data:{message:{content:[{type:'text',text:'answer'}]}}}}]
 window.events=entries;const source={getSnapshot:()=>({entries}),subscribe(fn){window.emit=fn}}
 window.catalog=[]
 const projections={faceOf:key=>({getSnapshot:()=>key==='subagentCatalog'?catalog:undefined,subscribe(fn){if(key==='subagentCatalog')window.relist=fn}})}
 const sessions={binding:()=>({eventSource:source,session:{projections}})}
 window.reply=seq=>{entries.push({event:{type:'assistant/message',seq,data:{message:{content:[{type:'text',text:'same reply'}]}}}});emit()}
 m.factory(()=>React).apply({sessions,slots:{inject:(k,f)=>f(),register:(opt,Comp)=>{
 const list={byId:{m:{id:'m',retainedBy:{mainView:1}}}}
 const data={useSessions:f=>f(list),useSessionStatus:f=>f(new Map([['kid',{running:window.busy}]]))}
 window.view=(key='')=>root.render(h('main',{'data-conversation-variant':'main',style:{height:'800px'}},h(Comp,data,h('div',{'data-conversation-scroll':''},h('div',{id:'plain'},'plain'),h('div',{'data-composer-seat':''},key?h('div',{'data-approval-key':key},h('button',{id:'deny',onClick:()=>view()},'拒绝')):h('textarea',{'data-composer-input':''}))))))
 view()
 }}})
 }}
 })
 await p.addScriptTag({path:'dist/client.js'})
await p.waitForSelector('#radio')
await p.evaluate(()=>{events.splice(0,1,...['先检查现有译稿。','先试译附录 A。','已找到 **四份译稿**。','保留所有代码和链接。'].map((text,i)=>({event:{seq:i+1,type:i%2?'user/message':'assistant/message',data:i%2?{source:{kind:'user'},content:[{type:'text',text}]}:{message:{content:[{type:'text',text}]}}}})));emit()})
await p.click('#radio');await p.waitForSelector('#history .mine');await p.waitForTimeout(300)
for(const width of [1150,390]){
await p.setViewportSize({width,height:850});await p.waitForTimeout(140)
const rows=await p.locator('#history .msg').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().x))
assert(rows[1]>rows[0]);assert.equal(await p.locator('#history .mine').count(),2);assert.equal(await p.locator('#history strong').count(),1)
if(width===1150)await p.locator('#command').screenshot({path:'dist/chat-preview.png'})
}
assert.equal(await p.locator('#journal').count(),0)
const frame=await p.locator('section main').boundingBox()
await p.mouse.click(frame.x+12,frame.y+90);assert(await p.isHidden('#command'))
await p.click('#radio');await p.keyboard.press('Escape');assert(await p.isHidden('#command'))
assert.deepEqual(errors,[]);console.log('chat passed')
}finally{await b.close()}})()
