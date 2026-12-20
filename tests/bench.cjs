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
 await p.addScriptTag({path:process.argv[2]})
 await p.waitForSelector('#radio')
 await p.evaluate(stress=>{
 const d=document.querySelector('.sunset-place>div').shadowRoot
 window.q=s=>d.querySelector(s)
 window.add=(type,data={})=>events.push({event:{type,seq:events.length+1,data,time:Date.now()}})
 for(let i=0;i<36;i++){
  add('assistant/message',{message:{content:[{type:'text',text:'上轮已完成，参考下文。'.repeat(480)}]}})
  for(let j=0;j<140;j++)add('step/start')
 }
 add('turn/start')
 if(stress) for(let i=0;i<200;i++){
    add('step/start')
    add('tool/call',{name:'write',callId:i,arguments:JSON.stringify({path:'example-'+i+'.md',content:'示例正文'.repeat(850)})})
    add('tool/result',{message:{source:{callId:i}}})
 }
 add('step/start')
 window.chunk=text=>{add('assistant/live-chunk',{attemptId:'a',chunk:{type:'text-delta',text}});emit()}
 chunk('### 测试\n'+'这是一段尚未完成的回答，正在继续撰写。\n\n'.repeat(100))
 },!!process.env.STRESS)
 await p.waitForSelector('#full')
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Performance.enable')
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(({name,value})=>[name,value]))
 const before=await metrics()
 const stats=await p.evaluate(async()=>{
 let diffs=0,mutations=0;
 const el=q('#full'), first=el.firstElementChild
 el.scrollTop=250
 const pos=el.scrollTop,selection=window.getSelection()
 selection.removeAllRanges()
 const range=document.createRange()
 range.selectNodeContents(first)
 selection.addRange(range)
 const observer=new MutationObserver(records=>{mutations+=records.length})
 observer.observe(el,{childList:true,subtree:true,characterData:true})
 const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const start=performance.now(),times=[],notify=[]
 let prev=start
 for(let i=0;i<48;i++){
   const t=performance.now()
   for(let j=0;j<8;j++)chunk('字')
   notify.push(performance.now()-t)
   await wait()
   times.push(performance.now()-prev);prev=performance.now()
   if(el.firstElementChild!==first)diffs++
 }
 const elapsed=performance.now()-start
 await new Promise(r=>setTimeout(r,175))
 const p95=a=>a.sort((x,y)=>x-y)[Math.floor(a.length*.95)]
 return {elapsed:Math.round(elapsed),p95Frame:+p95(times).toFixed(1),notifications:Math.round(notify.reduce((a,b)=>a+b)),diffs,mutations,selection:selection.toString(),scrollDelta:el.scrollTop-pos,delivered:el.textContent.trimEnd().endsWith('字'.repeat(384))}
 })
 const after=await metrics()
 for(const key of ['TaskDuration','LayoutDuration','ScriptDuration','LayoutCount'])stats[key]=Math.round((after[key]-before[key])*(key==='LayoutCount'?1:1000))
 console.log(process.argv[2],stats,errors)
 assert(stats.delivered)
 if(!process.env.BASELINE){
   assert.equal(stats.selection,'测试')
   assert.equal(stats.scrollDelta,0)
   assert.equal(stats.diffs,0)
 }
 await p.evaluate(()=>{window.getSelection().removeAllRanges();chunk('\n\n**校对');chunk('完毕**')})
 await p.waitForSelector('#full strong')
 await p.click('#fold')
 await p.click('#notebook')
 const dialog=await p.evaluate(async()=>{
   const area=q('#history')
   area.scrollTop=500
   const scrollTop=area.scrollTop,first=area.firstElementChild,tail=area.lastElementChild
   for(let i=0;i<16;i++){
     chunk('一段新内容')
     await new Promise(r=>requestAnimationFrame(r))
   }
   await new Promise(r=>setTimeout(r,90))
   return {persistent:area.firstElementChild===first&&tail===area.lastElementChild,
     scrollDelta:area.scrollTop-scrollTop,delivered:area.lastElementChild.textContent.trimEnd().endsWith('一段新内容'.repeat(16))}
 })
 console.log('history',dialog)
 if(!process.env.BASELINE)assert.deepEqual(dialog,{persistent:true,scrollDelta:0,delivered:true})
 assert.deepEqual(errors,[])
 }finally{await b.close()}})()
