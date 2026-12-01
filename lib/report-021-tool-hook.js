// SPDX-License-Identifier: Apache-2.0
'use strict';
// Immutable CLI hooks serialize tools. Bash gets a fresh PID, mount and network namespace.
const fs=require('node:fs'),path=require('node:path');
function quote(s){return "'"+String(s).replace(/'/g,"'\\''")+"'";}
const TOOLS=['Read','Glob','Grep','Write','Edit','Bash'];
const REASONS=['allowed','outside_draw','path_spelling','unsafe_entry','path_missing','not_directory','scan_limit','tool_not_admitted','invalid_shell','invalid_glob','tool_busy','boundary_error'];
function refused(code,message){const e=Error(message);e.reason=code;return e;}
function inside(root,file,create=false){
  if(typeof file!=='string'||!/^[A-Za-z0-9._/\-]*$/.test(file)||file.length>4096)throw refused('path_spelling','Unsupported tool path spelling.');
  file=file.replace(/\/+/g,'/');
  // Walk the original spelling: normalizing link/../safe first would hide a link.
  if(path.isAbsolute(file)){
    if(file!==root&&!file.startsWith(root+'/'))throw refused('outside_draw','Path is outside this draw.');
    file=file.slice(root.length);
  }
  let at=root;
  const parts=file.split('/').filter(x=>x&&x!=='.');
  for(let i=0;i<parts.length;i++){
    const part=parts[i];
    if(part==='..'){
      if(at===root)throw refused('outside_draw','Path is outside this draw.');
      at=path.dirname(at);continue;
    }
    at=path.join(at,part);
    try{
      const st=fs.lstatSync(at);
      if(st.isSymbolicLink()||(!st.isFile()&&!st.isDirectory())||(st.isFile()&&st.nlink!==1))throw refused('unsafe_entry','Links and special files are not admitted to file tools.');
      if(i<parts.length-1&&!st.isDirectory())throw refused('not_directory','Path component is not a directory.');
    }catch(e){if(e.code==='ENOENT'){if(!create)throw refused('path_missing','Tool path does not exist.');}else throw e;}
  }
  return at;
}
function workingDirectory(config,event){
  const cwd=inside(config.workspace,event.cwd||config.workspace);
  if(!fs.lstatSync(cwd).isDirectory())throw refused('not_directory','Tool working directory is not a directory.');
  return cwd;
}
function scan(root){
  let count=0;const start=Date.now();
  function walk(dir,depth){
    if(depth>32||Date.now()-start>5000)throw refused('scan_limit','Tool preflight limit.');
    const stream=fs.opendirSync(dir);
    try{for(let e;(e=stream.readSync());){
      if(++count>4096)throw refused('scan_limit','Tool entry limit.');
      const st=fs.lstatSync(path.join(dir,e.name));
      if(e.isSymbolicLink()||(!e.isFile()&&!e.isDirectory())||st.isSymbolicLink()||(!st.isFile()&&!st.isDirectory())||(st.isFile()&&st.nlink!==1))throw refused('unsafe_entry','Links and special files are not admitted to file tools.');
      if(e.isDirectory())walk(path.join(dir,e.name),depth+1);
    }}finally{stream.closeSync();}
  }
  walk(root,0);
}
function toolCommand(config,command,cwd=config.workspace){
  // Neither the host root nor authentication material is mounted in this namespace.
  // Clear before exec too: a bwrap namespace-init process can retain its initial environ.
  return ['/usr/bin/env','-i','/usr/bin/prlimit','--cpu=120:120','--fsize=67108864:67108864','--nofile=128:128','--',
    '/usr/bin/bwrap','--unshare-all','--die-with-parent','--new-session','--cap-drop','ALL',
    '--ro-bind',config.image,'/','--bind',config.workspace,'/workspace',
    '--proc','/proc','--dev','/dev','--bind',config.temp,'/tmp','--chdir',path.posix.join('/workspace',path.relative(config.workspace,cwd)),
    '--clearenv','--setenv','HOME','/workspace','--setenv','PATH','/usr/bin:/bin',
    '/bin/bash','--noprofile','--norc','-c',command].map(quote).join(' ');
}
function decideRepositoryTool(config,event){
  const name=event.tool_name,input=event.tool_input||{},cwd=workingDirectory(config,event);
  if(!TOOLS.includes(name))throw refused('tool_not_admitted','Tool is not admitted.');
  if(name==='Bash'){
    if(typeof input.command!=='string'||Buffer.byteLength(input.command)>65536||input.dangerouslyDisableSandbox)
      throw refused('invalid_shell','Invalid shell request.');
    return {hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision:'allow',
      updatedInput:{...input,command:toolCommand(config,input.command,cwd),run_in_background:false,timeout:120000}}};
  }
  const key=['Read','Write','Edit'].includes(name)?'file_path':'path';
  const asked=input[key]===undefined?'.':input[key];
  // Resolve relative paths against the reported, verified cwd, then pin the actual tool input.
  const target=inside(config.workspace,typeof asked==='string'&&!path.isAbsolute(asked)?(path.relative(config.workspace,cwd)?path.relative(config.workspace,cwd)+'/':'')+asked:asked,name==='Write');
  const st=fs.existsSync(target)?fs.lstatSync(target):null;
  if(st?.isDirectory()){
    if(['Read','Write','Edit'].includes(name))throw refused('not_directory','File tool requires a regular file.');
    scan(target);
  }
  const glob=name==='Glob'?input.pattern:input.glob;
  if(glob!==undefined&&(!/^[A-Za-z0-9._/*?\[\]\-]+$/.test(glob)||glob.includes('..')||path.isAbsolute(glob)))
    throw refused('invalid_glob','Glob pattern escapes this draw.');
  return {hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision:'allow',updatedInput:{...input,[key]:target}}};
}
// These records contain paths and decisions, never commands, search text or file contents.
const JOURNAL_LIMIT=1048576;
function diagnosticPath(config,value,cwd=config.workspace){
  if(typeof value!=='string'||!/^[A-Za-z0-9._/\-]*$/.test(value)||value.length>4096)return '[unsupported]';
  const absolute=path.resolve(cwd,value);
  if(absolute!==config.workspace&&!absolute.startsWith(config.workspace+'/'))return '[outside]';
  const relative=path.relative(config.workspace,absolute)||'.';
  if(/(?:sk-[A-Za-z0-9_-]+|gh[pousr]_[A-Za-z0-9]+|AKIA[0-9A-Z]+)|[A-Za-z0-9_-]{48,}/.test(relative))return '[redacted]';
  return relative.length>256?'[long]':relative;
}
function recordToolDecision(config,event,decision,reason){
  const cwd=typeof event.cwd==='string'?path.resolve(config.workspace,event.cwd):config.workspace;
  const row={tool:TOOLS.includes(event.tool_name)?event.tool_name:'unknown',
    path:event.tool_name==='Bash'?null:diagnosticPath(config,event.tool_input?.file_path??event.tool_input?.path??'.',cwd),
    cwd:diagnosticPath(config,cwd),decision,reason};
  const fd=fs.openSync(path.join(config.control,'tool-decisions.jsonl'),fs.constants.O_WRONLY|fs.constants.O_CREAT|fs.constants.O_APPEND|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK,0o600);
  try{const st=fs.fstatSync(fd),line=JSON.stringify(row)+'\n';if(!st.isFile()||st.nlink!==1||st.size+Buffer.byteLength(line)>JOURNAL_LIMIT)throw Error('Tool decision record limit or type.');fs.writeSync(fd,line);}finally{fs.closeSync(fd);}
}
function readToolDecisions(control){
  let fd;try{fd=fs.openSync(path.join(control,'tool-decisions.jsonl'),fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);}catch(e){if(e.code==='ENOENT')return {version:1,events:[]};throw Error('Unsafe tool decision record.');}
  try{
    const st=fs.fstatSync(fd);if(!st.isFile()||st.nlink!==1||st.size>JOURNAL_LIMIT)throw Error('Unsafe tool decision record.');
    const events=fs.readFileSync(fd,'utf8').split('\n').filter(Boolean).map(JSON.parse);
    const safe=x=>typeof x==='string'&&x.length<=256&&(['[unsupported]','[outside]','[long]','[redacted]','.'].includes(x)||/^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(x)&&!x.split('/').includes('..'));
    if(events.some(r=>Object.keys(r).sort().join(',')!=='cwd,decision,path,reason,tool'||!TOOLS.concat('unknown').includes(r.tool)||!(r.path===null||safe(r.path))||!safe(r.cwd)||!['allow','deny'].includes(r.decision)||!REASONS.includes(r.reason)))throw Error('Malformed tool decision record.');
    return {version:1,events};
  }finally{fs.closeSync(fd);}
}
async function main(){
  const config=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
  let text='';for await(const b of process.stdin){text+=b;if(Buffer.byteLength(text)>262144)throw Error('Hook input limit.');}
  const event=JSON.parse(text);
  const lock=path.join(config.control,'tool-owner');
  if(event.hook_event_name==='PostToolUse'||event.hook_event_name==='PostToolUseFailure'){
    // Only release the owner of this tool invocation.
    try{if(fs.readFileSync(lock,'utf8')===event.tool_use_id)fs.unlinkSync(lock);}catch(e){if(e.code!=='ENOENT')throw e;}
    return;
  }
  // A tool queued behind a still-active tool is denied. No wait, implicit retry or overlap.
  let fd;
  try{
    fd=fs.openSync(lock,'wx',0o600);fs.writeFileSync(fd,event.tool_use_id||'');fs.closeSync(fd);fd=null;
    const decision=decideRepositoryTool(config,event);
    recordToolDecision(config,event,'allow','allowed');
    process.stdout.write(JSON.stringify(decision)+'\n');
  }catch(e){
    if(fd!==undefined&&fd!==null)fs.closeSync(fd);
    if(e.code!=='EEXIST')try{fs.unlinkSync(lock);}catch{}
    const reason=e.reason||(e.code==='EEXIST'?'tool_busy':'boundary_error');
    recordToolDecision(config,event,'deny',reason);
    process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision:'deny',
      permissionDecisionReason:'Repository tool boundary refused this request: '+reason+'. '+(reason==='unsafe_entry'?'Choose a regular file or a safe search subtree. Local artifacts can be removed with isolated Bash.':reason==='outside_draw'?'Use a path and working directory inside this draw.':reason==='tool_busy'?'Wait for the active tool to finish.':'Check this request before continuing.')}})+'\n');
  }
}
if(require.main===module)main().catch(()=>{process.stderr.write('Repository hook refused.\n');process.exitCode=2;});
function hookCommand(){return '/usr/bin/node /control/repository-tool-hook.js /control/config.json';}
module.exports={inside,decideRepositoryTool,toolCommand,hookCommand,recordToolDecision,readToolDecisions};
