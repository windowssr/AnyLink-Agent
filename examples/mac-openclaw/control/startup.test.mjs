import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {fixture} from './test-support.mjs';

test('generated launchd definition retains interactive scheduling and correctly escapes project paths',{skip:process.platform!=='darwin'},()=>fixture(async base=>{
  const root=path.join(base,'User & project'),scripts=path.join(root,'examples/mac-openclaw');fs.mkdirSync(scripts,{recursive:true});
  for(const name of ['launch-agent.mjs','configure.mjs'])fs.copyFileSync(fileURLToPath(new URL('../'+name,import.meta.url)),path.join(scripts,name));
  execFileSync(process.execPath,[path.join(scripts,'launch-agent.mjs')],{stdio:'pipe'});
  const plist=JSON.parse(execFileSync('/usr/bin/plutil',['-convert','json','-o','-',path.join(root,'data/mac/com.anylink.openclaw.plist')],{encoding:'utf8'}));
  assert.equal(plist.ProcessType,'Interactive');assert.equal(plist.KeepAlive,true);assert.equal(plist.RunAtLoad,true);
  assert.equal(plist.Label,'com.anylink.openclaw');assert.equal(plist.WorkingDirectory,fs.realpathSync(root));
  assert.equal(plist.ProgramArguments[1],path.join(fs.realpathSync(root),'examples/mac-openclaw/start.mjs'));
}));
