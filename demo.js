// Offline scene preview. Only DSH provides the conversation composer.
document.body.innerHTML='<style>body{margin:0}#stage{height:100dvh}</style><div id="stage"></div>'
const studio=openStudio(document.querySelector('#stage'),true,{toggle(){}})
const names=fishNames
const jobs=['竞品调研','搭建页面','视觉设计','编写测试','整理文案','核对数据','审阅代码','发布检查']
const scenes=[
 ['三位同事领到了任务，开始制作新网站',[0,1,2],[]],
 ['调研结果送到了座头鲸桌上，河豚加入测试',[1,2,3],[0]],
 ['设计稿就绪，文案和数据组开工',[1,3,4,5],[0,2]],
 ['进入验收阶段，石斑鱼与青花鱼接手',[6,7],[0,1,2,3,4,5]],
 ['全部交付！茶水间见',[],[0,1,2,3,4,5,6,7]],
 ['新一轮开工，全员集合',[0,1,2,3,4,5,6,7],[]],
 ['休息中',[],[]]
]
// Display-only sample data for the same progress, projection and history views.
const examples=[
  ['web_search','产品首页案例'],['edit','src/index.html'],['read','design.sketch'],['write','test/home.spec.js'],
  ['write','copy.md'],['read','visits.csv'],['read','src/theme.css'],['read','checklist.md']
]
const operations=[
  ['read','brief.md','核对项目需求'],['read','research.md','查看调研结果'],
  ['edit','index.html','更新首页内容'],['read','review.md','核对验收清单'],null,
  ['wait_agent','','等待各组发回结果']
]
let current=scenes.length-1
const messages=[]
function show(){
  const [,active,done]=scenes[current]
  const agents=!active.length&&!done.length?[]:names.map((name,i)=>{
    const [tool,detail]=examples[i],running=active.includes(i)
    return {id:'demo-'+i,name,task:jobs[i],running,status:running?'工作中':done.includes(i)?'已完成':'待命',
      progress:running?{step:current+1,call:{name:tool,detail}}:undefined}
  })
  const tasks=agents.map((a,i)=>({subject:a.task,ownerId:a.id,status:done.includes(i)?'completed':a.running?'in_progress':'pending'}))
  const [name,detail,description]=operations[current]||[]
  studio.showGoal(agents.length?(active.length?'进行中的目标':'已完成的目标'):'','离线演示 · 制作网站首页，完成文案、测试与验收。')
  studio.update({root:'demo',visible:true,title:'离线演示',running:!!active.length,messages:messages.slice(),
    activity:{active:name?[{name,detail,description}]:[]},agents,tasks})
}
studio.step.onclick=()=>{
  current=(current+1)%scenes.length
  if(current===0)messages.splice(0,messages.length,{user:true,text:'请大家一起制作网站首页。',seq:0})
  messages.push({text:scenes[current][0],seq:current+1})
  show()
}
show()
