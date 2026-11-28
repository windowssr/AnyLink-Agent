import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {generateKeyPairSync,sign,randomUUID,createHash} from 'node:crypto';

export const HOST_HASH='a'.repeat(40),CLIENT_HASH='b'.repeat(40),CLIENT_PID=12345;
export const canonical=value=>JSON.stringify(Array.isArray(value)?value.map(item=>JSON.parse(canonical(item))):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,JSON.parse(canonical(value[key]))])):value);
const hash=value=>createHash('sha256').update(value).digest('hex');
export const versionLock=()=>({version:'fixture',sourceCommit:'pinned',application:{codeSignatureHashes:{arm64:HOST_HASH}},allowedTeams:['TESTTEAM'],cli:{[process.arch]:{codeSignatureHash:CLIENT_HASH}}});
export function listener({pid=4321,start='1234567890000000',codeSignatureHash=HOST_HASH}={}){
  const keys=generateKeyPairSync('ed25519');
  return {...keys,id:randomUUID().toUpperCase(),host:{processIdentifier:pid,processStartIdentity:start,codeSignatureHash}};
}
export function permissionBundle({source=listener(),clientPid=CLIENT_PID,clientHash=CLIENT_HASH,permissions={accessibility:true,screenRecording:true,postEvent:true,appleScript:false}}={}){
  const key=source.publicKey.export({type:'spki',format:'der'}).subarray(-32);
  const signed=value=>({...value,signature:sign(null,Buffer.from(canonical(value)),source.privateKey).toString('base64')});
  const operationAttestation=signed({schemaVersion:1,createdAtUnixMilliseconds:Date.now(),listenerInstanceID:source.id,host:source.host,publicKey:key.toString('base64'),receiptArchiveDirectory:'/private/test-receipts'});
  const client={processIdentifier:clientPid,processStartIdentity:'1234567891000000',codeSignatureHash:clientHash};
  const operationSessionAttestation=signed({schemaVersion:1,listenerInstanceID:source.id,listenerPublicKeySHA256:hash(key),sessionID:randomUUID().toUpperCase(),clientInstanceID:randomUUID().toUpperCase(),client,createdAtUnixMilliseconds:Date.now(),maximumRequestCount:16384,remainingClaimCount:16384});
  const request=canonical({permissionsStatus:{}}),response=canonical({permissionsStatus:{_0:permissions}});
  const payload={schemaVersion:1,requestID:randomUUID().toUpperCase(),sessionID:operationSessionAttestation.sessionID,sessionSequence:'0',sessionAttestationSHA256:hash(canonical(operationSessionAttestation)),clientInstanceID:operationSessionAttestation.clientInstanceID,client,host:source.host,listenerInstanceID:source.id,listenerPublicKeySHA256:hash(key),operation:'permissionsStatus',target:{kind:'global'},requestSHA256:hash(request),responseSHA256:hash(response),startedAtUnixMilliseconds:Date.now(),completedAtUnixMilliseconds:Date.now(),remainingClaimCount:16383};
  const unsigned=value=>Object.fromEntries(Object.entries(value).filter(([key])=>key!=='signature'));
  return {operationAttestation,operationSessionAttestation,receipt:{payload,signature:sign(null,Buffer.from(canonical(payload)),source.privateKey).toString('base64')},canonicalListenerAttestationPayload:Buffer.from(canonical(unsigned(operationAttestation))).toString('base64'),canonicalSessionAttestationPayload:Buffer.from(canonical(unsigned(operationSessionAttestation))).toString('base64'),canonicalReceiptPayload:Buffer.from(canonical(payload)).toString('base64'),canonicalRequest:Buffer.from(request).toString('base64'),canonicalResponse:Buffer.from(response).toString('base64')};
}
export function writeBundle(directory,bundle){
  const file=path.join(directory,bundle.receipt.payload.requestID.toLowerCase()+'.json');
  fs.writeFileSync(file,JSON.stringify(bundle),{mode:0o600});return file;
}
export async function fixture(fn){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'anylink-control-'));
  try{
    fs.mkdirSync(path.join(root,'data/mac/control'),{recursive:true});fs.mkdirSync(path.join(root,'examples/mac-openclaw/control'),{recursive:true});
    fs.copyFileSync(new URL('./lock.c',import.meta.url),path.join(root,'examples/mac-openclaw/control/lock.c'));
    fs.writeFileSync(path.join(root,'data/mac/control/control.json'),'{"enabled":true}',{mode:0o600});
    fs.writeFileSync(path.join(root,'examples/mac-openclaw/control/versions.json'),JSON.stringify(versionLock()));
    await fn(root);
  }finally{fs.rmSync(root,{recursive:true,force:true});}
}
