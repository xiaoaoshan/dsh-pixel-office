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
 const sessions={retain:id=>({ready:Promise.resolve({eventSource:{subscribe:()=>()=>{},getSnapshot:()=>({entries:[{event:{type:'step/start'}},{event:{type:'tool/call',data:{name:id==='agent0'?'read':'write',callId:id,arguments:{path:id+'.md'}}}}]})}}),release:()=>window.released++}),binding:()=>({eventSource:source,session:{projections}})}
 window.reply=seq=>{entries.push({event:{type:'assistant/message',seq,data:{message:{content:[{type:'text',text:'same reply'}]}}}});emit()}
 m.factory(()=>React).apply({sessions,slots:{inject:(k,f)=>f(),register:(opt,Comp)=>{
 const list={byId:{m:{id:'m',retainedBy:{mainView:1}}}}
 const data={useSessions:f=>f(list),useSessionStatus:f=>f(new Map(catalog.map(a=>[a.id,{running:a.busy}])))}
 window.view=(key='')=>root.render(h('main',{'data-conversation-variant':'main',style:{height:'800px'}},h(Comp,data,h('div',{'data-conversation-scroll':''},h('div',{id:'plain'},'plain'),h('div',{'data-composer-seat':''},key?h('div',{'data-approval-key':key},h('button',{id:'deny',onClick:()=>view()},'拒绝')):h('textarea',{'data-composer-input':''}))))))
 view()
 }}})
 }}
 })
 await p.addScriptTag({path:'dist/client.js'})
 await p.waitForSelector('#radio')
 await p.evaluate(()=>{
 window.setTeam=n=>{window.catalog=Array.from({length:8},(_,i)=>({id:'agent'+i,name:'Translator '+i,label:'翻译第'+(i+1)+'章并校对术语和目录',busy:i<n}));relist();view()}
 events.push({event:{type:'turn/start',seq:2,time:Date.now(),data:{}}});emit();setTeam(8)
 window.released=0
 events.push({event:{type:'tool/call',seq:3,data:{name:'wait_agent',callId:'wait',arguments:'{}'}}});emit()
 })
 await p.waitForTimeout(1450);console.log(errors.slice(0,2));assert.deepEqual(errors,[])
 assert.match(await p.innerText('#excerpt'),/等 8 位/)
 await p.screenshot({path:'dist/waiting.png'})
 let buttons=p.locator('#spots .hit:visible')
 assert.match(await buttons.nth(0).getAttribute('title'),/读取文件/)
 assert.match(await buttons.nth(1).getAttribute('title'),/写入文件/)
 await buttons.nth(0).click();assert.match(await p.innerText('#items'),/agent0.md/);await p.click('#close')
 await p.evaluate(()=>setTeam(1));await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>released),7)
 assert.match(await p.innerText('#excerpt'),/小丑鱼工作中/)
 await p.evaluate(()=>setTeam(0));await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>released),8)
 assert.equal(await p.innerText('#excerpt'),'等待回信')
 assert.deepEqual(errors,[]);console.log('progress OK')
 }finally{await b.close()}})()
