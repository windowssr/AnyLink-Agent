import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createControlManager,ensureControlHost,resolveControlHostApp} from './client.mjs';
import {fixture,listener,permissionBundle,writeBundle,CLIENT_PID} from './test-support.mjs';

const defaults=()=>({signature:()=> 'socket-generation-1',ensure:async()=>({}),recover:async()=>({}),adopt:async()=>{},wait:async()=>{}});
function transport(source,options={}){
  return async(args,request)=>{
    assert.deepEqual(args,['permissions','status']);request.onSpawn(CLIENT_PID);
    writeBundle(request.receiptDirectory,permissionBundle({source,...options}));
    return {success:true,data:{source:'bridge'}};
  };
}
test('production readiness uses fresh signed permission RPCs with no diagnostic handshake or identity TTL',()=>fixture(async root=>{
  let calls=0;const source=listener();const base=transport(source);
  const manager=createControlManager({...defaults(),query:async(...args)=>{calls++;return base(...args);}});
  assert.equal((await manager.status(root)).ready,true);
  const generation=manager.generation(root);
  assert.equal((await manager.status(root)).ready,true);
  assert.equal(manager.generation(root),generation);assert.equal(calls,2);
  assert.deepEqual(fs.readdirSync(path.join(root,'data/mac/control/probes')),[]);
}));
test('concurrent status requests coalesce and still re-read permission revocation on the next request',()=>fixture(async root=>{
  let calls=0,revoked=false;const source=listener();
  const manager=createControlManager({...defaults(),query:async(args,request)=>{
    calls++;await new Promise(resolve=>setTimeout(resolve,10));
    return transport(source,{permissions:{accessibility:!revoked,screenRecording:true,postEvent:true,appleScript:false}})(args,request);
  }});
  const first=manager.status(root),second=manager.status(root);assert.equal(first,second);
  assert.equal((await first).ready,true);assert.equal(calls,1);
  revoked=true;const result=await manager.status(root);
  assert.equal(result.ready,false);assert.equal(result.state,'permission_required');assert.equal(calls,2);
}));
test('only transient read failures retry and recover, without dispatching any input',()=>fixture(async root=>{
  let probes=0,ensured=0,recovered=0;const source=listener();
  const manager=createControlManager({...defaults(),ensure:async()=>{ensured++;return {};},recover:async()=>{recovered++;return {attempted:true};},query:async(args,request)=>{
    assert.deepEqual(args,['permissions','status']);
    if(++probes<3)return {success:false,error:{code:'BRIDGE_UNAVAILABLE',message:'Connection refused'}};
    return transport(source)(args,request);
  }});
  assert.equal((await manager.status(root)).ready,true);
  assert.equal(probes,3);assert.equal(ensured,1);assert.equal(recovered,1);
}));
test('authentication failures, wrong hosts and missing receipts never trigger automatic restart',()=>fixture(async root=>{
  for(const failure of ['auth','wrapped-auth','wrong-host','no-receipt','local']){
    let probes=0,restarts=0;const source=listener({codeSignatureHash:failure==='wrong-host'?'c'.repeat(40):undefined});
    const manager=createControlManager({...defaults(),ensure:async()=>{restarts++;},recover:async()=>{restarts++;},query:async(args,request)=>{
      probes++;
      if(failure==='auth')return {success:false,error:{code:'AUTHENTICATION_FAILED'}};
      if(failure==='wrapped-auth')return {success:false,error:{code:'BRIDGE_UNAVAILABLE',message:'Bridge client is not authorized'}};
      if(failure==='no-receipt')return {success:true,data:{source:'bridge'}};
      const result=await transport(source)(args,request);
      if(failure==='local')result.data.source='local';return result;
    }});
    const result=await manager.status(root);assert.equal(result.ready,false,failure);assert.equal(probes,1,failure);assert.equal(restarts,0,failure);
  }
}));
test('socket replacement and host restart invalidate old observation generations',()=>fixture(async root=>{
  let source=listener(),socket='first';
  const manager=createControlManager({...defaults(),signature:()=>socket,query:(...args)=>transport(source)(...args)});
  assert.equal((await manager.status(root)).ready,true);const before=manager.generation(root);
  source=listener({pid:9876,start:'1234567892000000'});socket='second';
  assert.equal((await manager.status(root)).ready,true);assert.notEqual(manager.generation(root),before);
}));
test('stopping control during a status RPC refuses readiness and does not retain a trusted generation',()=>fixture(async root=>{
  const source=listener();
  const manager=createControlManager({...defaults(),query:async(...args)=>{
    fs.writeFileSync(path.join(root,'data/mac/control/control.json'),'{"enabled":false}');return transport(source)(...args);
  }});
  assert.equal((await manager.status(root)).enabled,false);assert.equal(manager.generation(root),null);
}));
test('unconfirmed input blocks automatic host restart and reports a manual reconnect state',()=>fixture(async root=>{
  let probes=0;
  const manager=createControlManager({...defaults(),recover:async()=>({reason:'unconfirmed_input'}),query:async()=>{probes++;return {success:false,error:{code:'CONTROL_TIMEOUT'}};}});
  const result=await manager.status(root);assert.equal(result.state,'input_unconfirmed');assert.equal(probes,2);
}));
test('ensureControlHost is a safe no-op when computer control is disabled',()=>fixture(async root=>{
  fs.writeFileSync(path.join(root,'data/mac/control/control.json'),'{"enabled":false}');
  assert.deepEqual(await ensureControlHost(root),{attempted:false,running:false});
}));
test('resolveControlHostApp prefers the configured standalone host over a bundled helper',()=>fixture(async root=>{
  const standalone=path.join(root,'data/mac/control/vendor/Peekaboo.app');fs.mkdirSync(standalone,{recursive:true});
  fs.writeFileSync(path.join(root,'data/mac/control/runtime.json'),JSON.stringify({app:standalone}));
  assert.equal(resolveControlHostApp(root),fs.realpathSync(standalone));
}));
