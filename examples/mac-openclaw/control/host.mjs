import {ensureControlHost,restartControlHost} from './runtime.mjs';
const allowed=process.argv.slice(2);
if(allowed.length!==1||!['--ensure','--restart'].includes(allowed[0]))throw new Error('Use --ensure or --restart');
console.log(JSON.stringify(await (allowed[0]==='--restart'?restartControlHost(undefined,{force:true}):ensureControlHost())));
