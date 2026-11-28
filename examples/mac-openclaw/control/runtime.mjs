import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {withControlLock,coordinationDirectory,readControlState,writeControlState,controlError} from './coordination.mjs';

const exec=promisify(execFile),sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export const projectRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
export const controlDirectory=path.join(projectRoot,'data/mac/control');
export const bridgeSocket=path.join(os.homedir(),'Library/Application Support/Peekaboo/bridge.sock');
export const readRuntime=root=>JSON.parse(fs.readFileSync(path.join(root,'data/mac/control/runtime.json'),'utf8'));
export const readVersionLock=root=>JSON.parse(fs.readFileSync(path.join(root,'examples/mac-openclaw/control/versions.json'),'utf8'));
const verifiedBinaries=new Map();
export function verifiedRuntime(root){
  const runtime=readRuntime(root),lock=readVersionLock(root),expected=lock.cli?.[process.arch]?.binarySha256;
  if(runtime.version!==lock.version||!expected||typeof runtime.binary!=='string'||!path.isAbsolute(runtime.binary))throw controlError('CONTROL_COMPONENT_REINSTALL_REQUIRED');
  const st=fs.lstatSync(runtime.binary,{bigint:true});
  if(!st.isFile()||st.isSymbolicLink())throw controlError('CONTROL_CLIENT_IDENTITY_MISMATCH');
  const fingerprint=[st.dev,st.ino,st.size,st.mtimeNs,st.ctimeNs,expected].join(':');
  if(verifiedBinaries.get(runtime.binary)!==fingerprint){
    if(createHash('sha256').update(fs.readFileSync(runtime.binary)).digest('hex')!==expected)throw controlError('CONTROL_CLIENT_IDENTITY_MISMATCH');
    verifiedBinaries.set(runtime.binary,fingerprint);
  }
  return runtime;
}
export function validateControlRoot(root){
  if(typeof root!=='string'||!path.isAbsolute(root)||!fs.existsSync(path.join(root,'examples/mac-openclaw/control/versions.json')))throw new Error('EXPLICIT_PROJECT_ROOT_REQUIRED');
  return fs.realpathSync(root);
}
export function enabled(root=projectRoot){try{return JSON.parse(fs.readFileSync(path.join(root,'data/mac/control/control.json'),'utf8')).enabled===true;}catch{return false;}}
export function controlAuthorization(root){
  const file=path.join(root,'data/mac/control/control.json'),fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
  try{
    const st=fs.fstatSync(fd,{bigint:true}),bytes=fs.readFileSync(fd);
    if(!st.isFile()||st.uid!==BigInt(process.getuid())||(st.mode&0o077n)||bytes.length>4096||JSON.parse(bytes.toString('utf8')).enabled!==true)throw controlError('COMPUTER_CONTROL_STOPPED');
    return {file,dev:st.dev,ino:st.ino,digest:createHash('sha256').update(bytes).digest('hex')};
  }finally{fs.closeSync(fd);}
}
export function socketSignature(socket=bridgeSocket){
  try{
    const st=fs.lstatSync(socket);
    if(!st.isSocket()||st.isSymbolicLink()||st.uid!==process.getuid()||(st.mode&0o077))throw controlError('CONTROL_SOCKET_UNSAFE');
    return `${st.dev}:${st.ino}:${st.ctimeMs}`;
  }catch(error){if(error.code==='ENOENT')return null;throw error;}
}
const real=file=>{try{return fs.realpathSync(file);}catch{return path.resolve(file);}};
function hostApps(root){
  const candidates=[];
  try{const app=readRuntime(root).app;if(typeof app==='string'&&path.isAbsolute(app))candidates.push(app);}catch{}
  candidates.push(path.join(os.homedir(),'Applications/AnyLink.app/Contents/Helpers/Peekaboo.app'),'/Applications/AnyLink.app/Contents/Helpers/Peekaboo.app');
  return [...new Set(candidates.filter(file=>fs.existsSync(file)).map(real))];
}
export const resolveControlHostApp=(root=projectRoot)=>hostApps(root)[0]??null;

