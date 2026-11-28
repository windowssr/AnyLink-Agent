import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const sourceRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const hash=data=>createHash('sha256').update(data).digest('hex');
let selected;
export function controlLockExecutable(root=sourceRoot){
  const source=path.join(root,'examples/mac-openclaw/control/lock.c'),sourceHash=hash(fs.readFileSync(source));
  const valid=(binary,manifest)=>{
    try{
      const metadata=JSON.parse(fs.readFileSync(manifest,'utf8')),st=fs.lstatSync(binary);
      return st.isFile()&&!st.isSymbolicLink()&&(st.mode&0o022)===0&&metadata.sourceHash===sourceHash&&metadata.arch===process.arch&&metadata.platform===process.platform&&hash(fs.readFileSync(binary))===metadata.sha256;
    }catch{return false;}
  };
  if(selected&&valid(selected.binary,selected.manifest))return selected.binary;
  const base=path.join(root,'data/mac/control/native'),target=path.join(base,`${process.platform}-${process.arch}-${sourceHash.slice(0,20)}`);
  const binary=path.join(target,'control-lock'),manifest=path.join(target,'manifest.json');
  if(valid(binary,manifest)){selected={binary,manifest};return binary;}
  for(const app of [path.join(os.homedir(),'Applications/AnyLink.app'),'/Applications/AnyLink.app']){
    const bundled=path.join(app,'Contents/Helpers/AnyLinkControlLock'),metadata=path.join(app,'Contents/Resources/AnyLinkControlLock.json');
    if(valid(bundled,metadata)){selected={binary:bundled,manifest:metadata};return bundled;}
  }
  fs.mkdirSync(base,{recursive:true,mode:0o700});
  const staging=path.join(base,'.building-'+randomUUID());fs.mkdirSync(staging,{mode:0o700});
  try{
    const output=path.join(staging,'control-lock'),flags=['-std=c11','-O2','-Wall','-Wextra','-Werror',source,'-o',output];
    if(process.platform==='darwin'){
      execFileSync('/usr/bin/xcrun',['clang','-mmacosx-version-min=15.0',...flags],{stdio:'pipe',timeout:60000});
      execFileSync('/usr/bin/codesign',['--force','--sign','-',output],{stdio:'pipe',timeout:10000});
    }else execFileSync('cc',[...flags,'-lcrypto'],{stdio:'pipe',timeout:60000});
    fs.chmodSync(output,0o755);
    fs.writeFileSync(path.join(staging,'manifest.json'),JSON.stringify({sourceHash,sha256:hash(fs.readFileSync(output)),arch:process.arch,platform:process.platform})+'\n',{mode:0o600});
    if(fs.existsSync(target)&&!valid(binary,manifest))fs.renameSync(target,target+'.invalid-'+randomUUID());
    try{fs.renameSync(staging,target);}catch(error){if(!valid(binary,manifest))throw error;}
    selected={binary,manifest};return binary;
  }finally{fs.rmSync(staging,{recursive:true,force:true});}
}
export function controlLockManifest(binary=controlLockExecutable()){
  return binary.endsWith('/AnyLinkControlLock')?path.join(path.dirname(path.dirname(binary)),'Resources/AnyLinkControlLock.json'):path.join(path.dirname(binary),'manifest.json');
}
