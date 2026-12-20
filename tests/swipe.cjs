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
 await p.waitForTimeout(90);console.log(errors)
 await p.waitForSelector('#monitor');assert.equal(await p.innerText('#excerpt'),'执行命令')
 await p.evaluate(()=>{
 window.lines=[];window.samples=[]
 const proto=CanvasRenderingContext2D.prototype,orig=proto.fillText
 proto.fillText=function(...args){if(args[1]===.75&&args[2]===2.83){lines.push(args[0]);samples.push([args[0],this.getTransform().f])}return orig.apply(this,args)}
 window.pushCmd=id=>{events.push({event:{type:'tool/call',seq:events.length+50,data:{name:'bash',callId:id,arguments:{command:id}}}});emit()}
 pushCmd('skip')
 })
 await p.waitForTimeout(110);await p.evaluate(()=>pushCmd('latest'))
 await p.waitForTimeout(200);// Two pages are drawn concurrently. Check the movement of the outgoing page,
 // rather than assuming the last fillText call is the first visible row.
 const starts=await p.evaluate(()=>samples.filter(([text])=>text.startsWith('rg')).map(([,y])=>y))
 assert(starts.length>=3&&starts[0]>starts.at(-1))
 assert(!(await p.evaluate(()=>lines.includes('latest')||lines.includes('skip'))))
 await p.waitForTimeout(390);assert.equal(await p.evaluate(()=>lines.at(-1)),'latest');assert(!(await p.evaluate(()=>lines.includes('skip'))));await p.waitForTimeout(720)
 await p.evaluate(()=>{samples=[]})
 await p.waitForTimeout(850)
 const coords=await p.evaluate(()=>samples.filter(([t])=>t==='latest').map(([,y])=>y))
 assert(coords.length>8&&new Set(coords).size===1)
 assert.deepEqual(errors,[]);console.log('motion + short commands OK')
 }finally{await b.close()}})()
