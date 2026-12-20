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

 window.childStreams={};window.reads=0;window.released=0
 const sessions={retain(id){
    const entries=[{event:{type:'turn/start'}},{event:{type:'step/start'}},{event:{type:'tool/call',data:{name:'read',callId:id,arguments:{path:'./src/chapter-'+id+'.md'}}}}]
    const stream=childStreams[id]={entries,getSnapshot(){reads++;return {entries}},subscribe(f){this.send=f;return ()=>this.send=null}}
    return {ready:Promise.resolve({eventSource:stream}),release(){released++}}
 },binding:()=>({eventSource:source,session:{projections}})}
 window.reply=seq=>{entries.push({event:{type:'assistant/message',seq,data:{message:{content:[{type:'text',text:'same reply'}]}}}});emit()}
 m.factory(()=>React).apply({sessions,slots:{inject:(k,f)=>f(),register:(opt,Comp)=>{
 const list={byId:{m:{id:'m',retainedBy:{mainView:1}}}}
 const data={useSessions:f=>f(list),useSessionStatus:f=>f(new Map(catalog.map(a=>[a.id,{running:a.busy}])))}
 window.view=(key='')=>root.render(h('main',{'data-conversation-variant':'main',style:{height:'100dvh'}},h(Comp,data,h('div',{'data-conversation-scroll':''},h('div',{id:'plain'},'plain'),h('div',{'data-composer-seat':''},key?h('div',{'data-approval-key':key},h('button',{id:'deny',onClick:()=>view()},'拒绝')):h('div',{className:'composer'},
 window.goal!==false&&h('div',{'data-goal-bar':''},h('div',{style:{display:'flex',gap:10}},h('span',{className:'B-froG_goalGlyph'}),h('span',{className:'B-froG_label'},window.goal||'进行中的目标'),h('span',{className:'B-froG_objective'},'在当前工作区完成《The Rust Programming Language》全书简体中文翻译'),h('button',{id:'goal-action',onClick:()=>window.tapped=true},'暂停'))),
 h('div',{'data-composer-card':''},h('textarea',{'data-composer-input':'',placeholder:'发消息或创建任务，/ 调用指令，@ 文件或对话'}),h('footer',{},'＋　 完全权限 ﹀',h('span',{},'DeepSeek-V4.1-Flash ﹀　 ↑')))))))))
 view()
 }}})
 }}
 })
 await p.addScriptTag({path:process.argv[2]})
 await p.waitForSelector('#radio')
 await p.addStyleTag({content:`
 body{margin:0;font:14px system-ui;color:#606570}
 .composer{max-width:852px;display:flex;flex-direction:column;gap:5px;margin:auto}
 [data-goal-bar]{display:flex;align-items:center;padding-inline:15px;height:36px;gap:10px;background:#f7f8fa;border-radius:10px}
 [data-goal-bar] span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
 [data-composer-card]{padding:14px;background:white;border-radius:24px}
 textarea{border:none;font:14px system-ui;width:100%;resize:none;height:41px}
 footer{display:flex;justify-content:space-between;margin-block:6px 2px}
 `})
 await p.evaluate(()=>{
   window.catalog=Array.from({length:8},(_,i)=>({id:'agent'+i,name:'Translator '+i,label:'翻译第'+(i+1)+'章',busy:true}))
   events.push({event:{type:'turn/start',time:Date.now(),seq:2}},{event:{type:'tool/call',seq:3,data:{callId:'m',name:'wait_agent',arguments:{}}}})
   relist();view();emit()
 })
 const workers=p.locator('#spots .hit:visible')
 await p.waitForTimeout(1400)
 assert.equal(await workers.count(),9)
 await workers.nth(0).click()
 await p.waitForSelector('#items')
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Performance.enable')
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(({name,value})=>[name,value]))
 const before=await metrics()
 const stats=await p.evaluate(async()=>{
   const d=document.querySelector('.sunset-place>div').shadowRoot
   const el=d.querySelector('#items'),first=el.firstElementChild
   const wait=()=>new Promise(r=>requestAnimationFrame(r))
   const proto=CanvasRenderingContext2D.prototype,orig=proto.measureText
   let measures=0,mutations=0
   proto.measureText=function(...a){measures++;return orig.apply(this,a)}
   const obs=new MutationObserver(records=>mutations+=records.length)
   obs.observe(el,{subtree:true,characterData:true,childList:true})
   reads=0
   const times=[]
   let prev=await wait()
   for(let frame=0;frame<40;frame++){
     for(const [id,s] of Object.entries(childStreams))for(let j=0;j<4;j++){
       // The first employee's detail should stay untouched by other workers.
       s.entries.push({event:{type:id==='agent0'?'assistant/live-chunk':'step/start',data:{chunk:{type:'text-delta',text:'好'}}}})
       s.send()
     }
     const stamp=await wait()
     times.push(stamp-prev);prev=stamp
   }
   await wait();await wait()
   proto.measureText=orig;obs.disconnect()
   return {reads,measures,mutations,stable:first===el.firstElementChild,p95:+times.sort((a,b)=>a-b)[37].toFixed(1)}
 })
 const after=await metrics()
 for(const key of ['TaskDuration','LayoutDuration','ScriptDuration','LayoutCount'])stats[key]=Math.round((after[key]-before[key])*(key==='LayoutCount'?1:1000))
 console.log(process.argv[2],stats)
 if(!process.env.BASELINE){assert.equal(stats.reads,320);assert(stats.stable);assert.equal(stats.mutations,0)}
 await p.click('#close')
 await workers.nth(1).click()
 assert.match(await p.innerText('#items'),/第 161 步/)
 await p.screenshot({path:'dist/team-check.png'})
 await p.click('#close')
 await p.evaluate(()=>{catalog=catalog.map(a=>({...a,busy:false}));relist();view()})
 await p.waitForFunction(()=>released===8)
 assert.deepEqual(errors,[])
 }finally{await b.close()}})()
