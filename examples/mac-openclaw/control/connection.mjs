import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {projectRoot,bridgeSocket,enabled,controlAuthorization,verifiedRuntime,readVersionLock,socketSignature,ensureControlHost,restartControlHost,adoptControlHost} from './runtime.mjs';
import {withControlLock,controlLockCommand,readControlState,writeControlState,controlError} from './coordination.mjs';
import {readPermissionReceipt} from './receipts.mjs';
import {startControlCommand} from './command.mjs';

const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const readOnly=args=>args[0]==='see'||(args[0]==='permissions'&&args[1]==='status')||(args[0]==='bridge'&&['status','receipt'].includes(args[1]))||(['app','window'].includes(args[0])&&args[1]==='list');
export async function peek(args,{signal,timeout=20000,root=projectRoot,receiptDirectory,onSpawn,coordination}={}){
  let spawned=false;
  try{
    if(!enabled(root))return {success:false,error:{code:'COMPUTER_CONTROL_STOPPED',mutation_dispatched:false}};
    const runtime=verifiedRuntime(root),input=!readOnly(args),token=randomUUID();
    const env={...process.env,PEEKABOO_BRIDGE_SOCKET:bridgeSocket};
    for(const name of ['DEEPSEEK_API_KEY','OPENAI_API_KEY','ANTHROPIC_API_KEY','ANYLINK_DEVICE_TOKEN','PEEKABOO_NO_REMOTE','PEEKABOO_OPERATION_RECEIPT_DIRECTORY','NODE_CHANNEL_FD','NODE_CHANNEL_SERIALIZATION_MODE','NODE_OPTIONS'])delete env[name];
    if(receiptDirectory){if(input)throw controlError('CONTROL_RECEIPT_OPERATION_FORBIDDEN');env.PEEKABOO_OPERATION_RECEIPT_DIRECTORY=receiptDirectory;}
    const guard=input?controlAuthorization(root):undefined;
    const command=controlLockCommand([runtime.binary,...args,'--bridge-socket',bridgeSocket,'--log-level','error','--json'],{timeout,directory:coordination,notify:3,guard,root});
    const launch=()=>{const task=startControlCommand(command,{env,signal,timeout});spawned=Number.isInteger(task.pid);return task;};
    let task;
    if(input){
      task=await withControlLock(async()=>{
        if(!enabled(root))throw controlError('COMPUTER_CONTROL_STOPPED');
        const state=readControlState(coordination);
        state.inputs={...state.inputs,[token]:{pid:process.pid,operation:args[0],at:Date.now(),state:'pending'}};
        writeControlState(state,coordination);
        const started=launch();state.inputs[token].clientPid=started.pid;writeControlState(state,coordination);
        // Return a plain object, not its pending Promise: release this short
        // metadata lock before the client acquires its own kernel lock.
        return started;
      },{signal,timeout,directory:coordination,root});
    }else task=launch();
    onSpawn?.(task.pid);
    const result=await task.pending;
    if(input){
      try{
        await withControlLock(async()=>{
          const state=readControlState(coordination);
          if(state.inputs?.[token]){
            if(result.success===true||result.error?.mutation_dispatched===false||result.outcome?.mutation_dispatched===false)delete state.inputs[token];
            else state.inputs[token].state='unconfirmed';
            if(!Object.keys(state.inputs).length)delete state.inputs;
            writeControlState(state,coordination);
          }
        },{directory:coordination,root});
      }catch{result.control_coordination_warning='INPUT_GUARD_RETAINED';}
    }
    return result;
  }catch(error){
    return {success:false,error:{code:error.code??'CONTROL_TRANSPORT_UNCONFIRMED',message:error.message,...(!spawned?{mutation_dispatched:false}:{})}};
  }
}

const transient=error=>['BRIDGE_UNAVAILABLE','CONTROL_TIMEOUT','CONTROL_SOCKET_CHANGED','CONTROL_TRANSPORT_UNCONFIRMED','TIMEOUT'].includes(error.code)&&!/unauthor|not authorized|not signed|signature.*invalid|trust.*fail|mismatch|unsupported/i.test(error.message??'');
const resultError=response=>controlError(response.error?.code??'CONTROL_TRANSPORT_UNCONFIRMED',response.error?.message);
const permissionList=value=>[
  {name:'Screen Recording',granted:value.screenRecording},
  {name:'Accessibility',granted:value.accessibility},
  {name:'Event Synthesizing',granted:value.postEvent},
];

