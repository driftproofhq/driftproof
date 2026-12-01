// SPDX-License-Identifier: Apache-2.0
'use strict';
// Root-only immutable runtime snapshot. No account or sudoers changes.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const E=require('../lib/repository-execution'),R=require('../lib/repository');
const STUDY=require('../lib/report-021-repository-execution');
function run(bin,args){const r=cp.spawnSync(bin,args,{env:{},encoding:'utf8',timeout:30000,maxBuffer:1048576});if(r.status!==0)throw Error('Runtime prerequisite failed: '+path.basename(bin));return r.stdout.trim();}
function prepareBase(destination,cli){
  if(process.getuid()!==0)throw Error('Run runtime preparation as root.');
  if(fs.existsSync(destination))throw Error('Runtime destination already exists; do not replace a pinned image.');
  const image=path.join(destination,'image');fs.mkdirSync(image,{recursive:true,mode:0o755});
  const copied=new Set();
  function copy(from,to=from){
    const target=path.join(image,to),real=fs.realpathSync(from);
    if(copied.has(target))return;copied.add(target);
    const st=fs.statSync(real);fs.mkdirSync(path.dirname(target),{recursive:true});
    if(st.isDirectory()){
      fs.mkdirSync(target,{recursive:true});
      for(const n of fs.readdirSync(real))if(!['site-packages','__pycache__'].includes(n))copy(path.join(real,n),path.join(to,n));
    }else{fs.copyFileSync(real,target);fs.chmodSync(target,st.mode&0o555);}
  }
  function executable(from,to){
    copy(from,to);
    const result=cp.spawnSync('/usr/bin/ldd',[fs.realpathSync(from)],{env:{},encoding:'utf8',timeout:30000});
    // A statically linked executable has no dependency list.
    for(const dep of (result.stdout||'').matchAll(/(?:=>\s*)?(\/[A-Za-z0-9_./+-]+)/g))if(fs.existsSync(dep[1]))copy(dep[1]);
  }
  for(const name of ['bash','env','bwrap','prlimit','ls','cat','grep','sed','find','sort','touch','mkdir','rm','head','tail','wc','timeout','true'])
    executable('/usr/bin/'+name,'/usr/bin/'+name);
  executable(process.execPath,'/usr/bin/node');
  executable('/usr/bin/python3','/usr/bin/python3');
  const stdlib=run('/usr/bin/python3',['-I','-c','import sysconfig; print(sysconfig.get_path("stdlib"))']);
  copy(stdlib);
  // Include only the CLI executable, never its login directory.
  const fd=fs.openSync(cli,'r'),magic=Buffer.alloc(4);fs.readSync(fd,magic,0,4,0);fs.closeSync(fd);
  if(!magic.equals(Buffer.from([127,69,76,70])))throw Error('The runtime builder requires the installed native Claude executable.');
  if(require('../lib/canonical').sha256(fs.readFileSync(cli))!==DATA.base_configuration.cli_sha256)throw Error('Pinned native CLI bytes required.');
  executable(cli,'/usr/bin/claude');
  copy('/usr/lib64/libsqlite3.so.0','/lib64/libsqlite3.so.0');
  for(const name of ['resolv.conf','hosts','nsswitch.conf'])if(fs.existsSync('/etc/'+name))copy('/etc/'+name);
  if(fs.existsSync('/etc/ssl/certs'))copy('/etc/ssl/certs');
  fs.symlinkSync('bash',path.join(image,'usr/bin/sh'));
  fs.symlinkSync('python3',path.join(image,'usr/bin/python'));
  fs.symlinkSync('usr/bin',path.join(image,'bin'));
  for(const name of ['workspace','runtime','auth','control','tooltmp','proc','dev','tmp'])fs.mkdirSync(path.join(image,name),{recursive:true});
  function freeze(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())freeze(p);else if(!e.isSymbolicLink())fs.chmodSync(p,fs.statSync(p).mode&0o555);}fs.chmodSync(dir,0o555);}
  freeze(image);
  const configuration=DATA.base_configuration;
  const profile={version:1,root:image,image_digest:E.hashRuntime(image),configuration};
  if(profile.image_digest!==DATA.base_pin.runtime_image_digest)throw Error('Pinned base image differs; matching host prerequisites are required.');
  fs.writeFileSync(path.join(destination,'profile.json'),JSON.stringify(profile,null,2)+'\n',{mode:0o444});
  return profile;
}

