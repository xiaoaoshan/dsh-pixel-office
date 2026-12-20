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
 await p.evaluate(()=>{
 window.add=(type,data={})=>{events.push({event:{type,seq:events.length+1,data,time:Date.now()}});emit()}
 window.delta=(text,type='text-delta')=>add('assistant/live-chunk',{attemptId:'a',chunk:{text,type}})
 add('turn/start');delta('private','reasoning-delta')
 })
 await p.waitForTimeout(130);assert(await p.isHidden('#report'))
 await p.evaluate(()=>delta('首先'))
 await p.waitForSelector('#report');assert(await p.isHidden('#reader'))
 assert.equal((await p.innerText('#excerpt')).trim(),'首先')
 await p.evaluate(()=>delta('，检查 **文件**'))
 await p.waitForTimeout(140)
 assert.equal((await p.innerText('#excerpt')).trim(),'首先，检查 文件')
 assert(await p.isHidden('#reader'))
 await p.evaluate(()=>delta('继续核实原始材料。'.repeat(40)))
 await p.waitForSelector('#full');assert((await p.innerText('#full')).includes('继续核实'))
 await p.click('#fold')
 await p.evaluate(()=>delta('。'))
 await p.waitForTimeout(120);assert(await p.isHidden('#reader'))
 await p.evaluate(()=>{add('assistant/message',{message:{content:[{type:'text',text:'首先，检查 **文件**。'}]}});add('turn/end',{reason:{kind:'completed'}})})
 await p.waitForTimeout(140);assert(await p.isHidden('#reader'));assert(await p.isHidden('#report'));assert.deepEqual(errors,[]);console.log('stream passed')
 }finally{await b.close()}})()
