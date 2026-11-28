import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHostController} from './runtime.mjs';
import {readControlState,writeControlState,withControlLock} from './coordination.mjs';
import {fixture,HOST_HASH} from './test-support.mjs';

async function hostFixture(fn){return fixture(async root=>{
  const app=path.join(root,'vendor/Peekaboo.app'),binary=path.join(app,'Contents/MacOS/Peekaboo');fs.mkdirSync(path.dirname(binary),{recursive:true});fs.writeFileSync(binary,'fixture');
  fs.writeFileSync(path.join(root,'data/mac/control/runtime.json'),JSON.stringify({app,binary}));
  const canonicalApp=fs.realpathSync(app),canonicalBinary=fs.realpathSync(binary),directory=path.join(root,'coordination');
  let processes=[],socket=null,clock=1000000;const calls=[],killed=[];
  const run=async(command,args)=>{
    calls.push([command,...args]);
    if(command==='/bin/ps')return {stdout:processes.map(item=>`${item.pid} Sat Nov 28 10:00:00 2026 ${item.binary}`).join('\n')};
    if(command==='/usr/bin/codesign')return {stdout:'',stderr:`CDHash=${HOST_HASH}\nTeamIdentifier=TESTTEAM\n`};
    if(command==='/usr/bin/plutil')return {stdout:JSON.stringify({CFBundleIdentifier:'boo.peekaboo.mac',CFBundleShortVersionString:'fixture',PeekabooSourceCommit:'pinned'})};
    if(command==='/usr/bin/open'){processes.push({pid:101,binary:canonicalBinary});socket='new-socket';}
    return {stdout:'',stderr:''};
  };
  const manager=createHostController({run,directory,platform:'darwin',now:()=>clock,pause:async()=>{},signature:()=>socket,kill:pid=>{killed.push(pid);processes=processes.filter(item=>item.pid!==pid);}});
  await fn({root,app:canonicalApp,binary:canonicalBinary,directory,manager,calls,killed,setProcesses:value=>{processes=value;},setClock:value=>{clock=value;}});
});}
test('multiple callers launch only one configured signed host',()=>hostFixture(async({root,manager,calls})=>{
  await Promise.all([manager.ensure(root),manager.ensure(root),manager.ensure(root)]);
  assert.equal(calls.filter(call=>call[0]==='/usr/bin/open').length,1);
}));
test('a foreign Peekaboo instance is neither terminated nor duplicated',()=>hostFixture(async({root,manager,calls,killed,setProcesses})=>{
  setProcesses([{pid:200,binary:'/Applications/Foreign/Peekaboo.app/Contents/MacOS/Peekaboo'}]);
  assert.equal((await manager.ensure(root)).reason,'foreign_host');
  assert.equal((await manager.restart(root)).reason,'foreign_host');assert.deepEqual(killed,[]);
  assert.equal(calls.some(call=>call[0]==='/usr/bin/open'),false);
}));
test('automatic restart preserves unknown input and explicit owner reconnect clears the guard',()=>hostFixture(async({root,manager,directory,binary,killed,setProcesses})=>{
  setProcesses([{pid:100,binary}]);
  await withControlLock(async()=>writeControlState({unconfirmedInput:{operation:'type'}},directory),{directory});
  assert.equal((await manager.restart(root)).reason,'unconfirmed_input');assert.deepEqual(killed,[]);
  assert.equal((await manager.restart(root,{force:true})).attempted,true);
  assert.deepEqual(killed,[100]);assert.equal(readControlState(directory).unconfirmedInput,undefined);
}));
test('recovery is bounded by cooldown, and disabling control prevents launching',()=>hostFixture(async({root,manager,directory,binary,setProcesses,calls})=>{
  setProcesses([{pid:100,binary}]);
  await withControlLock(async()=>writeControlState({lastRecoveryAt:999999},directory),{directory});
  assert.equal((await manager.restart(root)).reason,'cooldown');
  fs.writeFileSync(path.join(root,'data/mac/control/control.json'),'{"enabled":false}');
  assert.equal((await manager.restart(root)).reason,'disabled');assert.equal((await manager.ensure(root)).attempted,false);
  assert.equal(calls.some(call=>call[0]==='/usr/bin/open'),false);
}));
test('only an idle duplicate from this installation is retired after a serving host is authenticated',()=>hostFixture(async({root,manager,binary,killed,setProcesses})=>{
  setProcesses([{pid:100,binary},{pid:200,binary},{pid:300,binary:'/Applications/Foreign/Peekaboo.app/Contents/MacOS/Peekaboo'}]);
  await manager.adopt(root,100);assert.deepEqual(killed,[200]);
}));
