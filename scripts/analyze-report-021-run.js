// SPDX-License-Identifier: Apache-2.0
'use strict';
// Offline analysis of new Report 021 runs, including synthetic dry runs.
// The key mode has not been run against a live key.
const fs=require('node:fs'),path=require('node:path');
const {scoreExecution,countTests,replaceDraws,summarizeRows}=require('./analyze-report-021');
const need=(value,message)=>{if(!value)throw Error(message);};
function unpublishedRows(r) {
 return r.rows.map(row=>{
   const task=r.freeze.cases.find(t=>t.id===row.id);
   return {id:row.id,arm:row.arm,bug_count:task.mutant_count??0,planned:r.plan.jobs.filter(j=>j.topic===r.topic&&j.model===r.conditions.model&&j.task===row.id&&j.arm===row.arm).length,
    draws:row.draws.map(d=>{
     const score=d.execution?scoreExecution(task,d.execution):null,observed=d.status==='measured'&&score?.pass_rate!==null;
     const counts=task.topic==='jest'?countTests(d.snapshot,d.generation?.starter_manifest||[]):null;
     return {index:d.index,source:d.source,attempted:true,observed,all:observed?score.pass_rate:null,secondary:observed?score.test_pass_rate:null,
      caught:observed?score.caught:null,total:observed?score.total:null,tests:counts?.total??null,test_counts:counts,reason:d.reason??null};
    })};
  });
}
function replacementSummary(r,rows) {
 const source=r.plan.source_receipt;need(source,'replacement source absent');
 need(source.evidence_kind===r.evidence_kind,'replacement evidence kind differs');
 const original=unpublishedRows(source),replacements=rows.flatMap(row=>row.draws.filter(d=>d.observed).map(draw=>({source:draw.source,draw})));
 const swapped=replaceDraws(original,replacements,{receipt_hash:source.receipt_hash,model:source.conditions.model});
 const summarize=rs=>Object.fromEntries([...new Set(rs.map(row=>row.arm))].map(arm=>[arm,summarizeRows(rs.filter(row=>row.arm===arm))]));
 return {source_receipt_hash:source.receipt_hash,original:summarize(original),primary:summarize(swapped.primary),
  sensitivity:{imputation:'Each original lost attempt is assigned zero credit.',arms:summarize(swapped.sensitivity)},
  original_losses:swapped.harness_lost,replaced:swapped.replaced,still_lost:swapped.harness_lost-swapped.replaced,
  source_usd:source.accounting.actual_usd,replacement_usd:r.accounting.actual_usd,total_usd:source.accounting.actual_usd+r.accounting.actual_usd};
}

async function analyzeUnpublished(dirs) {
 const Runner=require('./run-report-021'),receipts=[],bindings=new Set();
 const folders=Array.isArray(dirs)?dirs:[dirs];
 need(folders.length>0&&folders.every(dir=>typeof dir==='string'&&dir.length>0),'unpublished receipt directories required');
 for(const dir of folders){
 const names=fs.readdirSync(dir);
 need(names.length>0&&names.every(n=>/^(main|removal|replacement)-(security|utilities|jest|fastapi)-claude-(haiku|sonnet)-5-5\.json$/.test(n)),'unpublished receipt inventory differs');
 const identities=new Set();
 for(const name of names.sort()){
  const file=path.join(dir,name),stat=fs.lstatSync(file);
  need(stat.isFile()&&!stat.isSymbolicLink()&&stat.size<=268435456,'unsafe unpublished receipt');
  const r=JSON.parse(fs.readFileSync(file,'utf8'));Runner.validateReceipt(r);
  const identity=[r.plan.phase,r.topic,r.conditions.model].join('/');
  need(!identities.has(identity),'duplicate unpublished run');identities.add(identity);
  need(name===r.plan.phase+'-'+r.topic+'-'+r.conditions.model+'.json','unpublished receipt filename differs');
  for(const row of r.rows)for(const draw of row.draws){
   if(!draw.source)continue;
   const s=draw.source,key=JSON.stringify([s.receipt_hash,s.model,s.task,s.arm,s.index]);
   need(!bindings.has(key),'duplicate replacement source binding across receipts');bindings.add(key);
  }
  receipts.push({r,identity});
 }
 }
 const records=[];
 for(const {r,identity}of receipts){
  const rows=unpublishedRows(r);
  const arms=Object.fromEntries([...new Set(rows.map(r=>r.arm))].map(arm=>[arm,summarizeRows(rows.filter(r=>r.arm===arm))]));
  const subset=r.conditions.tasks.length!==12||r.conditions.draws!==10;
  const replacement=r.plan.phase==='replacement'?replacementSummary(r,rows):null;
  records.push({identity,state:r.state,incomplete:r.state!=='completed',evidence_kind:r.evidence_kind,subset,arms,accounting:r.accounting,...(replacement?{replacement}:{})});
  if(replacement)console.log('replacement accounting | '+replacement.original_losses+' original lost attempts | '+replacement.replaced+' replaced attempts | '+replacement.still_lost+' still lost attempts | USD '+replacement.total_usd+' combined accounted cost');
  console.log(r.topic+' | '+r.conditions.model+' | '+r.conditions.phase+' | '+(r.state==='completed'?'complete':r.state+'; incomplete')+' | '+(subset?'selected subset':'selected study tasks')+' | '+(r.evidence_kind==='synthetic'?'synthetic; NOT_MEASURED':'new observed run'));
  for(const [arm,counts]of Object.entries(arms))console.log(arm+' | '+counts.planned+' planned attempts | '+counts.observed+' observed attempts | '+counts.lost+' lost attempts | '+counts.missing+' missing attempts | '+counts.all_caught_share+' share of attempts passing every check');
 }
 console.log('report 021 unpublished: PASS; '+records.length+' receipts; internal hashes, input bindings and call accounting checked; published results unchanged');
 return records;
}


async function main(args=process.argv.slice(2)){
 need(args.length>0&&args.length%2===0&&args.every((arg,i)=>i%2?typeof arg==='string'&&arg.length>0&&!arg.startsWith('--'):arg==='--receipts'),'usage: --receipts <dir> [--receipts <dir> ...]');
 return analyzeUnpublished(args.filter((arg,i)=>i%2));
}
module.exports={unpublishedRows,replacementSummary,analyzeUnpublished,main};
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
