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
 await p.evaluate(()=>{events.push(...['turn/start','step/start','tool/call'].map((type,i)=>({event:{type,seq:20+i,time:Date.now(),data:i===2?{callId:'a',name:'bash',arguments:JSON.stringify({description:'Check local notes for deployment target discussion',command:'rg -n "deployment" notes/'})}:{}}})));emit()})
 await p.waitForTimeout(350);console.log(errors)
 await p.waitForSelector('#monitor');assert.equal(await p.innerText('#excerpt'),'执行命令')
 await p.click('#notebook');await p.waitForSelector('#history');await p.keyboard.press('Escape')
 await p.waitForSelector('#history',{state:'hidden'})
 await p.click('#monitor');assert((await p.innerText('#terminalText')).includes('deployment'))
 await p.waitForTimeout(1950);await p.locator('section main').screenshot({path:'dist/window.png'})
 assert(await p.isHidden('#history'))
 await p.click('#monitor');assert(await p.isHidden('#terminalText'))
 const r=await p.locator('#monitor').boundingBox()
 await p.mouse.click(r.x+r.width/2,r.y+r.height-4);assert(await p.isVisible('#terminalText'))
 await p.evaluate(()=>{events.push({event:{type:'tool/call',seq:23,data:{name:'bash',callId:'b',arguments:{command:'echo password=hidden123'}}}});emit()})
 await p.waitForTimeout(200);assert(!(await p.innerText('#terminalText')).includes('hidden123'))
 await p.evaluate(()=>{events.push({event:{type:'turn/end',seq:24,data:{reason:{kind:'completed'}}}});emit()})
 await p.waitForTimeout(350);assert(await p.isHidden('#detail'));assert(await p.isHidden('#terminalText'));await p.click('#monitor');assert(await p.isHidden('#history'));await p.click('#monitor')
 await p.locator('section main').screenshot({path:'dist/desk.png'})
 await p.click('#radio');assert(await p.isVisible('#history'))
 assert.deepEqual(errors,[]);console.log('projection ok')
 }finally{await b.close()}})()
