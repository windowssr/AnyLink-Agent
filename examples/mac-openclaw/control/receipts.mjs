import fs from 'node:fs';
import path from 'node:path';
import {createHash,createPublicKey,verify} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {controlError} from './coordination.mjs';

export const sha256=value=>createHash('sha256').update(value).digest('hex');
const require=(ok,code='CONTROL_RECEIPT_INVALID')=>{if(!ok)throw controlError(code);};
const canonical=value=>JSON.stringify(Array.isArray(value)?value.map(item=>JSON.parse(canonical(item))):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,JSON.parse(canonical(value[key]))])):value);
const unsigned=value=>Object.fromEntries(Object.entries(value).filter(([key])=>key!=='signature'));
function bytes(value){
  require(typeof value==='string'&&value.length<=128*1024);
  const result=Buffer.from(value,'base64');require(result.toString('base64')===value);return result;
}
function payload(bundle,name,expected){
  const data=bytes(bundle[name]);require(isDeepStrictEqual(JSON.parse(data.toString('utf8')),expected));return data;
}
export function readPermissionReceipt(directory,{lock,clientPid}={}){
  try{
    const files=fs.readdirSync(directory);
    require(files.length===1&&/^[a-f0-9-]{36}\.json$/i.test(files[0]),'CONTROL_RECEIPT_MISSING');
    const file=path.join(directory,files[0]);
    const fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
    let data;
    try{
      const st=fs.fstatSync(fd);
      require(st.isFile()&&st.uid===process.getuid()&&(st.mode&0o077)===0&&st.size<=128*1024);
      data=fs.readFileSync(fd);
    }finally{fs.closeSync(fd);}
    const bundle=JSON.parse(data.toString('utf8'));
    const listener=bundle.operationAttestation,session=bundle.operationSessionAttestation,receipt=bundle.receipt,body=receipt?.payload;
    require(listener&&session&&body);
    const rawKey=bytes(listener.publicKey);require(rawKey.length===32);
    const key=createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),rawKey]),format:'der',type:'spki'});
    const listenerPayload=payload(bundle,'canonicalListenerAttestationPayload',unsigned(listener));
    const sessionPayload=payload(bundle,'canonicalSessionAttestationPayload',unsigned(session));
    const receiptPayload=payload(bundle,'canonicalReceiptPayload',body);
    require(verify(null,listenerPayload,key,bytes(listener.signature))&&verify(null,sessionPayload,key,bytes(session.signature))&&verify(null,receiptPayload,key,bytes(receipt.signature)));
    const request=bytes(bundle.canonicalRequest),response=bytes(bundle.canonicalResponse),keyHash=sha256(rawKey);
    require(isDeepStrictEqual(JSON.parse(request.toString('utf8')),{permissionsStatus:{}}));
    require(body.operation==='permissionsStatus'&&body.target?.kind==='global'&&body.requestSHA256===sha256(request)&&body.responseSHA256===sha256(response));
    require(body.schemaVersion===1&&listener.schemaVersion===1&&session.schemaVersion===1);
    require(typeof body.requestID==='string'&&files[0].toLowerCase()===body.requestID.toLowerCase()+'.json');
    require(Number.isInteger(body.startedAtUnixMilliseconds)&&Number.isInteger(body.completedAtUnixMilliseconds)&&body.completedAtUnixMilliseconds>=body.startedAtUnixMilliseconds);
    require(Number.isInteger(body.remainingClaimCount)&&body.remainingClaimCount>=0&&body.remainingClaimCount<session.maximumRequestCount);
    require(body.listenerInstanceID===listener.listenerInstanceID&&session.listenerInstanceID===listener.listenerInstanceID);
    require(body.listenerPublicKeySHA256===keyHash&&session.listenerPublicKeySHA256===keyHash);
    require(body.sessionID===session.sessionID&&body.clientInstanceID===session.clientInstanceID&&isDeepStrictEqual(body.client,session.client));
    require(body.sessionAttestationSHA256===sha256(canonical(session))&&isDeepStrictEqual(body.host,listener.host));
    require(Number.isInteger(clientPid)&&body.client.processIdentifier===clientPid,'CONTROL_RECEIPT_CLIENT_MISMATCH');
    require(Object.values(lock.cli??{}).some(client=>client.codeSignatureHash===body.client.codeSignatureHash),'CONTROL_CLIENT_IDENTITY_MISMATCH');
    require(Number.isInteger(body.host.processIdentifier)&&body.host.processIdentifier>0&&/^\d+$/.test(body.host.processStartIdentity));
    const hashes=Object.values(lock.application?.codeSignatureHashes??{});
    require(hashes.length>0&&hashes.includes(body.host.codeSignatureHash),'CONTROL_HOST_IDENTITY_MISMATCH');
    const permissions=JSON.parse(response.toString('utf8'))?.permissionsStatus?._0;
    require(permissions&&['accessibility','screenRecording','postEvent','appleScript'].every(name=>typeof permissions[name]==='boolean'));
    const anchor={listener:listener.listenerInstanceID,publicKey:listener.publicKey,keyHash,host:body.host};
    return {file,digest:sha256(data),anchor,permissions,requestHash:body.requestSHA256,responseHash:body.responseSHA256};
  }catch(error){if(error.code?.startsWith('CONTROL_'))throw error;throw controlError('CONTROL_RECEIPT_INVALID');}
}
