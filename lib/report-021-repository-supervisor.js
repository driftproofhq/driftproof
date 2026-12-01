// SPDX-License-Identifier: Apache-2.0
'use strict';
// The key mode has not been run against a live key.
// Runs only inside the dedicated transient cgroup scope.
const fs=require('node:fs'),path=require('node:path');
const R=require('./report-021-repository'),E=require('./report-021-repository-execution');
const {supervisorCommand,supervisorSettings,verifyRepositoryScope,quiesce,readLease,stopChildren}=require('./repository-supervisor');
function supervisorOutputLimit(args){
  const at=args.indexOf('--max-output-tokens');
  return R.policy({report021:args.includes('--report-021'),maxOutputTokens:at<0?undefined:Number(args[at+1])}).limits.max_output_tokens;
}
function supervisorCallOptions(args){
  const at=args.indexOf('--timeout-ms');
  const limits=R.policy({report021:args.includes('--report-021'),timeoutMs:at<0?undefined:Number(args[at+1])}).limits;
  return {timeoutMs:limits.timeout_ms,graceMs:0};
}
async function main(){
  if(process.getuid()!==0)throw R.repositoryError('CAPTURE_ISOLATION','Supervisor requires the root scope.');
  const args=process.argv.slice(2),profile=args[args.indexOf('--profile')+1],user=args[args.indexOf('--user')+1];
  const callOptions=supervisorCallOptions(args);
  if(!/^[a-z_][a-z0-9_-]{0,31}$/.test(user)||user==='root')throw R.repositoryError('CAPTURE_ISOLATION','Invalid eval user.');
  process.env.DRIFTPROOF_REPOSITORY_PROFILE=profile;
  const report021=args.includes('--report-021'),env=E.environment({report021}),image=env.profile.root,mode=env.mode||'repository';
  const row=fs.readFileSync('/etc/passwd','utf8').split('\n').find(x=>x.split(':')[0]===user)?.split(':');
  if(!row||Number(row[2])===0)throw R.repositoryError('CAPTURE_ISOLATION','Eval user absent.');
  const uid=Number(row[2]),gid=Number(row[3]);
  if(!Number.isSafeInteger(uid)||uid<=0||!Number.isSafeInteger(gid)||gid<=0)throw R.repositoryError('CAPTURE_ISOLATION','Invalid eval credentials.');
  // Scope properties are observed, not accepted from the caller's declaration.
  const cg=fs.readFileSync('/proc/self/cgroup','utf8').split('\n').find(x=>x.startsWith('0::')).slice(3);
  verifyRepositoryScope('/sys/fs/cgroup'+cg,fs.readFileSync,mode);
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'driftproof-490-draw-'));
  let mounted=false,finished=false,secret=null;
  const cleanup=()=>{if(finished)return;finished=true;stopChildren();if(mounted)supervisorCommand('/usr/bin/umount',['-l',root]);fs.rmSync(root,{recursive:true,force:true});};
  for(const signal of ['SIGTERM','SIGINT','SIGHUP'])process.on(signal,()=>{cleanup();process.exit(143);});
  process.stdin.on('end',()=>{if(!finished){cleanup();process.exit(143);}});
  try{
    supervisorCommand('/usr/bin/mount',['-t','tmpfs','-o','size=268435456,nr_inodes=4096,nosuid,nodev','tmpfs',root]);mounted=true;
    fs.chmodSync(root,0o755);
    const workspace=path.join(root,'workspace'),control=path.join(root,'control'),temp=path.join(root,'temp'),auth=path.join(root,'auth');
    fs.mkdirSync(path.join(auth,'.claude'),{recursive:true,mode:0o700});
    fs.chownSync(auth,uid,gid);fs.chownSync(path.join(auth,'.claude'),uid,gid);
    fs.mkdirSync(temp,{mode:0o700});fs.chownSync(temp,uid,gid);
    const starterAt=args.indexOf('--starter'),named=starterAt<0?null:R.namedStarter(args[starterAt+1]);
    if(!named||mode!=='repository'||args[args.indexOf('--starter-hash')+1]!==named.manifest.sha256)throw R.repositoryError('STARTER_MISMATCH','Supervisor starter binding differs.');
    const starterFiles=R.materializeStarter(named.variant,workspace).files;
    fs.mkdirSync(control,{mode:0o755});
    for(const f of ['repository.js','repository-tool-hook.js','repository-auth.js','report-021-repository-auth.js','canonical.js']){
      fs.copyFileSync(path.join(__dirname,report021&&f==='repository-tool-hook.js'?'report-021-tool-hook.js':f),path.join(control,f));fs.chmodSync(path.join(control,f),0o444);
    }
    // Directory writes are limited to the tool lease. Immutable config files remain root-owned.
    fs.chownSync(control,uid,gid);fs.chmodSync(control,0o755);
    function own(dir){fs.chownSync(dir,uid,gid);for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())own(f);else fs.chownSync(f,uid,gid);}}
    own(workspace);
    const config={workspace:'/workspace',image:'/runtime',control:'/control',temp:'/tooltmp'};
    fs.writeFileSync(path.join(control,'config.json'),JSON.stringify(config),{mode:0o444});
    const hook=require('./report-021-tool-hook').hookCommand();
    fs.writeFileSync(path.join(control,'settings.json'),JSON.stringify(supervisorSettings({mode,hook})),{mode:0o444});
    // No PAM here: sudo can move its subtree out of this scope via pam_systemd.
    // setpriv execs with dropped credentials in the already verified cgroup.
    const base=['--reuid='+uid,'--regid='+gid,'--clear-groups','--no-new-privs','--inh-caps=-all','--ambient-caps=-all','--pdeathsig=KILL','--','/usr/bin/env','-i','/usr/bin/prlimit','--cpu=900:900','--fsize=67108864:67108864','--nofile=128:128','--',
      '/usr/bin/bwrap','--unshare-pid','--unshare-ipc','--unshare-uts','--die-with-parent','--new-session','--cap-drop','ALL',
      '--ro-bind',image,'/','--ro-bind',image,'/runtime','--bind',workspace,'/workspace',
      '--bind',control,'/control','--bind',temp,'/tooltmp','--proc','/proc','--dev','/dev','--tmpfs','/tmp','--chdir','/workspace',
      '--clearenv','--setenv','PATH','/usr/bin:/bin','--setenv','HOME','/auth',
      '--setenv','CLAUDE_CODE_MAX_OUTPUT_TOKENS',String(supervisorOutputLimit(args))];
    const at=args.indexOf('driftproof-eval-hop'),bin=args[at+1],cliArgs=args.slice(at+2);
    if(!['claude','node'].includes(bin))throw R.repositoryError('CAPTURE_ISOLATION','Unsupported control executable.');
    const frame=await new Promise((resolve,reject)=>{
      let line='';
      const receive=chunk=>{
        line+=chunk.toString('utf8');
        if(Buffer.byteLength(line)>1048576){process.stdin.off('data',receive);reject(R.repositoryError('CAPTURE_INPUT','Input limit.'));return;}
        const i=line.indexOf('\n');if(i>=0){process.stdin.off('data',receive);try{resolve(JSON.parse(line.slice(0,i)));}catch(e){reject(e);}}
      };
      process.stdin.on('data',receive);process.stdin.resume();
    });
    const input=frame.input;
    let ownerStart;try{ownerStart=fs.readFileSync('/proc/'+frame.owner_pid+'/stat','utf8').split(') ')[1].split(' ')[19];}catch{}
    if(!ownerStart||ownerStart!==frame.owner_start)throw R.repositoryError('CAPTURE_OWNER','Owner has stopped.');
    if(typeof input!=='string')throw R.repositoryError('CAPTURE_INPUT','Missing input lease.');
    const studyFlags=args.slice(0,at),studyDry=studyFlags.includes('--report-021-stub'),studyKey=studyFlags.includes('--report-021-key');
    if(!report021||studyDry===studyKey)throw R.repositoryError('CAPTURE_INPUT','Select exactly one study execution mode.');
    if(studyDry&&studyKey)throw R.repositoryError('CAPTURE_INPUT','Conflicting study key modes.');
    if((studyDry||studyKey)&&(mode!=='repository'||bin!=='claude'))throw R.repositoryError('CAPTURE_INPUT','Study mode requires repository Claude capture.');
    if(!studyKey&&frame.api_key!==undefined)throw R.repositoryError('CAPTURE_INPUT','Unexpected key input.');
    if(studyDry){
      fs.copyFileSync(path.join(__dirname,'../scripts/report-021-stub.cjs'),path.join(control,'report-021-stub.cjs'));
      fs.chmodSync(path.join(control,'report-021-stub.cjs'),0o444);
      base.push('--unshare-net');
    }
    if(bin==='claude')require('./report-021-repository-auth').assertCliAuthentication(path.join(image,'usr/bin/claude'));
    secret=studyKey?require('./report-021-repository-auth').apiKeyBytes(Buffer.from(frame.api_key||'')):null;
    delete frame.api_key;
    const launch=[...base,'--bind',auth,'/auth',...(studyDry?['/usr/bin/node','/control/report-021-stub.cjs']:secret?['/usr/bin/node','/control/report-021-repository-auth.js','--api-cli']:['/usr/bin/'+bin]),...cliArgs];
    if(bin==='claude')launch.push('--settings','/control/settings.json','--no-session-persistence');
    const result=await E.collectProcess({file:'/usr/bin/setpriv',args:launch,env:{}},{input,...callOptions,...(secret?{privateInput:secret}:{})});
    if(studyDry)result.evidence_kind='synthetic';
    await quiesce();
    if(args.includes('--snapshot'))result.workspace_snapshot=require('./workspace-snapshot').captureWorkspaceSnapshot(workspace,env.runtime_image_digest);
    // Collector executes as the eval uid and returns bytes on the supervisor-owned pipe.
    const collector="const R=require('/control/repository');const fs=require('node:fs');try{const files=R.collectRepositoryWorkspace('/workspace',JSON.parse(fs.readFileSync('/control/manifest.json','utf8')));console.log(JSON.stringify({files,collection:{enumeration_complete:true,omissions:files.filter(f=>!f.included).length}}))}catch(e){console.log(JSON.stringify({files:e.capture?.files||[],collection:e.capture?.collection||{enumeration_complete:false,total:null},error:{code:e.code||'CAPTURE_COLLECTION',path_bytes_hex:e.path_bytes_hex,resource_kind:e.resource_kind}}))}";
    fs.writeFileSync(path.join(control,'manifest.json'),JSON.stringify(named.manifest),{mode:0o444});
    const collected=supervisorCommand('/usr/bin/setpriv',[...base,'--unshare-net','/usr/bin/node','-e',collector],{env:{}});
    const capture=JSON.parse(collected);
    result.workspace=capture.files;result.collection=capture.collection;
    if(capture.error)result.delivery={complete:false,terminal_status:capture.error.code==='CAPTURE_RESOURCE_LIMIT'?'resource_limit':'incomplete_evidence',reason:capture.error.code,...(capture.error.path_bytes_hex?{path_bytes_hex:capture.error.path_bytes_hex}:{}),...(capture.error.resource_kind?{resource_kind:capture.error.resource_kind}:{})};
    if(report021)result.tool_boundary=require('./report-021-tool-hook').readToolDecisions(control);
    if(named)result.starter_manifest=starterFiles;
    require('./report-021-repository-auth').assertCredentialAbsent(result,secret);
    if(secret)secret.fill(0);
    cleanup();
    process.stdout.write(JSON.stringify({runtime_image_digest:env.runtime_image_digest,result})+'\n');
  }finally{if(secret)secret.fill(0);try{cleanup();}finally{process.stdin.destroy();}}
}
if(require.main===module)main().catch(e=>{process.stdout.write(JSON.stringify({error:{code:e.code||'CAPTURE_ISOLATION',message:E.redactRepositoryDiagnostics(e.message,1024),...(e.diagnostics?{diagnostics:e.diagnostics}:{})}})+'\n');process.exitCode=1;});
function supervisorPath(){return __filename;}
module.exports={supervisorOutputLimit,supervisorSettings,supervisorCommand,supervisorPath,supervisorCallOptions,verifyRepositoryScope,quiesce,readLease,stopChildren};
