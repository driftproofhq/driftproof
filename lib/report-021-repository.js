// SPDX-License-Identifier: Apache-2.0
'use strict';
// Study-only starters and measurement contract. The key mode has not been run against a live key.
const fs=require('node:fs'),path=require('node:path');
const base=require('./repository');
const {repositoryDigest:sha,repositoryError:fail,repositoryManifest,LIMITS,TOOLS,RESOURCES}=base;
function projectStarter825(topic,id) {
  if(!['security','utilities','jest','fastapi'].includes(topic)||typeof id!=='string'||!/^[-a-z0-9]{1,100}$/.test(id))throw fail('STARTER_VARIANT','Unknown project starter.');
  const root=path.join(__dirname,'../receipts/report-021'),relative='suite/project-'+topic+'.json';
  const raw=fs.readFileSync(path.join(root,relative));
  const supportManifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
  if(raw.length>16777216||sha(raw)!==supportManifest.support[relative])throw fail('STARTER_MISMATCH','Public project suite hash differs.');
  const matches=JSON.parse(raw).cases.filter(p=>p.id===id);
  if(matches.length!==1)throw fail('STARTER_VARIANT','Unknown active project starter.');
  const files=matches[0].starter.slice().sort((a,b)=>Buffer.compare(Buffer.from(a.path),Buffer.from(b.path)));
  if(!Array.isArray(files)||!files.length||files.length>64)throw fail('STARTER_LIMIT','Project starter file count.');
  let total=0,previous=null;
  for(const f of files){
    if(!f||typeof f.path!=='string'||!/^[-a-zA-Z0-9_.]+$|^(src|test)\/[-a-zA-Z0-9_.]+$/.test(f.path)||f.path.split('/').some(p=>p==='.'||p==='..')||f.mode!==420||typeof f.base64!=='string')throw fail('STARTER_MISMATCH','Project file metadata differs.');
    if(previous!==null&&Buffer.compare(Buffer.from(previous),Buffer.from(f.path))>=0)throw fail('STARTER_MISMATCH','Project files are not unique and sorted.');previous=f.path;
    const bytes=Buffer.from(f.base64,'base64');
    if(bytes.toString('base64')!==f.base64||bytes.length!==f.bytes||sha(bytes)!==f.sha256||!Buffer.from(bytes.toString('utf8')).equals(bytes)||bytes.includes(0))throw fail('STARTER_MISMATCH','Project starter bytes differ.');
    if(bytes.length>65536||(total+=bytes.length)>1048576)throw fail('STARTER_LIMIT','Project starter byte limit.');
    if(Object.keys(f).sort().join(',')!=='base64,bytes,mode,path,sha256')throw fail('STARTER_MISMATCH','Unexpected project file metadata.');
  }
  const rows=files.map(({base64,...f})=>f),manifest={files:rows,sha256:sha(JSON.stringify(rows.map(f=>[f.path,f.mode,f.bytes,f.sha256])))};
  return {variant:'project-825/'+topic+'/'+id+'/'+manifest.sha256,files,manifest};
}
function namedStarter(variant='report-021/generic/1') {
  if(variant==='report-021/generic/1'){
    const starter=require('../receipts/report-021/runner-runtime.json').starter;
    const rows=starter.files.map(({base64,...f})=>{const b=Buffer.from(base64,'base64');if(b.length!==f.bytes||sha(b)!==f.sha256)throw fail('STARTER_MISMATCH','Public judge starter bytes differ.');return f;});
    const digest=sha(JSON.stringify(rows.map(f=>[f.path,f.mode,f.bytes,f.sha256])));
    if(digest!=='47ea2419cc901bac7e89253ca7735db211aff5248d748cb6892fc88f6c53856c'||starter.manifest.sha256!==digest||JSON.stringify(starter.manifest.files)!==JSON.stringify(rows))throw fail('STARTER_MISMATCH','Public judge starter pin differs.');
    return starter;
  }
  if(typeof variant==='string'&&variant.startsWith('project-825/')){
    const m=/^project-825\/(security|utilities|jest|fastapi)\/([-a-z0-9]{1,100})\/([a-f0-9]{64})$/.exec(variant);
    if(!m)throw fail('STARTER_VARIANT','Unknown project variant.');
    const expected=projectStarter825(m[1],m[2]);
    if(expected.variant!==variant)throw fail('STARTER_MISMATCH','Project starter pin differs.');
    return expected;
  }
  throw fail('STARTER_VARIANT','Unknown study starter variant.');
}
function validateStarter(starter){
  const expected=namedStarter(starter?.variant);
  if(require('./canonical').canonicalize(starter)!==require('./canonical').canonicalize(expected))throw fail('STARTER_MISMATCH','Requested starter bytes or manifest differ.');
  return expected;
}
function materializeStarter(variant,destination){
  const expected=namedStarter(variant);
  if(variant.startsWith('project-825/')||variant==='report-021/generic/1'){
    // A new directory prevents copying into a symlink, an old draw or an existing tree.
    fs.mkdirSync(destination,{mode:493});fs.chmodSync(destination,493);
    for(const dir of ['src','test']){fs.mkdirSync(path.join(destination,dir),{mode:493});fs.chmodSync(path.join(destination,dir),493);}
    for(const f of expected.files){const target=path.join(destination,f.path);fs.writeFileSync(target,Buffer.from(f.base64,'base64'),{mode:f.mode,flag:'wx'});fs.chmodSync(target,f.mode);}
    if(JSON.stringify(repositoryManifest(destination))!==JSON.stringify(expected.manifest))throw fail('STARTER_COPY','Materialized project differs.');
    return expected.manifest;
  }
  throw fail('STARTER_VARIANT','Unknown study starter variant.');
}
function policy({timeoutMs=LIMITS.timeout_ms,mode='repository',starter,maxOutputTokens=LIMITS.max_output_tokens}={}) {
 if(mode!=='repository')throw fail('CAPTURE_MODE','Study path requires repository mode.');
 if(!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>2147478647)throw fail('CAPTURE_LIMITS','Repository timeout must be a positive supported millisecond limit.');
 if(!Number.isSafeInteger(maxOutputTokens)||maxOutputTokens<1||maxOutputTokens>LIMITS.max_output_tokens)throw fail('CAPTURE_LIMITS','Output limit must be within the repository ceiling.');
 const manifest=validateStarter(starter??namedStarter('report-021/generic/1')).manifest;
 const files=['report-021-repository.js','report-021-repository-execution.js','report-021-repository-supervisor.js','report-021-repository-auth.js','report-021-hidden-execution.js','report-021-hidden-supervisor.js','report-021-provider.js','report-021-tool-hook.js','repository.js','repository-auth.js','repository-supervisor.js','repository-execution.js','workspace-snapshot.js','checkpoint.js','capture.js','canonical.js'];
 const contract_hash=sha(files.map(f=>f+' '+sha(fs.readFileSync(path.join(__dirname,f)))).join('\n'));
 return {mode:'repository',contract_hash,starter_hash:manifest.sha256,starter_manifest:manifest,tools:TOOLS,
  limits:{...LIMITS,timeout_ms:timeoutMs,max_output_tokens:maxOutputTokens},resources:RESOURCES,
  isolation:{tool_network:'none',credentials:'unreachable',allow_unsandboxed:false,required:true}};
}
module.exports={...base,projectStarter825,namedStarter,validateStarter,materializeStarter,policy};