export function createHostController({run=exec,directory=coordinationDirectory,platform=process.platform,now=Date.now,pause=sleep,kill=pid=>process.kill(pid,'SIGTERM'),signature=socketSignature}={}){
  const locked=(root,fn)=>withControlLock(fn,{directory,root});
  const inventory=async root=>{
    const known=new Set(hostApps(root).map(app=>real(path.join(app,'Contents/MacOS/Peekaboo'))));
    const {stdout}=await run('/bin/ps',['-axo','pid=,lstart=,comm='],{timeout:3000,env:{...process.env,LC_ALL:'C',TZ:'UTC'}});
    return stdout.split('\n').flatMap(line=>{
      const match=line.trim().match(/^(\d+)\s+(.{24})\s+(.+)$/);
      if(!match||!match[3].endsWith('/Peekaboo.app/Contents/MacOS/Peekaboo'))return [];
      const binary=real(match[3]);return [{pid:Number(match[1]),birth:match[2],binary,known:known.has(binary)}];
    });
  };
  const validateApp=async(root,app)=>{
    const lock=readVersionLock(root);
    await run('/usr/bin/codesign',['--verify','--deep','--strict',app],{timeout:10000});
    const {stderr}=await run('/usr/bin/codesign',['-dv','--verbose=4',app],{timeout:3000});
    const {stdout}=await run('/usr/bin/plutil',['-convert','json','-o','-',path.join(app,'Contents/Info.plist')],{timeout:3000});
    const info=JSON.parse(stdout),hash=stderr.match(/^CDHash=(\w+)$/m)?.[1],team=stderr.match(/^TeamIdentifier=(\w+)$/m)?.[1];
    if(info.CFBundleIdentifier!=='boo.peekaboo.mac'||info.CFBundleShortVersionString!==lock.version||info.PeekabooSourceCommit!==lock.sourceCommit||!lock.allowedTeams.includes(team)||!Object.values(lock.application.codeSignatureHashes??{}).includes(hash))throw controlError('CONTROL_HOST_IDENTITY_MISMATCH');
  };
  const launch=async(root,app,state)=>{
    if(!enabled(root))return {attempted:false,running:false,reason:'disabled'};
    await validateApp(root,app);
    if(!enabled(root))return {attempted:false,running:false,reason:'disabled'};
    await run('/usr/bin/defaults',['write','boo.peekaboo.mac','NSAppSleepDisabled','-bool','YES'],{timeout:3000});
    const before=signature();
    writeControlState({...state,lastStartAt:now(),lastStartApp:app},directory);
    await run('/usr/bin/open',['-g','-j','-a',app],{timeout:5000});
    for(let i=0;i<20;i++){const current=signature();if(current&&current!==before)break;await pause(150);}
    return {attempted:true,running:true,app};
  };
  const ensure=async(root=projectRoot)=>{
    if(platform!=='darwin'||!enabled(root))return {attempted:false,running:false};
    return locked(root,async()=>{
      if(!enabled(root))return {attempted:false,running:false};
      const processes=await inventory(root),known=processes.filter(item=>item.known);
      if(known.length)return {attempted:false,running:true,pids:known.map(item=>item.pid)};
      if(processes.length)return {attempted:false,running:false,reason:'foreign_host'};
      const app=resolveControlHostApp(root);if(!app)return {attempted:false,running:false,reason:'missing'};
      const state=readControlState(directory);
      if(now()-(state.lastStartAt??0)<10000)return {attempted:false,running:false,reason:'starting'};
      return launch(root,app,state);
    });
  };
  const restart=async(root=projectRoot,{force=false}={})=>{
    if(platform!=='darwin'||!enabled(root))return {attempted:false,running:false,reason:'disabled'};
    return locked(root,async()=>{
      if(!enabled(root))return {attempted:false,running:false,reason:'disabled'};
      const state=readControlState(directory),processes=await inventory(root),known=processes.filter(item=>item.known);
      if(processes.some(item=>!item.known))return {attempted:false,running:false,reason:'foreign_host'};
      if(!force&&known.length&&(state.unconfirmedInput||Object.keys(state.inputs??{}).length))return {attempted:false,running:false,reason:'unconfirmed_input'};
      if(!force&&now()-(state.lastStartAt??0)<10000)return {attempted:false,running:false,reason:'starting'};
      if(!force&&now()-(state.lastRecoveryAt??0)<120000)return {attempted:false,running:false,reason:'cooldown'};
      const app=resolveControlHostApp(root);if(!app)return {attempted:false,running:false,reason:'missing'};
      await validateApp(root,app);
      if(!enabled(root))return {attempted:false,running:false,reason:'disabled'};
      writeControlState({...state,lastRecoveryAt:now()},directory);
      for(const process of known){
        const current=(await inventory(root)).find(item=>item.pid===process.pid&&item.birth===process.birth&&item.binary===process.binary);
        if(current)try{kill(current.pid);}catch(error){if(error.code!=='ESRCH')throw error;}
      }
      for(let i=0;i<24;i++){
        const remaining=(await inventory(root)).filter(item=>known.some(old=>old.pid===item.pid&&old.birth===item.birth));
        if(!remaining.length)break;
        if(i===23)return {attempted:true,running:false,reason:'shutdown_pending'};
        await pause(150);
      }
      const next={...readControlState(directory)};if(force){delete next.unconfirmedInput;delete next.inputs;}
      return launch(root,app,next);
    });
  };
  const adopt=async(root,servingPid)=>locked(root,async()=>{
    const state=readControlState(directory);
    if(!enabled(root)||state.unconfirmedInput||Object.keys(state.inputs??{}).length)return;
    const processes=await inventory(root);
    if(!processes.some(item=>item.pid===servingPid))return;
    for(const process of processes.filter(item=>item.known&&item.pid!==servingPid)){
      await validateApp(root,path.resolve(process.binary,'../../..'));
      const current=(await inventory(root)).find(item=>item.pid===process.pid&&item.birth===process.birth&&item.binary===process.binary);
      if(current)try{kill(current.pid);}catch(error){if(error.code!=='ESRCH')throw error;}
    }
  });
  return {ensure,restart,inventory,adopt};
}

const host=createHostController();
export const ensureControlHost=(root=projectRoot)=>host.ensure(root);
export const restartControlHost=(root=projectRoot,options)=>host.restart(root,options);
export const adoptControlHost=(root,pid)=>host.adopt(root,pid);
export function startControlSupervisor(root=projectRoot,{interval=30000,log=()=>{}}={}){
  let busy=false,stopped=false;
  const tick=async()=>{
    if(stopped||busy||!enabled(root))return;busy=true;
    try{const result=await ensureControlHost(root);if(result.attempted)log('peekaboo_control_host_started');}catch{log('peekaboo_control_host_unavailable');}finally{busy=false;}
  };
  void tick();const timer=setInterval(tick,interval);timer.unref();
  return ()=>{stopped=true;clearInterval(timer);};
}
