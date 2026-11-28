import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {readPermissionReceipt} from './receipts.mjs';
import {fixture,permissionBundle,writeBundle,versionLock,CLIENT_PID} from './test-support.mjs';

async function receiptFixture(fn){return fixture(async root=>{
  const directory=path.join(root,'receipts');fs.mkdirSync(directory,{mode:0o700});
  const bundle=permissionBundle();await fn({directory,bundle});
});}
test('signed permission response supplies authority even when the display JSON disagrees',()=>receiptFixture(({directory,bundle})=>{
  writeBundle(directory,bundle);const result=readPermissionReceipt(directory,{lock:versionLock(),clientPid:CLIENT_PID});
  assert.equal(result.permissions.accessibility,true);assert.equal(result.anchor.host.processIdentifier,4321);
}));
test('response alteration, signature alteration and host/client substitutions are rejected',async()=>{
  for(const change of ['response','signature','client','host','session'])await receiptFixture(({directory,bundle})=>{
    if(change==='response')bundle.canonicalResponse=Buffer.from('{"permissionsStatus":{"_0":{"accessibility":false}}}').toString('base64');
    if(change==='signature')bundle.receipt.signature=Buffer.alloc(64).toString('base64');
    if(change==='client')bundle.receipt.payload.client.processIdentifier++;
    if(change==='host')bundle.operationAttestation.host.codeSignatureHash='0'.repeat(40);
    if(change==='session')bundle.operationSessionAttestation.sessionID='wrong';
    writeBundle(directory,bundle);assert.throws(()=>readPermissionReceipt(directory,{lock:versionLock(),clientPid:CLIENT_PID}),/CONTROL_/);
  });
});
test('a valid receipt from another child process cannot be replayed',()=>receiptFixture(({directory,bundle})=>{
  writeBundle(directory,bundle);assert.throws(()=>readPermissionReceipt(directory,{lock:versionLock(),clientPid:CLIENT_PID+1}),/CONTROL_RECEIPT_CLIENT_MISMATCH/);
}));
test('valid signatures from a different client build do not satisfy the pinned client identity',()=>receiptFixture(({directory})=>{
  writeBundle(directory,permissionBundle({clientHash:'c'.repeat(40)}));
  assert.throws(()=>readPermissionReceipt(directory,{lock:versionLock(),clientPid:CLIENT_PID}),/CONTROL_CLIENT_IDENTITY_MISMATCH/);
}));
test('receipt files must be private regular files and cannot be redirected through a symlink',()=>receiptFixture(({directory,bundle})=>{
  const file=writeBundle(directory,bundle);fs.chmodSync(file,0o644);
  assert.throws(()=>readPermissionReceipt(directory,{lock:versionLock(),clientPid:CLIENT_PID}),/CONTROL_RECEIPT_INVALID/);
  fs.chmodSync(file,0o600);const other=file+'.original';fs.renameSync(file,other);fs.symlinkSync(other,file);
  assert.throws(()=>readPermissionReceipt(directory,{lock:versionLock(),clientPid:CLIENT_PID}),/CONTROL_RECEIPT_/);
}));