// The key mode has not been run against a live key.
const DATA=require('../receipts/report-021/runner-runtime.json');
const C=require('../lib/canonical');
function assertStudyProfile(profile){
 const expected=require('../receipts/report-021/runner-inputs.json');
 if(profile.version!==1||profile.image_digest!==expected.runtime_image||
    E.hashRuntime(profile.root)!==expected.runtime_image||
    C.sha256(C.canonicalize(profile.configuration))!==expected.effective_environment)
  throw Error('Pinned study image or configuration differs.');
 const st=fs.lstatSync(profile.root);
 if(!st.isDirectory()||st.uid!==0||(st.mode&0o222))throw Error('Study image must be root-owned and read-only.');
 return profile;
}
function stage(destination){
 fs.mkdirSync(destination,{mode:0o755});
 const npm=path.join(destination,'npm'),wheels=path.join(destination,'wheels');
 fs.mkdirSync(npm,{mode:0o755});fs.mkdirSync(wheels,{mode:0o755});
 for(const dir of [destination,npm,wheels])fs.chmodSync(dir,0o755);
 // Preserve the original input serializations as well as the dependency graph.
 for(const [name,bytes]of Object.entries(DATA.npm_files)){
  fs.writeFileSync(path.join(npm,name),Buffer.from(bytes,'base64'),{flag:'wx',mode:0o644});fs.chmodSync(path.join(npm,name),0o644);
 }
 const requirements=DATA.extension_pin.input_pin.wheels.filter(r=>r.type==='file').map(r=>{
  const [name,version]=r.path.split('-');return name.replaceAll('_','-')+'=='+version+' --hash=sha256:'+r.sha256;
 }).join('\n')+'\n';
 fs.writeFileSync(path.join(destination,'wheels.txt'),requirements,{flag:'wx',mode:0o644});
}
function prepare({destination,cli,npm,wheels,baseProfile}){
 if(process.getuid()!==0||process.env.DRIFTPROOF_STUB==='1')throw Error('Runtime preparation requires root and refuses simulated mode.');
 destination=path.resolve(destination);STUDY.assertRuntimePath(path.dirname(destination));
 fs.mkdirSync(destination,{mode:0o755});fs.chmodSync(destination,0o755);
 STUDY.assertRuntimePath(destination);
 const base=baseProfile?JSON.parse(fs.readFileSync(baseProfile)):prepareBase(path.join(destination,'base'),cli);
 if(base.image_digest!==DATA.base_pin.runtime_image_digest||
    C.sha256(C.canonicalize(base.configuration))!==DATA.base_pin.effective_environment_hash)
  throw Error('Pinned base profile differs.');
 baseProfile=baseProfile||path.join(destination,'base/profile.json');
 const builder=require('./report-021-runtime.cjs').createBuilder(destination,path.resolve(baseProfile));
 const expected=DATA.extension_pin;
 const result=builder.buildExtendedRuntime({base,npm:path.resolve(npm),wheels:path.resolve(wheels),
  inputPin:expected.input_pin,expected,destination:path.join(destination,'runtime')});
 const profile={...result.profile,configuration:{...result.profile.configuration,
  hook_sha256:C.sha256(fs.readFileSync(path.join(__dirname,'../lib/report-021-tool-hook.js')))}};
 assertStudyProfile(profile);
 const file=path.join(destination,'profile.json');
 fs.writeFileSync(file,JSON.stringify(profile,null,2)+'\n',{flag:'wx',mode:0o444});fs.chmodSync(file,0o444);
 STUDY.readRuntimeProfile(file);
 return profile;
}
function main(args=process.argv.slice(2)){
 if(args.length===1&&args[0]==='--help'){
  console.log('Prepare the pinned Report 021 runtime. The key mode has not been run against a live key.');
  console.log('--stage DIR writes locked dependency inputs. Install them outside this repository.');
  console.log('--prepare DIR --cli NATIVE_BINARY --npm STAGED_NPM --wheels WHEELHOUSE [--base-profile FILE]');
  console.log('--check FILE verifies a root-owned readable profile, immutable image and protected, traversable ancestors without symlinks.');
  return;
 }
 const flags={};for(let i=0;i<args.length;i+=2){
  if(!['--stage','--prepare','--cli','--npm','--wheels','--base-profile','--check'].includes(args[i])||!args[i+1]||flags[args[i]])
   throw Error('Invalid runtime preparation arguments.');
  flags[args[i]]=args[i+1];
 }
 if(flags['--stage']&&args.length===2)stage(path.resolve(flags['--stage']));
 else if(flags['--check']&&args.length===2){
  assertStudyProfile(STUDY.readRuntimeProfile(flags['--check']));
 }else if(flags['--prepare']&&flags['--npm']&&flags['--wheels']&&(flags['--cli']||flags['--base-profile'])&&!flags['--stage']&&!flags['--check'])
  prepare({destination:flags['--prepare'],cli:flags['--cli'],npm:flags['--npm'],wheels:flags['--wheels'],baseProfile:flags['--base-profile']});
 else throw Error('Use --help for runtime preparation arguments.');
 console.log('report 021 runtime: PASS');
}
module.exports={prepare,stage,assertStudyProfile,main};
if(require.main===module)try{main();}catch(error){console.error(E.redactRepositoryDiagnostics(error.message));process.exitCode=1;}
