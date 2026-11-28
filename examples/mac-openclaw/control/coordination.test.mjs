import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {withControlLock,controlLockCommand} from './coordination.mjs';
import {fixture} from './test-support.mjs';

test('independent controllers cannot interleave commands, and a waiting controller reports busy',()=>fixture(async root=>{
  const directory=path.join(root,'coordination');let release,started;
  const entered=new Promise(resolve=>{started=resolve;});const gate=new Promise(resolve=>{release=resolve;});
  const first=withControlLock(async()=>{started();await gate;},{directory});await entered;
  await assert.rejects(withControlLock(async()=>{throw new Error('Must not run concurrently');},{directory,timeout:120}),{code:'CONTROL_BUSY'});
  release();await first;
  assert.equal(await withControlLock(async()=> 'next',{directory}),'next');
}));
test('the kernel releases a crashed lock owner without replacing the lock inode',()=>fixture(async root=>{
  const directory=path.join(root,'coordination');fs.mkdirSync(directory,{mode:0o700});
  const command=controlLockCommand([process.execPath,'-e',"process.stdout.write(String(process.pid)+'\\n');process.stdin.resume()"],{directory});
  const child=spawn(command.binary,command.args,{stdio:['pipe','pipe','pipe']});
  const actualPid=await new Promise((resolve,reject)=>{child.stdout.once('data',data=>resolve(Number(String(data).trim())));child.once('error',reject);});
  assert.equal(actualPid,child.pid);
  const before=fs.statSync(path.join(directory,'rpc.lock')).ino;
  const exited=new Promise(resolve=>child.once('close',resolve));child.kill('SIGKILL');await exited;
  assert.equal(await withControlLock(async()=> 'recovered',{directory}),'recovered');
  assert.equal(fs.statSync(path.join(directory,'rpc.lock')).ino,before);
}));
test('a client keeps the kernel lock after its Node controller exits',()=>fixture(async root=>{
  const directory=path.join(root,'coordination'),events=path.join(root,'events'),release=path.join(root,'release');
  const program=`const fs=require('node:fs');fs.appendFileSync(${JSON.stringify(events)},'started\\n');const end=Date.now()+8000;const timer=setInterval(()=>{if(fs.existsSync(${JSON.stringify(release)})||Date.now()>end){clearInterval(timer);fs.appendFileSync(${JSON.stringify(events)},'finished\\n');}},20);`;
  const command=controlLockCommand([process.execPath,'-e',program],{directory});
  const controller=spawn(process.execPath,['-e',`const {spawn}=require('node:child_process');spawn(${JSON.stringify(command.binary)},${JSON.stringify(command.args)},{detached:true,stdio:'ignore'}).unref();`],{stdio:'ignore'});
  await new Promise((resolve,reject)=>{controller.once('error',reject);controller.once('close',code=>code===0?resolve():reject(new Error('Controller failed')));});
  try{
    for(let i=0;i<150&&!fs.existsSync(events);i++)await new Promise(resolve=>setTimeout(resolve,20));
    assert.equal(fs.readFileSync(events,'utf8'),'started\n');
    await assert.rejects(withControlLock(async()=>{throw new Error('Client still owns the lock');},{directory,timeout:120}),{code:'CONTROL_BUSY'});
  }finally{fs.writeFileSync(release,'release');}
  await withControlLock(async()=>{fs.appendFileSync(events,'entered\n');},{directory});
  assert.equal(fs.readFileSync(events,'utf8'),'started\nfinished\nentered\n');
}));
test('unsafe lock targets and cancelled requests never dispatch work',()=>fixture(async root=>{
  const directory=path.join(root,'coordination');fs.mkdirSync(directory,{mode:0o700});
  const file=path.join(root,'keep.txt');fs.writeFileSync(file,'keep');fs.symlinkSync(file,path.join(directory,'rpc.lock'));
  await assert.rejects(withControlLock(async()=>{throw new Error('Must not dispatch');},{directory}),{code:'CONTROL_COORDINATION_INVALID'});
  assert.equal(fs.readFileSync(file,'utf8'),'keep');
  fs.unlinkSync(path.join(directory,'rpc.lock'));
  const controller=new AbortController();controller.abort();
  await assert.rejects(withControlLock(async()=>{throw new Error('Must not dispatch');},{directory,signal:controller.signal}),{code:'ACTION_INTERRUPTED'});
}));
