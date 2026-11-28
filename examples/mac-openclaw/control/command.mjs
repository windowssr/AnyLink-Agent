import {spawn} from 'node:child_process';

// The native launcher execs the official client in-place: its PID, kernel lock
// and lifecycle belong to the client, not to a disposable Node parent.
export function startControlCommand(command,{env,signal,timeout}={}){
  const child=spawn(command.binary,command.args,{env,stdio:['ignore','pipe','pipe','pipe']});
  let stdout=[],stderr='',size=0,notifications='',rejected=null,spawnError,aborted=false,timedOut=false,tooLarge=false,executionTimer;
  const kill=()=>{try{child.kill('SIGTERM');}catch{}};
  const outerTimer=setTimeout(()=>{timedOut=true;kill();},timeout*2+5000);
  const abort=()=>{aborted=true;kill();};signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted)abort();
  child.stdout.on('data',value=>{size+=value.length;if(size>8*1024*1024){tooLarge=true;kill();}else stdout.push(value);});
  child.stderr.setEncoding('utf8');child.stderr.on('data',value=>{stderr=(stderr+value).slice(-4096);});
  child.stdio[3].setEncoding('utf8');
  child.stdio[3].on('data',value=>{
    notifications+=value;let end;
    while((end=notifications.indexOf('\n'))>=0){
      const event=notifications.slice(0,end);notifications=notifications.slice(end+1);
      if(event==='LOCKED'){executionTimer=setTimeout(()=>{timedOut=true;kill();},timeout);}
      else if(['BUSY','REJECTED','EXEC_FAILED','STOPPED'].includes(event))rejected=event;
    }
  });
  const pending=new Promise(resolve=>{
    child.once('error',error=>{spawnError=error;});
    child.once('close',()=>{
      clearTimeout(outerTimer);clearTimeout(executionTimer);signal?.removeEventListener('abort',abort);
      let result;
      try{result=JSON.parse(Buffer.concat(stdout).toString('utf8'));}catch{}
      if(!result||typeof result.success!=='boolean'){
        const code=rejected==='STOPPED'?'COMPUTER_CONTROL_STOPPED':rejected==='BUSY'?'CONTROL_BUSY':rejected==='REJECTED'?'CONTROL_COORDINATION_INVALID':rejected==='EXEC_FAILED'||spawnError?.code==='ENOENT'?'CONTROL_COMPONENT_MISSING':aborted?'ACTION_INTERRUPTED':tooLarge?'CONTROL_OUTPUT_TOO_LARGE':timedOut?'CONTROL_TIMEOUT':'CONTROL_TRANSPORT_UNCONFIRMED';
        result={success:false,error:{code,message:rejected?stderr.trim():'控制组件未确认结果。请重新观察，不要自动重放输入。',...(rejected||!child.pid?{mutation_dispatched:false}:{})}};
      }
      resolve(result);
    });
  });
  return {pid:child.pid,pending};
}
