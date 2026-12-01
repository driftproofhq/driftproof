// SPDX-License-Identifier: Apache-2.0
'use strict';
// The key mode has not been run against a live key.
const fs=require('node:fs'),MAX_BYTES=4096;
const base=require('./repository-auth');
module.exports={assertCliAuthentication:base.assertCliAuthentication,assertCredentialAbsent:base.assertCredentialAbsent};
function bootstrap(){
 let secret;
 try{
  if(process.argv[2]!=='--api-cli'||typeof process.execve!=='function')throw Error('API bootstrap refused.');
  const bytes=Buffer.alloc(MAX_BYTES+1);let at=0,n;
  try{while(at<bytes.length&&(n=fs.readSync(3,bytes,at,bytes.length-at,null))>0)at+=n;}finally{fs.closeSync(3);}
  try{secret=apiKeyBytes(bytes.subarray(0,at));}finally{bytes.fill(0);}
  const maxOutputTokens=Number(process.env.CLAUDE_CODE_MAX_OUTPUT_TOKENS||16384);
  if(!Number.isSafeInteger(maxOutputTokens)||maxOutputTokens<1||maxOutputTokens>16384)throw Error('Output limit refused.');
  const env={PATH:'/usr/bin:/bin',HOME:'/auth',ANTHROPIC_API_KEY:secret.toString(),CLAUDE_CODE_MAX_OUTPUT_TOKENS:String(maxOutputTokens),DISABLE_TELEMETRY:'1',DISABLE_ERROR_REPORTING:'1'};secret.fill(0);
  try{
  process.execve('/usr/bin/claude',['/usr/bin/claude',...process.argv.slice(3)],env);
  }finally{delete env.ANTHROPIC_API_KEY;delete env.CLAUDE_CODE_OAUTH_TOKEN;}
 }catch{if(secret)secret.fill(0);process.stderr.write('Repository API bootstrap refused. No fallback.\n');process.exitCode=1;}
}
if(require.main===module)bootstrap();
// Report 021 key input. The key mode has not been run against a live key.
function apiKeyBytes(bytes) {
 if(bytes.length&&bytes.at(-1)===10)bytes=bytes.subarray(0,bytes.length-1);
 if(bytes.length<16||bytes.length>MAX_BYTES||bytes.some(b=>b<33||b>126))throw Error('API key input refused.');
 return Buffer.from(bytes);
}
async function withApiKey({keyFile,env=process.env},callback) {
 let key,raw,fd;
 const clear=()=>{if(key)key.fill(0);if(raw)raw.fill(0);};

 try {
  if(keyFile!==undefined){
   delete env.ANTHROPIC_API_KEY;delete process.env.ANTHROPIC_API_KEY;
   fd=fs.openSync(keyFile,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
   const st=fs.fstatSync(fd);
   if(!st.isFile()||st.nlink!==1||st.uid!==process.getuid()||(st.mode&0o077)!==0||st.size<1||st.size>MAX_BYTES)throw Error('API key file refused.');
   raw=Buffer.alloc(MAX_BYTES+1);let at=0,n;
   while(at<raw.length&&(n=fs.readSync(fd,raw,at,raw.length-at,null))>0)at+=n;
   const after=fs.fstatSync(fd);
   if(at!==st.size||after.size!==st.size||after.mtimeMs!==st.mtimeMs||after.ctimeMs!==st.ctimeMs)throw Error('API key file changed.');
   key=apiKeyBytes(raw.subarray(0,at));
  }else{
   const value=env.ANTHROPIC_API_KEY;
   delete env.ANTHROPIC_API_KEY;
   if(typeof value!=='string')throw Error('API key input missing.');
   raw=Buffer.from(value);key=apiKeyBytes(raw);
  }
 }catch{clear();throw Error('API key input refused; use an owner-only regular file or the key environment variable.');}
 finally{if(fd!==undefined)fs.closeSync(fd);if(raw)raw.fill(0);}
 try{return await withInterruption(signal=>callback(key,signal));}
 catch(error){
  const safe={CAPTURE_INPUT_LOGGING:'Sudo input logging must be disabled and its policy readable before key transmission.',CAPTURE_ENVIRONMENT:'Pinned runtime setup refused. Check the root-owned profile, image and hook.',CAPTURE_ISOLATION:'Repository isolation setup refused.',ENOENT:'A required setup file or executable is missing.',EEXIST:'The output directory already exists.',CLI_EXIT:'Pinned CLI or authentication boundary refused.',ABORT_ERR:'Run interrupted.'};
  const setup=new Set(['Pinned Report 021 runtime required','Dedicated evaluation user required','In-memory stub mode cannot run this study','Output directory required']);
  const code=error?.code,message=error?.message;
  throw Object.assign(Error(Object.hasOwn(safe,code)?safe[code]:setup.has(message)?message:'API key operation failed; credential details suppressed.'),{code:Object.hasOwn(safe,code)?code:'KEY_OPERATION_FAILED'});
 }
 finally{clear();}
}
module.exports.apiKeyBytes=apiKeyBytes;
module.exports.withApiKey=withApiKey;

async function withInterruption(callback){
 const controller=new AbortController(),interrupted=()=>controller.abort();
 for(const signal of ['SIGINT','SIGTERM','SIGHUP'])process.prependListener(signal,interrupted);
 try{return await callback(controller.signal);}
 finally{for(const signal of ['SIGINT','SIGTERM','SIGHUP'])process.removeListener(signal,interrupted);}
}
module.exports.withInterruption=withInterruption;
