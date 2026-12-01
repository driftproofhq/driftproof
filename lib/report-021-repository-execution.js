// SPDX-License-Identifier: Apache-2.0
'use strict';
// The key mode has not been run against a live key.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const {canonicalize}=require('./canonical');
const R=require('./report-021-repository');
let stubRunner=null,stubWorld=null;
function setStubRunner(fn) {
  if(process.env.DRIFTPROOF_STUB!=='1')throw R.repositoryError('CAPTURE_ISOLATION','Test runner requires the explicit stub surface.');
  stubRunner=fn;
}
// A stub tools-on run names its world here; a live one reads its runtime profile.
function setStubWorld(world) {
  if(process.env.DRIFTPROOF_STUB!=='1')throw R.repositoryError('CAPTURE_ISOLATION','A stub world requires the explicit stub surface.');
  stubWorld=world===null?null:R.assertWorld(world);
}
function assertRequest({surface,trusted=false}) {
  if(surface!=='claude-cli')throw R.repositoryError('CAPTURE_SURFACE','Repository capture requires claude-cli.');
  if(trusted)throw R.repositoryError('CAPTURE_ISOLATION','Repository capture requires isolated execution.');
}
function profileFile() {
 const file=process.env.DRIFTPROOF_REPOSITORY_PROFILE;
 if(!file)throw R.repositoryError('CAPTURE_ENVIRONMENT','Set DRIFTPROOF_REPOSITORY_PROFILE to a root-owned profile built with scripts/prepare-report-021-runtime.js.');
 return file;
}
function runtimePathError(file,reason){
 return R.repositoryError('CAPTURE_ENVIRONMENT','Runtime path '+JSON.stringify(file)+' '+reason+'. Choose a root-owned, non-symlinked directory, then rebuild with sudo node scripts/prepare-report-021-runtime.js --prepare DIR using the README inputs. Use root-owned directories that others can traverse and cannot write, and a root-owned readable profile with no symlink components.');
}
// Query only access-ACL presence. Never return ACL contents or inherit credentials.
const ACCESS_ACL_PROBE=[
 'import errno,json,os,sys',
 'result=[]',
 'for file in json.loads(sys.argv[1]):',
 ' try:',
 '  os.getxattr(file,"system.posix_acl_access",follow_symlinks=False)',
 '  result.append("present")',
 ' except OSError as error:',
 '  result.append("absent" if error.errno==errno.ENODATA else "unreadable")',
 'print(json.dumps(result))'
].join('\n');
function assertNoAccessAcl(files){
 const result=cp.spawnSync('/usr/bin/python3',['-I','-S','-c',ACCESS_ACL_PROBE,JSON.stringify(files)],
  {env:{},encoding:'utf8',timeout:10000,maxBuffer:65536});
 let states;
 try{if(result.error||result.status!==0)throw Error();states=JSON.parse(result.stdout);}catch{
  throw runtimePathError(files[0],'cannot be checked for POSIX ACLs with the host Python interpreter');
 }
 if(!Array.isArray(states)||states.length!==files.length||states.some(state=>!['absent','present','unreadable'].includes(state)))
  throw runtimePathError(files[0],'has unreadable POSIX ACL check results');
 for(let index=0;index<files.length;index++){
  if(states[index]==='present')throw runtimePathError(files[index],'has a POSIX ACL; access ACLs are unsupported');
  if(states[index]==='unreadable')throw runtimePathError(files[index],'cannot be inspected for a POSIX ACL');
 }
}
function assertRuntimePath(file,kind='directory'){
 if(typeof file!=='string'||!path.isAbsolute(file)||path.resolve(file)!==file)
  throw runtimePathError(file,'must be an absolute path without dot components');
 const parts=file.split(path.sep).filter(Boolean),components=[];
 let current=path.parse(file).root,st;
 for(let index=0;index<=parts.length;index++){
  if(index)current=path.join(current,parts[index-1]);
  components.push(current);
  try{st=fs.lstatSync(current);}catch{throw runtimePathError(current,'cannot be inspected');}
  const directory=index<parts.length||kind==='directory';
  if(st.isSymbolicLink())throw runtimePathError(current,'is a symlink');
  if(directory?!st.isDirectory():!st.isFile())throw runtimePathError(current,directory?'must be a directory':'must be a regular profile file');
  if(st.uid!==0)throw runtimePathError(current,'must be root-owned');
  if(st.mode&0o022)throw runtimePathError(current,'must not be writable by group or others');
  if(directory?!(st.mode&0o001):!(st.mode&0o004))
   throw runtimePathError(current,directory?'must be traversable by others':'must be readable by others');
  if(st.gid!==0&&!(st.mode&(directory?0o010:0o040)))
   throw runtimePathError(current,directory?'must be traversable by its owning group or have group zero':'must be readable by its owning group or have group zero');
 }
 assertNoAccessAcl(components);
 return st;
}
function readRuntimeProfile(file){
 const st=assertRuntimePath(file,'file');
 if(st.size>65536)throw runtimePathError(file,'exceeds the profile size limit');
 let profile;
 try{profile=JSON.parse(fs.readFileSync(file,{encoding:'utf8',flag:fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK}));}
 catch{throw runtimePathError(file,'must contain a readable JSON profile');}
 if(!profile||typeof profile.root!=='string')throw runtimePathError(file,'must name an image root');
 assertRuntimePath(profile.root);
 return profile;
}
function environment({report021=true}={}) {
  if(!report021)throw R.repositoryError('CAPTURE_MODE','Report 021 execution requires the study path.');
  if(process.env.DRIFTPROOF_STUB==='1')return {
    runtime_image_digest:R.repositoryDigest(fs.readFileSync(process.execPath)),
    effective_environment_hash:R.repositoryDigest(canonicalize({node:process.version,resources:R.RESOURCES,tools:R.TOOLS})),
    ...(stubWorld?{mode:R.TOOLS_ON_MODE,world:stubWorld}:{})};
  const profile=readRuntimeProfile(profileFile());
  if(profile.version!==1||!path.isAbsolute(profile.root)||!profile.image_digest||!profile.configuration)
    throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime profile is incomplete.');
  if(profile.configuration.hook_sha256!==R.repositoryDigest(fs.readFileSync(path.join(__dirname,report021?'report-021-tool-hook.js':'repository-tool-hook.js'))))throw R.repositoryError('CAPTURE_ENVIRONMENT','Tool boundary differs from pinned configuration.');
  const root=fs.statSync(profile.root);
  if(root.uid!==0||(root.mode&0o222))throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime snapshot must be root-owned and read-only.');
  const actual=hashRuntime(profile.root);
  if(actual!==profile.image_digest)throw R.repositoryError('CAPTURE_ENVIRONMENT','Mounted runtime bytes differ.');
  // A tools-on profile names its mode and world; the default profile names neither.
  const mode=profile.configuration.mode===undefined?'repository':profile.configuration.mode;
  if(mode!=='repository'&&mode!==R.TOOLS_ON_MODE)throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime profile names an unknown mode.');
  const world=mode===R.TOOLS_ON_MODE?R.assertWorld(profile.configuration.world):undefined;
  if(world&&profile.configuration.tools_on_hook_sha256!==R.repositoryDigest(fs.readFileSync(path.join(__dirname,'repository-tools-on-hook.js'))))throw R.repositoryError('CAPTURE_ENVIRONMENT','Tools-on boundary differs from pinned configuration.');
  return {runtime_image_digest:actual,effective_environment_hash:R.repositoryDigest(canonicalize(profile.configuration)),profile,...(world?{mode,world}:{})};
}
function assertProfileMode(env,mode){
  if((env.mode||'repository')!==mode)throw R.repositoryError('CAPTURE_ENVIRONMENT','The runtime profile is for another repository mode.');
}
function hashRuntime(root) {
  const hash=crypto.createHash('sha256');
  let count=0,total=0;const began=Date.now();
  function walk(rel='') {
    const file=path.join(root,rel),st=fs.lstatSync(file);
    if(++count>200000||Date.now()-began>30000||rel.split('/').length>32)throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime entry cap.');
    hash.update(rel+'\0'+(st.mode&4095)+'\0');
    if(st.isSymbolicLink()){hash.update('link\0'+fs.readlinkSync(file));return;}
    if(st.isDirectory()){for(const n of fs.readdirSync(file).sort())walk(rel?rel+'/'+n:n);return;}
    if(!st.isFile())throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime contains a special file.');
    if((total+=st.size)>4294967296)throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime byte cap.');
    const fd=fs.openSync(file,'r'),buf=Buffer.alloc(1024*1024);try{let n;while((n=fs.readSync(fd,buf,0,buf.length,null))){if(Date.now()-began>30000)throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime validation time limit.');hash.update(buf.subarray(0,n));}}finally{fs.closeSync(fd);}
  }
  walk();return hash.digest('hex');
}
const {redactRepositoryDiagnostics,repositoryProcessDiagnostics,repositoryExecutionFailure}=require('./repository-execution');
function buildPlan({bin,args,user,trusted=false,timeoutMs,snapshot=false,phase='generation',mode='repository',world,starter,maxOutputTokens,report021=true}) {
  assertRequest({surface:'claude-cli',trusted});
  report021=report021||starter?.variant?.startsWith('project-825/')||starter?.variant==='report-021/generic/1';
  if(report021&&mode!=='repository')throw R.repositoryError('CAPTURE_MODE','Study path requires ordinary repository mode.');
  if(report021&&starter===undefined)starter=R.namedStarter('report-021/generic/1');
  const env=environment({report021});
  if(process.env.DRIFTPROOF_STUB!=='1')assertProfileMode(env,mode);
  const toolsOn=mode===R.TOOLS_ON_MODE;
  // A live tools-on draw takes the world its verified profile names, never a caller's.
  if(toolsOn&&process.env.DRIFTPROOF_STUB!=='1'&&world!==undefined&&canonicalize(world)!==canonicalize(env.world))throw R.repositoryError('WORLD_BINDING','The requested world is not the runtime profile\'s.');
  const repository={...R.policy({timeoutMs,maxOutputTokens,report021,...(starter===undefined?{}:{starter}),...(toolsOn?{mode,world:world??env.world}:{})}),runtime_image_digest:env.runtime_image_digest,effective_environment_hash:env.effective_environment_hash,...(report021?{report_021:true}:{})};
  const room=R.resourcesFor(mode);
  const scope='driftproof-490-'+crypto.randomBytes(12).toString('hex');
  // HOP_LABEL remains a stable boundary in the plan for request inspection.
  if(!['generation','hidden-tests'].includes(phase)||phase==='hidden-tests'&&snapshot)throw R.repositoryError('EXECUTION_PHASE','Invalid execution phase.');
  const supervisor=phase==='hidden-tests'?require('./report-021-hidden-supervisor').hiddenSupervisorPath():require('./report-021-repository-supervisor').supervisorPath();
  const argv=['-n','/usr/bin/systemd-run','--scope','--quiet','--collect','--unit='+scope,
    '-p','MemoryMax='+(room.memory===R.RESOURCES.memory?'512M':room.memory),'-p','MemorySwapMax=0','-p','OOMPolicy=kill','-p','TasksMax='+room.processes,'-p','CPUQuota=100%',
    '-p','RuntimeMaxSec='+(Math.ceil(repository.limits.timeout_ms/1000)+60),'-p','KillMode=control-group',
    '/usr/bin/unshare','--mount','--propagation','private','--',process.execPath,supervisor,'--profile',profileFile(),'--timeout-ms',String(repository.limits.timeout_ms),'--user',user,...(report021?['--report-021']:[]),...(snapshot?['--snapshot']:[]),...(maxOutputTokens===undefined?[]:['--max-output-tokens',String(repository.limits.max_output_tokens)]),...(starter===undefined?[]:['--starter',starter.variant,'--starter-hash',repository.starter_hash]),'--','driftproof-eval-hop',bin,...args];
  return {mode:'isolated',user,file:'/usr/bin/sudo',args:argv,env:{},collect:'repository',repository,scope,
    executable:bin,command_args:args};
}
function assertSudoInputLoggingDisabled(plan){
 const refuse=()=>{throw R.repositoryError('CAPTURE_INPUT_LOGGING','Sudo input logging must be disabled and its policy readable before key transmission.');};
 if(plan.file!=='/usr/bin/sudo'||plan.args?.[0]!=='-n'||plan.args?.[1]!=='/usr/bin/systemd-run')refuse();
 // Inspect all reported defaults and command tags. Ambiguous overrides refuse.
 // This query has no credential on stdin, in argv or in its environment.
 for(const args of [['-n','-ll'],['-n','-ll','--',...plan.args.slice(1)]]){
 const result=cp.spawnSync('/usr/bin/sudo',args,{env:{LC_ALL:'C'},encoding:'utf8',timeout:10000,maxBuffer:1048576});
 const text=result.stdout;
 if(result.error||result.status!==0||typeof text!=='string'||
  (args.length===2&&!/^Matching Defaults entries /m.test(text))||!/^Sudoers entry:/m.test(text)||
  !/^\s+Commands:/m.test(text)||(args.length>2&&!text.includes('/usr/bin/systemd-run')))refuse();
 for(const flag of text.matchAll(/(?:^|[\s,:])(!?)(log_input|log_stdin|log_ttyin)\b/ig))if(flag[1]!=='!')refuse();
 }
}
async function collectProcess(plan,{input='',timeoutMs=plan.repository?.limits.timeout_ms??R.LIMITS.timeout_ms,graceMs=5000,privateInput,studyKey,signal,onDispatch}={}) {
  if(studyKey)assertSudoInputLoggingDisabled(plan);
  return new Promise((resolve,reject)=>{
    if(signal?.aborted){reject(Object.assign(Error('Run interrupted.'),{code:'ABORT_ERR'}));return;}
    onDispatch?.();
    const child=cp.spawn(plan.file,plan.args,{env:plan.env,stdio:['pipe','pipe','pipe',...(privateInput?['pipe']:[])],...(plan.cwd?{cwd:plan.cwd}:{})});
    const out=[];let err=Buffer.alloc(0),size=0,es=0,limit=false,timedOut=false,done=false;
    const stdoutCap=plan.repository?2*R.RESOURCES.stream_bytes+2097152:R.RESOURCES.stream_bytes;
    let hardTimer;const kill=()=>{child.kill('SIGTERM');hardTimer ||= setTimeout(()=>child.kill('SIGKILL'),5000);};
    if(signal)signal.addEventListener('abort',kill,{once:true});
    const timer=setTimeout(()=>{timedOut=true;kill();},timeoutMs+graceMs);
    child.on('error',e=>{clearTimeout(timer);signal?.removeEventListener('abort',kill);reject(e);});
    child.stdout.on('data',buf=>{if(size<stdoutCap)out.push(buf.subarray(0,stdoutCap-size));size+=buf.length;if(size>stdoutCap){limit=true;kill();}});
    child.stderr.on('data',buf=>{es+=buf.length;err=Buffer.concat([err,buf]);if(err.length>65536)err=Buffer.from(err.subarray(err.length-65536));if(es>65536){limit=true;kill();}});
    child.on('close',(code,childSignal)=>{
      if(done)return;done=true;signal?.removeEventListener('abort',kill);clearTimeout(timer);clearTimeout(hardTimer);child.stdin.end();
      // Drop a clipped first line, which could start halfway through a credential.
      if(es>65536){const newline=err.indexOf(10);err=newline<0?Buffer.alloc(0):err.subarray(newline+1);}
      resolve({code,signal:childSignal,stdout:Buffer.concat(out).toString('utf8'),stderr:err.toString('utf8'),timedOut,
        ...(limit?{delivery:{complete:false,terminal_status:'resource_limit',resource_kind:'stream_bytes'}}:{})});
    });
    child.stdin.on('error',()=>{});
    if(privateInput){child.stdio[3].on('error',()=>{});child.stdio[3].end(privateInput);}
    // A live supervisor holds this pipe as an owner lease. EOF terminates its scope.
    if(plan.repository)child.stdin.write(JSON.stringify({input,...(studyKey?{api_key:studyKey.toString()}:{}),owner_pid:process.pid,owner_start:fs.readFileSync('/proc/self/stat','utf8').split(') ')[1].split(' ')[19]})+'\n');
    else {child.stdin.end(input);}
  });
}
async function execute(plan,opts) {
  const expected=environment({report021:plan.repository.report_021===true});
  for(const k of ['runtime_image_digest','effective_environment_hash'])if(plan.repository[k]!==expected[k])
    throw R.repositoryError('CAPTURE_ENVIRONMENT','Runtime identity differs before dispatch.');
  if(stubRunner) {
    if(process.env.DRIFTPROOF_STUB!=='1')throw R.repositoryError('CAPTURE_ISOLATION','Stub runner cannot execute a live call.');
    return {...await stubRunner(plan,opts),evidence_kind:'simulated'};
  }
  const C=require('./checkpoint');C.scopeStarted(plan.scope);
  let result;try{result=await collectProcess(plan,opts);}finally{C.scopeStopped(plan.scope);}
  if(result.delivery)return {...result,diagnostics:repositoryProcessDiagnostics(result)};
  let frame;try{frame=JSON.parse(result.stdout);}catch{}
  if(!frame||typeof frame!=='object'||Array.isArray(frame)||(!frame.error&&(!frame.result||typeof frame.result!=='object'||Array.isArray(frame.result)||typeof frame.runtime_image_digest!=='string')))
    throw repositoryExecutionFailure('CAPTURE_COLLECTION','Supervisor evidence is incomplete.',result);
  if(frame.error)throw repositoryExecutionFailure(typeof frame.error.code==='string'?frame.error.code:'CAPTURE_ISOLATION','Repository boundary refused execution. '+redactRepositoryDiagnostics(frame.error.message,1024),result,frame.error.diagnostics);
  if(result.timedOut||result.code!==0||result.signal)throw repositoryExecutionFailure('CAPTURE_SUPERVISOR','Supervisor did not complete cleanly.',result);
  if(frame.runtime_image_digest!==expected.runtime_image_digest)throw R.repositoryError('CAPTURE_ENVIRONMENT','Execution image identity differs.');
  return frame.result;
}
function assertQuiescent(unit){
  if(!/^driftproof-490-[a-f0-9]{24}$/.test(unit))throw R.repositoryError('RESUME_NOT_QUIESCENT','Invalid execution scope.');
  const r=cp.spawnSync('/usr/bin/systemctl',['show',unit+'.scope','--property=ActiveState','--value'],{env:{},encoding:'utf8',timeout:10000,maxBuffer:4096});
  if(r.error||r.status!==0||!['inactive','failed'].includes(r.stdout.trim()))throw R.repositoryError('RESUME_NOT_QUIESCENT','Previous execution scope has not stopped.');
  // A failed unit is acceptable only after every task has exited.
  const folder='/sys/fs/cgroup/system.slice/'+unit+'.scope';
  try{if(fs.readFileSync(folder+'/cgroup.procs','utf8').trim())throw R.repositoryError('RESUME_NOT_QUIESCENT','Previous execution scope contains processes.');}
  catch(e){if(e.code!=='ENOENT')throw e;}
}
module.exports={assertNoAccessAcl,assertRuntimePath,readRuntimeProfile,assertSudoInputLoggingDisabled,setStubWorld,assertProfileMode,redactRepositoryDiagnostics,repositoryProcessDiagnostics,repositoryExecutionFailure,profileFile,assertQuiescent,assertRequest,environment,hashRuntime,buildPlan,execute,collectProcess,setStubRunner};
