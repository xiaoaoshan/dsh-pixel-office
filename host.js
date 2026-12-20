// Only retain participants observed in this request or assigned to its team board.
function snapshot(list,statuses,main,seen,catalog,team){
  if(!main)return {visible:true,agents:[],tasks:[],unbound:true}
  const rows=list.byId
  const values=id=>list.projectionsBySession?.[id]?.values||rows[id]?.projectionValues||{}
  const running=id=>!!(statuses?.get?.(id)?.running??rows[id]?.running)
  const tasks=((team??values(main.id).agentTeam)?.tasks||[]).filter(t=>t.status!=='deleted')
    .map(({subject,status,ownerId,ownerName})=>({subject,status,ownerId,ownerName}))
  const agents=[],visited=new Set([main.id]),queue=[main.id],children=new Map()
  for(const row of Object.values(rows)){
    if(row?.origin!=='subagent')continue
    if(!children.has(row.parentId))children.set(row.parentId,[])
    children.get(row.parentId).push({id:row.id})
  }
  for(const parent of queue){
    const direct=parent===main.id?catalog:undefined
    for(const entry of [...(direct??values(parent).subagentCatalog??[]),...(children.get(parent)||[])]){
      const id=entry.id
      if(!id||visited.has(id))continue
      visited.add(id)
      if(entry.mode==='external')continue
      queue.push(id)
      const busy=running(id),v=values(id),owned=tasks.filter(t=>t.ownerId===id)
      if(!busy&&!seen.has(id)&&!owned.length)continue
      const active=owned.find(t=>t.status==='in_progress')
      const name=entry.name||owned.find(t=>t.ownerName)?.ownerName||entry.label||v.agentPreset||'成员 '+id.slice(-4)
      const task=active?.subject||owned.find(t=>t.status==='pending')?.subject||entry.label||rows[id]?.title||owned[0]?.subject
      const end=v.subagentTiming?.lastTurnCompleted
      agents.push({id,name,task:task===name?'':task,preset:v.agentPreset,running:busy,
        status:busy?'工作中':end===false?'已中止':end===true||owned.length&&owned.every(t=>t.status==='completed')?'已完成':'未运行'})
    }
  }
  return {root:main.id,visible:true,running:running(main.id),agents,tasks,title:main.displayTitle||main.title}
}



