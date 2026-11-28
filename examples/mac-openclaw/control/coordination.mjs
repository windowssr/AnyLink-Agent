import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {controlLockExecutable} from './native.mjs';

export const coordinationDirectory=path.join(os.homedir(),'Library/Application Support/Peekaboo/anylink-control');
export const controlError=(code,message)=>Object.assign(new Error(message??code),{code});
const uid=()=>process.getuid?.();
const secretNames=['DEEPSEEK_API_KEY','OPENAI_API_KEY','ANTHROPIC_API_KEY','ANYLINK_DEVICE_TOKEN','NODE_CHANNEL_FD','NODE_CHANNEL_SERIALIZATION_MODE','NODE_OPTIONS'];
export function controlLockCommand(argv,{timeout=25000,directory=coordinationDirectory,notify=-1,guard,root}={}){
  fs.mkdirSync(directory,{recursive:true,mode:0o700});
  const st=fs.lstatSync(directory);
  if(!st.isDirectory()||st.isSymbolicLink()||(uid()!==undefined&&st.uid!==uid())||(st.mode&0o077))throw controlError('CONTROL_COORDINATION_INVALID');
  const authorized=guard?[guard.file,String(guard.dev),String(guard.ino),guard.digest]:['-','0','0','-'];
  return {binary:controlLockExecutable(root),args:[String(Math.min(120000,Math.max(0,Math.ceil(timeout)))),path.join(directory,'rpc.lock'),String(notify),...authorized,...argv]};
}
export async function withControlLock(fn,{signal,timeout=25000,directory=coordinationDirectory,root}={}){
  if(signal?.aborted)throw controlError('ACTION_INTERRUPTED');
  const holder="process.stdin.resume();process.stdout.write('LOCKED\\n');process.stdin.once('end',()=>process.exit(0));";
  const command=controlLockCommand([process.execPath,'-e',holder],{timeout,directory,root});
  const env={...process.env};for(const name of secretNames)delete env[name];
  const child=spawn(command.binary,command.args,{env,stdio:['pipe','pipe','pipe']});
  child.stdin.on('error',()=>{});
  let stderr='',ready=false;
  child.stderr.setEncoding('utf8');child.stderr.on('data',value=>{stderr=(stderr+value).slice(-4096);});
  const completed=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',code=>resolve(code));});
  const abort=()=>{child.kill('SIGTERM');};signal?.addEventListener('abort',abort,{once:true});
  try{
    await new Promise((resolve,reject)=>{
      child.once('error',reject);
      child.stdout.once('data',value=>{if(String(value).trim()==='LOCKED'){ready=true;resolve();}else reject(controlError('CONTROL_COORDINATION_INVALID'));});
      child.once('close',code=>{if(!ready)reject(controlError(signal?.aborted?'ACTION_INTERRUPTED':code===75?'CONTROL_BUSY':stderr.includes('CONTROL_COORDINATION_INVALID')?'CONTROL_COORDINATION_INVALID':'CONTROL_COORDINATION_UNAVAILABLE',stderr.trim()||undefined));});
    });
    if(signal?.aborted)throw controlError('ACTION_INTERRUPTED');
    return await fn();
  }finally{
    signal?.removeEventListener('abort',abort);child.stdin.end();
    if(!ready)child.kill('SIGTERM');
    await completed.catch(()=>{});
  }
}
export function readControlState(directory=coordinationDirectory){
  const file=path.join(directory,'state.json');
  try{
    const st=fs.lstatSync(file);
    if(!st.isFile()||st.isSymbolicLink()||(uid()!==undefined&&st.uid!==uid())||(st.mode&0o077)||st.size>65536)throw controlError('CONTROL_COORDINATION_INVALID');
    const value=JSON.parse(fs.readFileSync(file,'utf8'));
    if(!value||typeof value!=='object'||Array.isArray(value))throw controlError('CONTROL_COORDINATION_INVALID');
    return value;
  }catch(error){if(error.code==='ENOENT')return {};throw error;}
}
// Call only while holding rpc.lock. Contains lifecycle flags, never input text.
export function writeControlState(value,directory=coordinationDirectory){
  const file=path.join(directory,'state.json'),temp=file+'.'+randomUUID();
  fs.writeFileSync(temp,JSON.stringify(value)+'\n',{mode:0o600,flag:'wx'});
  try{fs.renameSync(temp,file);}finally{try{fs.unlinkSync(temp);}catch{}}
}
