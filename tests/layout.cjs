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
 window.view=(key='')=>root.render(h('main',{'data-conversation-variant':'main',style:{height:'100dvh'}},h(Comp,data,h('div',{'data-conversation-scroll':''},h('div',{id:'plain'},'plain'),h('div',{'data-composer-seat':''},key?h('div',{'data-approval-key':key},h('button',{id:'deny',onClick:()=>view()},'拒绝')):h('div',{className:'composer'},
 window.goal!==false&&h('div',{'data-goal-bar':''},h('div',{style:{display:'flex',gap:10}},h('span',{className:'B-froG_goalGlyph'}),h('span',{className:'B-froG_label'},window.goal||'进行中的目标'),h('span',{className:'B-froG_objective'},'在当前工作区完成《The Rust Programming Language》全书简体中文翻译'),h('button',{id:'goal-action',onClick:()=>window.tapped=true},'暂停'))),
 h('div',{'data-composer-card':''},h('textarea',{'data-composer-input':'',placeholder:'发消息或创建任务，/ 调用指令，@ 文件或对话'}),h('footer',{},'＋　 完全权限 ﹀',h('span',{},'DeepSeek-V4.1-Flash ﹀　 ↑')))))))))
 view()
 }}})
 }}
 })
 await p.addScriptTag({path:'dist/client.js'})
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
 const curl='curl -fL --retry 3 --max-time 180 https://codeload.github.com/rust-lang/book/zip/refs/heads/main -o rust-book-zh/.cache/book-main-official.zip && unzip -t rust-book-zh/.cache/book-main-official.zip | tail -n 2'
 await p.evaluate(command=>{
 window.setTeam=n=>{window.catalog=Array.from({length:n},(_,i)=>({id:'agent'+i,name:'Translator '+i,label:'翻译第'+(i+1)+'章',busy:true}));relist();view()}
 window.sendCall=(command,description='')=>{
 events.splice(1,events.length,...['turn/start','step/start','tool/call'].map((type,i)=>({event:{type,seq:20+i,time:Date.now(),data:i===2?{callId:'a',name:'bash',arguments:{description,command}}:{}}})))
 emit()}
 window.released=0;sendCall(command)
 },curl)
 await p.waitForTimeout(250)
 await p.setViewportSize({width:1280,height:730})
 await p.waitForTimeout(220)
 await p.screenshot({path:'dist/day.png'})
 const monitorY=async()=>(await p.locator('#monitor').boundingBox()).y
 const atRest=await monitorY()
 assert(await p.isHidden('#goalPhase'));assert(await p.isHidden('#goalText'))
 await p.click('#powerLeft');await p.click('#powerRight')
 assert(await p.isVisible('#goalPhase'));assert(await p.isVisible('#goalText'))
 await p.click('#monitor')
 await p.waitForTimeout(770)
 await p.screenshot({path:'dist/carry.png'})
 const half=await monitorY()
 await p.waitForTimeout(1100)
 const inFront=await monitorY()
 assert(half>atRest&&half<inFront)
 const panel=p.locator('#terminalText span'),bar=p.locator('[data-goal-bar]')
 const size=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(180)}
 const check=async(label,shouldFit=false)=>{
 const rect=await panel.boundingBox(),boss=await p.locator('#report').boundingBox()
 const metrics=await panel.evaluate(el=>[el.clientHeight,el.scrollHeight,parseFloat(getComputedStyle(el).lineHeight),getComputedStyle(el).fontSize])
 console.log(label,metrics, 'gap',boss.y-rect.y-rect.height)
 await p.screenshot({path:'dist/'+label+'.png'})
 assert((await p.locator('section main').getAttribute('class')).includes('solo')?boss.x+boss.width<rect.x+rect.width/2:rect.y+rect.height<=boss.y-4)
 assert.equal(await p.innerText('#goalPhase'),'进行中的目标')
 assert((await p.innerText('#goalText')).includes('Programming'))
 assert.equal(await panel.evaluate(el=>getComputedStyle(el.parentNode).opacity),'1')
 assert(metrics[0]>0&&metrics[0]%metrics[2]===0)
 if(shouldFit)assert.equal(metrics[0],metrics[1])
 assert(await bar.isHidden())
 const canvas=await p.locator('section main').boundingBox(),editor=await p.locator('[data-composer-card]').boundingBox()
 assert(Math.abs(editor.y-canvas.height-6)<1)
 }
 await size(1280,730)
 if(process.env.BEFORE){await check('before-goal');return}
 await check('after-goal',true)
 await size(940,625);await check('small-goal',true)
 await p.fill('[data-composer-input]','保留输入草稿')
 for(const status of ['待继续的目标','已暂停的目标','受阻的目标',false,'进行中的目标']){
 await p.evaluate(status=>{window.goal=status;view()},status);await p.waitForTimeout(80)
 assert(await bar.isHidden())
 if(status)assert.equal(await p.innerText('#goalPhase'),status)
 else assert(await p.isHidden('#goal'))
 }
 await p.click('#powerLeft');await p.click('#powerRight');await p.click('#goalPhase');await bar.waitFor();assert(await p.isVisible('#goal-action'));await p.click('#goal-action')
 assert(await p.evaluate(()=>tapped))
 await p.click('#dock');await p.waitForTimeout(180)
 assert.equal(await p.inputValue('[data-composer-input]'),'保留输入草稿')
 if(await panel.isHidden()){await p.click('#monitor');await p.waitForTimeout(1900)}
 await p.evaluate(cmd=>sendCall(cmd.repeat(8)+'END','检查文件'),curl);await p.waitForTimeout(180)
 await check('long-goal')
 await panel.evaluate(el=>el.scrollTop=el.scrollHeight)
 assert(await panel.evaluate(el=>el.scrollTop>0&&el.scrollTop+el.clientHeight===el.scrollHeight))
 await p.screenshot({path:'dist/scrolled.png'})
 await p.evaluate(cmd=>{sendCall(cmd,'检查下载的压缩包');setTeam(8)},curl)
 await size(1240,790);await p.waitForTimeout(1200);await check('team-goal')
 await size(620,490);await check('narrow-goal')
 await p.evaluate(()=>setTeam(0))
 await size(780,400);await check('short-goal')
 await p.evaluate(()=>sendCall('git status'));await p.waitForTimeout(120)
 await check('tiny-goal',true)
 await size(1280,730);await p.click('#monitor')
 await p.waitForTimeout(1950)
 assert.equal(await monitorY(),atRest)
 assert(await panel.isHidden())
 await p.click('#monitor');await p.waitForTimeout(1900)
 assert.equal(await monitorY(),inFront)
 await p.click('#notebook');assert(await p.isVisible('#history'))
 await p.keyboard.press('Escape')
 assert.equal(await monitorY(),atRest)
 assert.deepEqual(errors,[])
 console.log('layout ok')
 }finally{await b.close()}})()