// Only expose fixed descriptions, never provider payloads or request IDs.
function failureHint(reason){
  const hint=(label,hint)=>({label,hint,persistent:label==='余额不足'||label==='可用额度不足'})
  const details='请点右上角收起办公室，查看错误详情。'
  if(reason?.kind==='blocked')return hint('本轮被阻止',details)
  if(reason?.kind==='interrupted')return hint('本轮中断','请检查已有结果，再决定是否继续。')
  if(reason?.kind==='max-tokens')return hint('达到输出上限','回复可能不完整，可以发送「继续」。')
  if(reason?.kind!=='error')return
  const e=reason.error||{},code=String(e.code||'').toUpperCase()
  const status=Number(e.status??/^HTTP_(\d{3})$/.exec(code)?.[1])
  const msg=typeof e.message==='string'?e.message:''
  if(/insufficient balance|余额不足/i.test(msg))return hint('余额不足','请检查当前模型的账户余额，或切换模型后重新发送。')
  if(['QUOTA','ACCOUNT_QUOTA','INSUFFICIENT_QUOTA'].includes(code)||/额度用尽|quota exceeded/i.test(msg))return hint('可用额度不足','请检查当前模型的额度，或切换模型后重新发送。')
  if(code==='ACCOUNT_SIGN_IN_REQUIRED'||code==='ACCOUNT_TOKEN_INVALID')return hint('需要重新登录','请登录 DSH 账户后重试。')
  if(code==='MISSING_CREDENTIAL')return hint('缺少凭据','请为当前模型配置凭据。')
  if(code==='CONTEXT_WINDOW_EXCEEDED')return hint('上下文过长','请压缩会话或新建会话后重试。')
  if(code==='IMAGE_OFFLOAD_REQUIRED')return hint('图片处理受限','请减少图片数量或缩小图片后重试。')
  if(code==='CLIENT_UPGRADE_REQUIRED')return hint('需要更新客户端','请更新 DSH 后重试。')
  if(code==='CONTENT_REFUSED')return hint('模型拒绝了请求',details)
  if(code==='ABORTED')return hint('请求已取消','请查看已完成的部分。')
  if(status===402)return hint('计费异常','请检查当前模型的计费状态后重试。')
  if(status===403)return hint('访问被拒绝','请检查账户和模型的访问权限。')
  if(status===401||['AUTH','INVALID_CREDENTIAL'].includes(code))return hint('认证失败','请检查当前模型的登录或密钥配置。')
  if(status===429||code==='RATE_LIMIT')return hint('请求受限','请稍后重试。')
  if(status===413)return hint('请求过大','请减少消息或附件大小后重试。')
  if([408,504].includes(status)||code==='TIMEOUT')return hint('请求超时','请检查网络，稍后重试。')
  if(['MODEL_UNSUPPORTED','UNKNOWN_MODEL'].includes(code))return hint('模型不可用','请检查模型名称或切换模型。')
  if(status===404)return hint('未找到请求资源','请检查模型名称和服务地址。')
  if(code==='TRANSPORT')return hint('网络连接异常','请检查网络和模型服务地址。')
  if(code==='STREAM_CLOSED')return hint('回复连接中断','回复可能不完整，请检查已有内容。')
  if(code==='EMPTY_RESPONSE')return hint('模型未返回内容','请稍后重试或切换模型。')
  if(['INVALID_RESPONSE','MALFORMED_RESPONSE'].includes(code))return hint('模型响应格式异常',details)
  if(code==='INVALID_TOOL_ARGUMENTS')return hint('工具参数无效',details)
  if(code==='UNSUPPORTED_CONTENT')return hint('模型不支持该内容','请检查附件格式或切换模型。')
  if(['UNSUPPORTED_OPTION','UNSUPPORTED_REASONING_EFFORT'].includes(code))return hint('模型不支持当前选项','请调整模型设置后重试。')
  if(code==='INVALID_REPLAY_STATE')return hint('会话恢复失败',details)
  if(['INVALID_CONFIG','INVALID_CATALOG','INVALID_DIRECTORY','INVALID_MODEL_CONTEXT','INVALID_MODEL_INFO','INVALID_MODEL_MAX_TOKENS','INVALID_MODEL_REASONING','DUPLICATE_DIRECTORY','INVALID_ADAPTER','DUPLICATE_ADAPTER','NO_ADAPTER','NO_DISCOVERY','INVALID_DISCOVERY','DUPLICATE_DISCOVERY','DISCOVERY_FAILED','DISCOVERY_UNSUPPORTED','REGISTRATION_DISPOSED'].includes(code))return hint('模型服务配置异常',details)
  if(status>=500&&status<600||code==='SERVER')return hint('模型服务异常','请稍后重试或切换模型。')
  if([400,422].includes(status)||['INVALID_REQUEST','INVALID_PREPARED_CALL','REQUEST_EXTENSION','REQUEST_HEADERS'].includes(code))return hint('请求参数异常',details)
  return hint(Number.isInteger(status)&&status>=400&&status<600?'请求失败（HTTP '+status+'）':'执行出错',details)
}
function displayCall(d){
  let a=d.arguments
  try{if(typeof a==='string')a=JSON.parse(a)}catch{return {}}
  if(!a||typeof a!=='object')return {}
  const safe=v=>{
    if(typeof v!=='string')return ''
    if(/password|passwd|secret|token|api[-_]?key|authorization|cookie|bearer|private.key|credentials|sk-[\w-]{8}|:\/\/[^/\s]+@|(?:^|\s)-(?:H|u)\s/i.test(v))return '[敏感内容已隐藏]'
    return v.slice(0,2048)+(v.length>2048?'…':'')
  }
  const queries=Array.isArray(a.queries)?a.queries.map(q=>safe(typeof q==='string'?q:q?.query)).filter(Boolean).join(' · '):''
  const value=d.name==='bash'?a.command:queries||a.file_path||a.filePath||a.path||a.query||a.pattern
  return {description:safe(a.description),detail:safe(value)}
}
function activity(entries,projected){
  const calls=new Map(),results=new Map()
  let start,stop,todos,step=0,hasReply=false,spawn
  for(let i=(entries?.length||0)-1;i>=0;i--){
    const e=entries[i]?.event
    if(!e||e.surfaceOp==='remove')continue
    const d=e.data||{}
    if(e.type==='turn/start'){start=e;break}
    if(e.type==='turn/end'){
      if(step||calls.size||hasReply)break
      stop=e;continue
    }
    if(e.type==='step/start')step++
    if(e.type==='todo/write'&&todos===undefined)todos=d.todos
    if(e.type==='assistant/message'&&d.message?.content?.some?.(b=>b.type==='text'&&b.text?.trim()))hasReply=true
    if(e.type==='tool/result'){
      const m=d.message
      if(m?.source?.callId!=null)results.set(m.source.callId,!!m.isError)
    }
    if(e.type==='tool/call'&&d.callId!=null){
      if((d.name==='spawn_agent'||d.name==='subagent')&&spawn==null)spawn=e.seq
      calls.set(d.callId,e)
    }
  }
  // Count every call, but parse arguments only for operations the UI can show.
  const active=[],recent=[]
  let returned=0
  for(const [id,e] of calls){
    const done=results.has(id),running=!done&&!stop
    if(done)returned++
    if(!running&&recent.length>=8)continue
    const status=done?(results.get(id)?'未成功':'已返回'):stop?'结束':'执行中'
    const item={name:e.data.name,time:e.time,...displayCall(e.data),status}
    if(running)active.push(item)
    if(recent.length<8)recent.push(item)
  }
  return {start:start?.time,stop:stop?.time,end:stop?.data?.reason?.kind,failure:failureHint(stop?.data?.reason),step,spawn,hasReply,
    returned,total:calls.size,active,recent,
    todos:(todos??projected??[]).map(t=>({subject:t.content,status:t.status}))}
}

