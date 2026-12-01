// SPDX-License-Identifier: Apache-2.0
'use strict';
// Offline derivation. The key mode has not been run against a live key.
const fs=require('node:fs'),path=require('node:path');
const {canonicalize,sha256}=require('../lib/canonical');
const ROOT=path.resolve(__dirname,'..'),REPORT=path.join(ROOT,'receipts/report-021');
const hash=x=>sha256(canonicalize(x)),need=(x,m)=>{if(!x)throw Error(m);};
const fields=['id','topic','language','location','export_names','judge_only','runtime_modules','test_names','hidden','project','pool_order','prompt','project_hash','jest_modules','mutant_count','pass_threshold','rubric','judging'];
async function derive(dir) {
 const manifest=JSON.parse(fs.readFileSync(path.join(REPORT,'manifest.json'),'utf8'));
 const costs={version:1,source_date:'2026-11-24',source:'Report 021 published receipt plan.prices; USD per million tokens',pricing_basis:'All input tokens at the study input list price, without a cache discount. This is an estimate, not an invoice.',prices:null,sources:manifest.files.map(({file,receipt_hash})=>({file,receipt_hash})),groups:[]};
 const inputs={version:1,source_freeze:null,selection_hash:null,runtime_image:null,subjects:{},cases:[]};
 const groups=new Map(),cases=new Map();
 await require('./analyze-report-021').verifyReceiptFiles(dir,manifest,async(r,e)=>{
  need(r.conditions.runtime_image==='5509c35459fef309545971860e3c72a7ea49368349726f3eb42009fc2dd160ef','published runtime differs');
  if(costs.prices)need(canonicalize(costs.prices)===canonicalize(r.plan.prices),'published prices differ');else costs.prices=r.plan.prices;
  inputs.source_freeze=r.conditions.freeze;inputs.selection_hash=r.conditions.project.selection_hash;inputs.runtime_image=r.conditions.runtime_image;inputs.effective_environment=r.conditions.effective_environment;
  const topic=r.freeze.cases.find(t=>t.id===r.conditions.tasks[0]).topic;
  if(r.conditions.phase==='full'){
   const subject={...r.subject,village:r.village,selected:[...r.conditions.tasks].sort()};
   if(inputs.subjects[topic])need(canonicalize(inputs.subjects[topic])===canonicalize(subject),'published subject differs');
   inputs.subjects[topic]=subject;
   for(const t of r.freeze.cases.filter(t=>r.conditions.tasks.includes(t.id))){
    const task=Object.fromEntries(fields.filter(k=>t[k]!==undefined).map(k=>[k,t[k]]));
    task.reference_hash=hash(t.reference_files);task.broken_hash=hash(t.broken);
    if(cases.has(t.id))need(canonicalize(cases.get(t.id))===canonicalize(task),'published task differs');else cases.set(t.id,task);
   }
  }
  for(const c of r.calls){
   const key=[r.conditions.phase,topic,r.conditions.model,c.arm,c.kind].join('/');
   if(!groups.has(key))groups.set(key,{phase:r.conditions.phase,topic,generation_model:r.conditions.model,arm:c.arm,kind:c.kind,model:c.model,calls:0,measured_calls:0,unmetered_calls:0,input_tokens:0,output_tokens:0,cached_tokens:0,cached_usage_unknown:0,turns:0});
   const g=groups.get(key);g.calls++;
   if(!c.metering){g.unmetered_calls++;continue;}
   for(const k of ['input_tokens','output_tokens','turns'])need(Number.isSafeInteger(c.metering[k])&&c.metering[k]>=0,'invalid published metering');
   g.measured_calls++;for(const k of ['input_tokens','output_tokens','turns'])g[k]+=c.metering[k];
   const d=r.rows.find(x=>x.id===c.task&&x.arm===c.arm)?.draws.find(d=>d.index===c.index);
   const usage=(c.kind==='generation'?d?.generation:d?.secondary?.reply)?.usage;
   if(Number.isSafeInteger(usage?.cached_tokens)&&usage.cached_tokens>=0)g.cached_tokens+=usage.cached_tokens;else g.cached_usage_unknown++;
  }
 });
 costs.groups=[...groups.values()].sort((a,b)=>canonicalize(a).localeCompare(canonicalize(b)));
 inputs.cases=[...cases.values()].sort((a,b)=>a.id.localeCompare(b.id));
 return {'runner-costs.json':{...costs,data_hash:hash(costs)},'runner-inputs.json':{...inputs,data_hash:hash(inputs)}};
}
async function main(args=process.argv.slice(2)){
 const check=args.includes('--check'),at=args.indexOf('--receipts'),dir=at<0?undefined:args[at+1];
 need(at<0||typeof dir==='string'&&dir.length>0&&!dir.startsWith('--'),'--receipts requires a directory');
 need(args.every((x,i)=>x==='--check'||x==='--receipts'||i===at+1),'usage: --receipts DIR [--check]');
 if(at<0){need(check,'published archive directory required');console.log('report 021 runner data: SKIP archive re-derivation; --receipts absent');return;}
 need(fs.statSync(dir).isDirectory(),'Archive input must be a readable directory');
 const result=await derive(dir);
 for(const [file,value]of Object.entries(result)){
  const bytes=JSON.stringify(value,null,2)+'\n',dest=path.join(REPORT,file);
  if(check)need(fs.readFileSync(dest,'utf8')===bytes,'stale '+file);
  else fs.writeFileSync(dest,bytes);
 }
 console.log('report 021 runner data: PASS; 12 verified archives; token figures and execution inputs '+(check?'checked':'derived'));
}
module.exports={derive,main};
if(require.main===module)main().catch(()=>{console.error('report 021 runner data: FAIL; archive identity or derivation check');process.exitCode=1;});
