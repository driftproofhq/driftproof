// SPDX-License-Identifier: Apache-2.0
'use strict';
// Report 021 alone uses named starters, study hooks and per-call output limits.
// The key mode has not been run against a live key.
const R=require('./report-021-repository'),E=require('./report-021-repository-execution');
const {evalUser}=require('./provider');
function requestPlan({surface,system,prompt,model,trusted=false,capture='repository',
 user=null,repositoryJudge=false,timeoutMs,repositoryStarter,maxTokens,report021=true}){
 E.assertRequest({surface,trusted});
 if(capture!=='repository'||report021!==true)throw R.repositoryError('CAPTURE_MODE','Report 021 requires its isolated repository path.');
 if(!['claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5'].includes(model))
  throw R.repositoryError('CAPTURE_MODEL','Report 021 model is not admitted.');
 const tools=repositoryJudge?'':R.TOOLS.join(',');
 const args=['-p','--output-format','stream-json','--verbose','--model',model,
  '--tools',tools,'--strict-mcp-config','--setting-sources','','--disable-slash-commands',
  '--max-turns',repositoryJudge?'1':'32','--permission-mode','acceptEdits','--allowedTools',tools];
 if(system)args.push('--append-system-prompt',system);
 const plan=E.buildPlan({bin:'claude',args,trusted,user:user||evalUser(),timeoutMs,
  snapshot:!repositoryJudge,mode:'repository',starter:repositoryStarter,
  maxOutputTokens:maxTokens,report021:true});
 return {surface,system,input:prompt,plan,spawn:{file:plan.file,args:plan.args,env:plan.env}};
}
module.exports={requestPlan,evalUser};