// Never display reasoning, tool arguments or injected context as chat replies.
// Reconstruct only the open attempt. Durable messages replace transient chunks.
function liveReply(entries,presenceOnly=false){
  const parts=[]
  let id,time
  for(let i=(entries?.length||0)-1;i>=0;i--){
    const e=entries[i]?.event
    if(!e||e.surfaceOp==='remove')continue
    if(['turn/start','turn/end','user/message','step/start','assistant/message','llm/retry','tool/call'].includes(e.type))break
    if(e.type!=='assistant/live-chunk')continue
    const {attemptId,chunk}=e.data||{}
    const key=attemptId??e.data?.step
    if(id!==undefined&&id!==key)break
    id=key;time??=e.time
    if(chunk?.type==='text-delta'&&typeof chunk.text==='string'){
      if(!presenceOnly)parts.push(chunk.text)
      else if(chunk.text.trim())return true
    }
  }
  const text=parts.reverse().join('').trim()
  return text?{text,time,user:false,images:[],live:true,seq:'live:'+id}:null
}
function transcript(entries){
  const messages=[]
  for(let i=(entries?.length||0)-1;i>=0&&messages.length<40;i--){
    const e=entries[i]?.event
    if(!e||e.surfaceOp==='remove')continue
    const user=e.type==='user/message'&&e.data?.source?.kind==='user'
    if(!user&&e.type!=='assistant/message')continue
    const content=user?e.data.content:e.data?.message?.content
    if(!Array.isArray(content))continue
    const text=content.filter(b=>b.type==='text'&&typeof b.text==='string').map(b=>b.text).join('\n').trim()
    const images=content.filter(b=>b.type==='image'&&b.attachment).map(b=>b.attachment)
    if(text||images.length)messages.push({user,text,images,seq:e.seq,time:e.time})
  }
  return messages.reverse()
}
// Keep DSH's composer, interaction owners, native editor and reference lifetime intact.
// Only the main content occurrence changes presentation. Embedded conversations stay native.
const frameCSS=`
[data-sunset="office"]{isolation:isolate;background:linear-gradient(160deg,#f2ede7,#e5dfde);position:relative}
[data-sunset="office"] [data-home-whale]{display:none!important}
[data-sunset="office"] [data-composer-seat] [data-goal-bar]{display:none!important}
[data-sunset="office"] [data-conversation-scroll]:has(>[data-composer-seat]){
 position:absolute!important;inset:auto 0 0!important;display:block!important;height:auto!important;min-height:0!important;
 max-height:min(68%,calc(100% - 155px))!important;margin:0!important;padding:0!important;overflow:auto!important;z-index:3
}
[data-sunset="office"] [data-conversation-scroll]>:not([data-composer-seat]){display:none!important}
[data-sunset="office"] [data-composer-seat]{position:relative!important;inset:auto!important;min-height:0!important;margin:0 auto!important;padding:6px 16px 12px!important;width:100%!important;box-sizing:border-box}
[data-sunset="office"] [data-composer-seat] [class*="composerHero"]{margin:0 auto!important;min-height:0!important;padding-block:0!important}
[data-sunset="office"] [data-composer-seat] [class*="composerHero"]>:first-child:not([class*="heroWorkspaceRow"]):not([data-composer-card]):not(:has([data-composer-input])){display:none!important}
[data-sunset="office"] [data-composer-card]{box-shadow:0 0 0 1px #c2b69e,0 3px #cfc6b4!important}
[data-sunset="office"] [data-conversation-scroll]:has([data-approval-key]){
 max-height:78%!important;bottom:8%!important;left:4%!important;right:4%!important;background:var(--dsh-bg,Canvas);color:CanvasText;
 box-shadow:0 0 0 3px #5b4658,0 0 0 6px #f3cb90,0 20px 45px #30203055;border-radius:10px
}
[data-sunset="office"] [data-approval-key]{padding:12px!important}
[data-sunset="office"] [data-approval-key]::before{content:"座头鲸  ·  有一项操作需要你决定";display:block;color:#5b3648;background:#ffe2a7;font:16px/1.5 WhalePixel,sans-serif;padding:8px 14px;margin-bottom:8px;border-radius:5px}
[data-sunset] .sunset-place{position:absolute;inset:0 0 var(--sunset-seat,160px);z-index:2;pointer-events:none;container-type:size;min-height:0}
[data-sunset="native"] .sunset-place{inset:0;z-index:5}
[data-sunset] .sunset-place>div{height:100%;width:100%}
`
function bindFrame(marker,sessions){
  const body=marker.closest('[data-conversation-variant="main"]')
  if(!body)return
  const node=document.createElement('div');marker.append(node)
  let office=true,approval='',scroll
  const platform={
    image:(id,ref)=>sessions.binding(id).session.readAttachment(ref),
    toggle(open){office=open;body.dataset.sunset=open?'office':'native';resize()},
    focus(){body.querySelector('[data-composer-input], [data-composer-seat] textarea')?.focus()},
    native(){studio.switchView(false)}
  }
  const studio=openStudio(node,false,platform)
  // Mirror only the GoalBar's display fields. DSH owns the goal and all controls.
  let phase='',objective=''
  function syncGoal(){
    const bar=body.querySelector('[data-composer-seat] [data-goal-bar] > div')
    const nextPhase=bar?.querySelector(':scope > span[class*="_label"]')?.textContent?.trim()||''
    const nextObjective=bar?.querySelector(':scope > span[class*="_objective"]')?.textContent?.trim()||''
    if(phase===nextPhase&&objective===nextObjective)return
    phase=nextPhase;objective=nextObjective
    studio.showGoal(phase,objective)
  }
  const observer=new ResizeObserver(resize)
  function resize(){
    const box=body.querySelector('[data-conversation-scroll]')
    if(scroll!==box){
      if(scroll)observer.unobserve(scroll)
      scroll=box
      if(scroll)observer.observe(scroll)
    }
    const key=body.querySelector('[data-composer-seat] [data-approval-key]')?.getAttribute('data-approval-key')||''
    if(key!==approval){approval=key;studio.approval(key)}
    const h=approval?0:Math.round(scroll?.getBoundingClientRect().height||0)
    if(office)marker.style.setProperty('--sunset-seat',h+'px')
  }
  // ResizeObserver handles changes in composer height. Streamed chat nodes
  // outside the composer don't need another forced layout measurement.
  const mutations=new MutationObserver(records=>{
    let structure=!scroll?.isConnected,goal=false
    for(const r of records){
      if(r.type==='attributes')structure=true
      else if(r.type==='characterData'){
        if(r.target.parentElement?.closest('[data-goal-bar]'))goal=true
      }else if(r.target===scroll||r.target.closest?.('[data-composer-seat]')){
        structure=goal=true
      }else if(!scroll?.contains(r.target))structure=goal=true
    }
    if(structure)resize()
    if(goal||structure)syncGoal()
  })
  mutations.observe(body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-approval-key']})
  platform.toggle(true);syncGoal()
  return {update:studio.update,dispose(){
    mutations.disconnect();observer.disconnect();studio.dispose();node.remove();delete body.dataset.sunset
  }}
}

const {createElement:h,useEffect,useRef,useState,Fragment}=require('react')
const identity=x=>x
// Sources expose snapshots. A burst of notifications needs just one read of
// the latest snapshot, including the final message when a stream completes.
function onFrame(read){
  let frame=null,closed=false
  const schedule=()=>{
    if(closed||frame!==null)return
    frame=requestAnimationFrame(()=>{frame=null;read()})
  }
  schedule.close=()=>{
    closed=true
    if(frame!==null)cancelAnimationFrame(frame)
  }
  return schedule
}
// Observe only active children. Retaining a history stream does not start an agent.
function watchChildren(sessions){
  const streams=new Map()
  function sync(ids,notify){
    for(const [id,record] of streams){
      if(ids.includes(id))continue
      streams.delete(id);record.off?.();record.ref?.release()
    }
    for(const id of ids){
      if(streams.has(id))continue
      const record={}
      streams.set(id,record)
      const attach=binding=>{
        if(streams.get(id)!==record)return
        const source=binding?.eventSource
        if(!source)return
        const read=()=>{
          if(streams.get(id)!==record)return
          const entries=source.getSnapshot()?.entries
          const run=activity(entries)
          const value={step:run.step,call:run.active[0],writing:!run.end&&!run.active.length&&!!liveReply(entries,true)}
          const key=JSON.stringify(value)
          if(record.key===key)return
          record.key=key;record.value=value;notify(n=>n+1)
        }
        const schedule=onFrame(read)
        const off=source.subscribe(schedule)
        record.off=()=>{schedule.close();off?.()}
        read()
      }
      try{
        record.ref=sessions.retain?.(id,{source:'whaleOffice'})
        const binding=record.ref?record.ref.ready:sessions.binding(id)
        Promise.resolve(binding).then(attach).catch(()=>{})
      }catch{/* A session can disappear before its history becomes available. */}
    }
  }
  return {sync,get:id=>streams.get(id)?.value,dispose:()=>sync([])}
}
function Office({useSessions,useSessionStatus,sessions,children}){
  const list=useSessions(identity),statuses=useSessionStatus(identity)
  const main=Object.values(list?.byId||{}).find(r=>r?.retainedBy?.mainView>0)
  const id=main?.id
  const mount=useRef(),studio=useRef(),memory=useRef({})
  const [event,setEvent]=useState({})
  const workers=useRef(null)
  const [revision,refreshWorkers]=useState(0)
  useEffect(()=>{
    const observer=watchChildren(sessions)
    workers.current=observer
    return ()=>{observer.dispose();workers.current=null}
  },[id,sessions])
  useEffect(()=>{
    const frame=bindFrame(mount.current,sessions)
    studio.current=frame
    return ()=>{frame?.dispose();studio.current=null}
  },[])
  useEffect(()=>{
    if(!id||!studio.current)return
    let src,projections,previous,previousMessages,subscriptions=[]
    const detach=()=>{for(const unsubscribe of subscriptions)unsubscribe?.();subscriptions=[]}
    let faces=[]
    const read=()=>{
      const entries=src?.getSnapshot()?.entries
      const messages=transcript(entries)
      const [todos,catalog,team]=faces.map(face=>face?.getSnapshot())
      const run=activity(entries,todos)
      const partial=liveReply(entries)
      if(partial)messages.push(partial)
      const signature=JSON.stringify([run,catalog,team])
      if(signature===previous&&sameMessages(previousMessages,messages))return
      previous=signature;previousMessages=messages
      setEvent({id,messages,run,catalog,team})
    }
    const attach=()=>{
      let next,live
      try{
        const binding=sessions.binding(id)
        next=binding?.eventSource;live=binding?.session?.projections
      }catch{}
      if(src===next&&projections===live)return
      detach();src=next;projections=live
      faces=['todos','subagentCatalog','agentTeam'].map(key=>live?.faceOf?.(key))
      const schedule=onFrame(read)
      subscriptions=[()=>schedule.close(),...[src,...faces].map(source=>source?.subscribe(schedule))]
      read()
    }
    const stop=sessions.list?.subscribe(attach);attach()
    return ()=>{stop?.();detach()}
  },[sessions,id])
  const active=!!(statuses?.get?.(id)?.running??main?.running)
  useEffect(()=>{
    if(id&&studio.current)Promise.resolve(sessions.refreshProjections?.(id)).catch(()=>{})
  },[id,active,sessions,event.run?.spawn])
  useEffect(()=>{
    if(!studio.current)return
    if(memory.current.id!==id||!memory.current.seen)memory.current={id,seen:new Set()}
    const live=event.id===id?event:{}
    const next=snapshot(list,statuses,main,memory.current.seen,live.catalog,live.team)
    const busy=next.agents.filter(a=>a.running).slice(0,8)
    workers.current?.sync(busy.map(a=>a.id),refreshWorkers)
    for(const a of busy)a.progress=workers.current?.get(a.id)
    for(const a of next.agents)memory.current.seen.add(a.id)
    next.messages=event.id===id?event.messages:undefined
    if(event.id===id){
      next.activity=event.run
      if(event.run?.start&&!event.run.end)next.running=true
      if(event.run?.end)next.running=active&&event.run.end==='completed'
    }
    next.root=id||'home'
    studio.current.update(next)
  },[list,statuses,id,event,main,revision,sessions])
  return h(Fragment,null,h('style',null,frameCSS),h('div',{ref:mount,className:'sunset-place'}),children)
}
return {inject:['slots','sessions','locale'],apply(ctx){
  ctx.slots.inject('conversation.hero.frame',()=>ctx.slots.register({
    name:'conversation.hero.frame',id:'office-floor',order:-50
  },props=>h(Office,{...props,sessions:ctx.sessions})))
}}
