const {execFileSync}=require('node:child_process')
for(const test of ['bench','team-bench','swipe','stream','preview','chatstyle','child','proj','layout']){
  execFileSync(process.execPath,['tests/'+test+'.cjs','dist/client.js'],{stdio:'inherit',timeout:60000})
}
