import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {peek} from './client.mjs';
import {readControlState} from './coordination.mjs';
import {withControlLock,controlLockCommand} from './coordination.mjs';
import {controlAuthorization} from './runtime.mjs';
import {startControlCommand} from './command.mjs';
import {fixture,versionLock} from './test-support.mjs';

async function transportFixture(body,fn){return fixture(async root=>{
  const binary=path.join(root,'fake-client'),log=path.join(root,'calls.jsonl'),coordination=path.join(root,'coordination');
  const source=`#!/usr/bin/env node\nconst fs=require('node:fs');const log=${JSON.stringify(log)};const operation=process.argv[2];fs.appendFileSync(log,JSON.stringify({phase:'start',operation})+'\\n');\n${body}\n`;
  fs.writeFileSync(binary,source,{mode:0o755});
  const lock=versionLock();lock.cli[process.arch].binarySha256=createHash('sha256').update(source).digest('hex');
  fs.writeFileSync(path.join(root,'examples/mac-openclaw/control/versions.json'),JSON.stringify(lock));
  fs.writeFileSync(path.join(root,'data/mac/control/runtime.json'),JSON.stringify({version:lock.version,binary}));
  await fn({root,binary,log,coordination,calls:()=>fs.existsSync(log)?fs.readFileSync(log,'utf8').trim().split('\n').map(line=>JSON.parse(line)):[]});
});}
test('an unconfirmed input runs once and leaves an automatic restart guard without storing its text',()=>transportFixture("process.stdout.write('not valid JSON');",async({root,coordination,calls})=>{
  const result=await peek(['type','--text','private test input'],{root,coordination});
  assert.equal(result.success,false);assert.equal(calls().length,1);
  const state=readControlState(coordination);assert.equal(Object.values(state.inputs)[0].operation,'type');assert.equal(Object.values(state.inputs)[0].state,'unconfirmed');assert.ok(!JSON.stringify(state).includes('private test input'));
}));
test('status and input subprocesses from separate calls cannot overlap',()=>transportFixture("setTimeout(()=>{fs.appendFileSync(log,JSON.stringify({phase:'end',operation})+'\\n');process.stdout.write(JSON.stringify({success:true,data:{source:'bridge'}}));},100);",async({root,coordination,calls})=>{
  const first=peek(['type','--text','test'],{root,coordination});const second=peek(['permissions','status'],{root,coordination});
  assert.equal((await first).success,true);assert.equal((await second).success,true);
  const events=calls();assert.deepEqual(events.map(item=>item.phase),['start','end','start','end']);assert.notEqual(events[0].operation,events[2].operation);
  assert.equal(readControlState(coordination).inputs,undefined);
}));
test('changing a verified client executable invalidates its cached fingerprint before another dispatch',()=>transportFixture("process.stdout.write(JSON.stringify({success:true}));",async({root,binary,coordination,calls})=>{
  assert.equal((await peek(['permissions','status'],{root,coordination})).success,true);
  fs.appendFileSync(binary,'\n// changed after verification\n');
  const result=await peek(['type','--text','test'],{root,coordination});
  assert.equal(result.error.code,'CONTROL_CLIENT_IDENTITY_MISMATCH');assert.equal(result.error.mutation_dispatched,false);assert.equal(calls().length,1);
}));
test('disabled control and cancelled calls do not start a client process',()=>transportFixture("process.stdout.write(JSON.stringify({success:true}));",async({root,coordination,calls})=>{
  const controller=new AbortController();controller.abort();
  assert.equal((await peek(['type','--text','test'],{root,coordination,signal:controller.signal})).error.mutation_dispatched,false);
  fs.writeFileSync(path.join(root,'data/mac/control/control.json'),'{"enabled":false}');
  assert.equal((await peek(['type','--text','test'],{root,coordination})).error.code,'COMPUTER_CONTROL_STOPPED');assert.deepEqual(calls(),[]);
}));
test('a queued input is cancelled if the owner stops control before it acquires the kernel lock',()=>transportFixture("process.stdout.write(JSON.stringify({success:true}));",async({root,binary,coordination,calls})=>{
  let release,started;const entered=new Promise(resolve=>{started=resolve;});const gate=new Promise(resolve=>{release=resolve;});
  const held=withControlLock(async()=>{started();await gate;},{directory:coordination});await entered;
  const guard=controlAuthorization(root);
  const command=controlLockCommand([binary,'type'],{directory:coordination,notify:3,guard});
  const task=startControlCommand(command,{env:process.env,timeout:2000});
  fs.writeFileSync(path.join(root,'data/mac/control/control.json'),'{"enabled":false}');release();await held;
  const result=await task.pending;assert.equal(result.error.code,'COMPUTER_CONTROL_STOPPED');assert.equal(result.error.mutation_dispatched,false);assert.deepEqual(calls(),[]);
}));
test('a stop/enable cycle invalidates already queued input even when enabled becomes true again',()=>transportFixture("process.stdout.write(JSON.stringify({success:true}));",async({root,binary,coordination,calls})=>{
  let release,started;const entered=new Promise(resolve=>{started=resolve;});const gate=new Promise(resolve=>{release=resolve;});
  const held=withControlLock(async()=>{started();await gate;},{directory:coordination});await entered;
  const guard=controlAuthorization(root),command=controlLockCommand([binary,'type'],{directory:coordination,notify:3,guard});
  const task=startControlCommand(command,{env:process.env,timeout:2000});
  const file=path.join(root,'data/mac/control/control.json'),replacement=file+'.new';
  fs.writeFileSync(file,'{"enabled":false}');
  fs.writeFileSync(replacement,'{"enabled":true}',{mode:0o600});fs.renameSync(replacement,file);
  release();await held;const result=await task.pending;
  assert.equal(result.error.code,'COMPUTER_CONTROL_STOPPED');assert.equal(result.error.mutation_dispatched,false);assert.deepEqual(calls(),[]);
}));
