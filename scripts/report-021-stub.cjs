// SPDX-License-Identifier: Apache-2.0
'use strict';
// Deterministic sandbox fixture. The key mode has not been run against a live key.
const fs=require('node:fs');
async function main(){
 let prompt='';for await(const b of process.stdin){prompt+=b; if(Buffer.byteLength(prompt)>1048576)throw Error('Stub input limit');}
 const args=process.argv.slice(2),option=n=>args[args.indexOf(n)+1];
 const model=option('--model'),judge=option('--tools')==='';
 if(!['claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5'].includes(model))throw Error('Stub model');
 const absent=!Object.hasOwn(process.env,'ANTHROPIC_API_KEY')&&!Object.hasOwn(process.env,'CLAUDE_CODE_OAUTH_TOKEN');
 if(!absent||process.getuid()===0||process.cwd()!=='/workspace')throw Error('Stub boundary');
 if(!judge){
  const location=option('--stub-location');
  if(!['test/feature.test.cjs','src/solution.py','src/app.py'].includes(location))throw Error('Stub location');
  const text=location.endsWith('.cjs')?"test('deterministic fixture',()=>expect(1).toBe(1));\n":
   location==='src/app.py'?'from fastapi import FastAPI\napp = FastAPI()\n':'# Deterministic incomplete solution for a dry run.\n';
  fs.writeFileSync('/workspace/'+location,text,{mode:0o644});
 }
 console.log(JSON.stringify({type:'system',subtype:'init'}));
 console.log(JSON.stringify({type:'result',subtype:'success',is_error:false,result:judge?'{"score":0}':'Deterministic dry-run fixture.',
  num_turns:1,total_cost_usd:0,usage:{input_tokens:1,output_tokens:1,cache_creation_input_tokens:0,cache_read_input_tokens:0},
  modelUsage:{[model]:{inputTokens:1,outputTokens:1,cacheReadInputTokens:0,cacheCreationInputTokens:0}},
  stub_boundary:{uid:process.getuid(),scope:fs.readFileSync('/proc/self/cgroup','utf8'),network_namespace:fs.readlinkSync('/proc/self/ns/net'),credentials_absent:absent}}));
}
main().catch(()=>{console.error('Stub boundary refused.');process.exitCode=1;});