export function createControlManager({query=peek,versions=readVersionLock,signature=socketSignature,ensure=ensureControlHost,recover=restartControlHost,adopt=adoptControlHost,enabledFor=enabled,wait=pause}={}){
  const anchors=new Map(),flights=new Map();
  const stopped=root=>{anchors.delete(root);return {enabled:false,ready:false,state:'disabled',summary:'电脑控制未启用。请在 AnyLink.app 中启用电脑控制。'};};
  const probe=async root=>{
    const lock=versions(root),before=signature();
    const base=path.join(root,'data/mac/control/probes');fs.mkdirSync(base,{recursive:true,mode:0o700});
    const dir=fs.mkdtempSync(path.join(base,'probe-'));fs.chmodSync(dir,0o700);
    try{
      let clientPid;
      const response=await query(['permissions','status'],{root,timeout:10000,receiptDirectory:dir,onSpawn:pid=>{clientPid=pid;}});
      if(!response.success)throw resultError(response);
      if(response.data?.source!=='bridge')throw controlError('CONTROL_REMOTE_HOST_REQUIRED');
      const receipt=readPermissionReceipt(dir,{lock,clientPid});
      const after=signature();
      if(!before||before!==after)throw controlError('CONTROL_SOCKET_CHANGED');
      // The SHA-pinned official CLI authenticates the live peer and validates
      // these receipts before exporting them (pinned Peekaboo Transport source).
      // Recheck signatures, exact build hashes, operation and child PID here.
      // No diagnostic handshake or identity TTL gates production readiness.
      if(!enabledFor(root))return stopped(root);
      const previous=anchors.get(root)?.anchor;
      if(previous?.listener!==receipt.anchor.listener||previous?.host.processStartIdentity!==receipt.anchor.host.processStartIdentity)await adopt(root,receipt.anchor.host.processIdentifier).catch(()=>{});
      anchors.set(root,{socket:after,anchor:receipt.anchor});
      const permissions=permissionList(receipt.permissions),missing=permissions.filter(item=>!item.granted).map(item=>item.name);
      return {enabled:true,ready:missing.length===0,state:missing.length?'permission_required':'ready',permissions,summary:missing.length?`等待 macOS 授权：${missing.join('、')}。请在本机为 Peekaboo 授权。`:'电脑控制已就绪。可以在聊天中操作指定软件；随时可停止控制。'};
    }finally{fs.rmSync(dir,{recursive:true,force:true});}
  };
  const check=async root=>{
    let last,recovery;
    for(let attempt=0;attempt<3;attempt++){
      if(!enabledFor(root))return stopped(root);
      try{return await probe(root);}catch(error){
        last=error;anchors.delete(root);
        if(!transient(error))break;
        if(attempt===0)await ensure(root);
        if(attempt===1){
          recovery=await recover(root);
          if(recovery.reason==='unconfirmed_input'||recovery.reason==='foreign_host')break;
        }
        if(attempt<2)await wait(350);
      }
    }
    if(!enabledFor(root))return stopped(root);
    let state='unavailable',summary='电脑控制组件暂未响应，系统会在后续请求中重新连接。';
    if(last?.code==='CONTROL_BUSY'){state='busy';summary='其他电脑操作仍在进行，请稍后再试。';}
    else if(recovery?.reason==='unconfirmed_input'){state='input_unconfirmed';summary='上次输入的结果尚未确认，已暂停自动重启。请先检查目标软件，再点击“重新连接”。';}
    else if(recovery?.reason==='foreign_host'||/AUTH|TRUST|SIGNATURE|VALIDATION|IDENTITY|VERSION|REMOTE_HOST|SOCKET_UNSAFE|RECEIPT|VERIFICATION/.test(last?.code??'')){state='verification_failed';summary='控制主机身份或签名回执校验未通过，已停止派发操作。请检查当前安装的控制组件。';}
    else if(last?.code==='ENOENT'||last?.code==='CONTROL_COMPONENT_MISSING'||last?.code==='CONTROL_COMPONENT_REINSTALL_REQUIRED'){state='missing';summary='控制组件尚未安装或需要更新，请检查本机安装。';}
    else if(recovery?.reason==='starting'){state='starting';summary='控制组件正在启动，请稍后再试。';}
    return {enabled:true,ready:false,state,summary,diagnostic:{code:last?.code??'CONTROL_UNAVAILABLE',message:last?.message??'',socket:bridgeSocket,recovery:recovery?.reason}};
  };
  const status=(root=projectRoot)=>{
    if(!enabledFor(root))return Promise.resolve(stopped(root));
    if(!flights.has(root))flights.set(root,check(root).catch(error=>({enabled:true,ready:false,state:'unavailable',summary:'控制组件尚未安装或未响应，请检查本机安装。',diagnostic:{code:error.code??'CONTROL_UNAVAILABLE',message:error.message,socket:bridgeSocket}})).finally(()=>flights.delete(root)));
    return flights.get(root);
  };
  const generation=(root=projectRoot)=>{const anchor=anchors.get(root)?.anchor;return anchor?`${anchor.host.processIdentifier}:${anchor.host.processStartIdentity}:${anchor.listener}`:null;};
  return {status,generation};
}

const manager=createControlManager();
export const controlStatus=root=>manager.status(root);
export const controlGeneration=root=>manager.generation(root);
