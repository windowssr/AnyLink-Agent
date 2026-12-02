// Original instrumental: deterministic synthesis, no samples or speech.
import fs from 'node:fs';
import path from 'node:path';
const rate=48000,seconds=87.4,bpm=132,beat=60/bpm,n=Math.ceil(seconds*rate);
const left=new Float32Array(n),right=new Float32Array(n);
let seed=92731; const noise=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
const hz=m=>440*2**((m-69)/12);
function put(start,duration,fn,pan=0){const first=Math.round(start*rate),count=Math.ceil(duration*rate),l=Math.sqrt((1-pan)/2),r=Math.sqrt((1+pan)/2);for(let j=0;j<count;j++){const i=first+j;if(i<0||i>=n)continue;const v=fn(j/rate,j)*0.72;left[i]+=v*l;right[i]+=v*r;}}
function kick(t,gain=1){put(t,.38,s=>gain*(Math.sin(2*Math.PI*(44*s+8.8*(1-Math.exp(-s*30))))*Math.exp(-s*12)*.9+noise()*Math.exp(-s*650)*.09));}
function hat(t,open=false,gain=1){let prev=0;put(t,open?.19:.055,s=>{const v=noise(),high=(v-prev)*.5;prev=v;return high*Math.exp(-s*(open?28:100))*gain*.13;},open?.25:-.28);}
function clap(t,gain=1){let prev=0;put(t,.17,s=>{const v=noise(),h=v-prev;prev=v;const env=[0,.012,.026].reduce((a,d)=>a+(s>d?Math.exp(-(s-d)*70):0),0);return h*env*gain*.065;},.08);}
function bass(t,m,d=.24,g=.38){const f=hz(m);put(t,d,s=>{const env=(1-Math.exp(-s*350))*Math.exp(-s*10)*(1-s/d);return (Math.sin(2*Math.PI*f*s)+.32*Math.sin(4*Math.PI*f*s)+.13*Math.sin(6*Math.PI*f*s))*env*g;});}
function pluck(t,m,g=.1,pan=0){const f=hz(m);put(t,.34,s=>{let v=0;for(let h=1;h<=5;h++)v+=Math.sin(2*Math.PI*f*h*s)*Math.exp(-s*(10+h*4))/h;return v*(1-Math.exp(-s*1200))*g;},pan);}
function pad(t,m,d,g=.07,pan=0){const f=hz(m);put(t,d,s=>{const env=Math.min(1,s/.35)*Math.min(1,(d-s)/.7);const duck=.32+.68*(1-Math.exp(-((t+s)%beat)/beat*7));return (Math.sin(2*Math.PI*f*s)+.35*Math.sin(2*Math.PI*f*1.003*s))*env*duck*g;},pan);}
const roots=[40,36,43,38];
for(let bar=0;bar<48;bar++){
  const start=bar*4*beat,root=roots[Math.floor(bar/2)%4],bridge=(bar>=20&&bar<24)||(bar>=36&&bar<40),intro=bar<4;
  [12,19,24].forEach((offset,i)=>pad(start,root+offset,4*beat+.45,intro?.055:.045,(i-1)*.65));
  for(let b=0;b<4;b++){
    if(!bridge||b%2===0)kick(start+b*beat,intro?.6:.9);
    if(b%2===1)clap(start+b*beat,intro?.45:.85);
    hat(start+(b+.5)*beat,false,.9);
    if(!intro){hat(start+b*beat,false,.55);hat(start+(b+.75)*beat,false,.38);}
    if(!bridge&&!intro)hat(start+(b+.5)*beat,true,.35);
  }
  if(bar>=2)[0,.75,1.5,2,2.75,3.5].forEach((b,j)=>bass(start+b*beat,root+(j===5?12:0),beat*.55,bridge?.22:.38));
  const motif=[12,19,24,19,15,22,19,24];
  motif.forEach((offset,j)=>pluck(start+j*.5*beat,root+offset,(intro?.08:bridge?.065:.10),Math.sin(j*1.8)*.6));
  if((bar>=8&&bar<20)||(bar>=24&&bar<36)||bar>=40){
    [0,1.5,2.5,3.25].forEach((b,j)=>pluck(start+b*beat,root+[36,31,34,36][(j+Math.floor(bar/2))%4],.10,(j%2?1:-1)*.25));
  }
  if(bar%8===7){for(let k=0;k<8;k++)clap(start+(3+k/8)*beat,.15+k*.045);}
}
for(const time of [7,17.6,31,42.4,53,66.8,77.6]){
  put(time-.45,.48,t=>noise()*(t/.48)**2*.055,-.15);
  put(time,.55,t=>Math.sin(2*Math.PI*880*t)*Math.exp(-t*12)*.035,.35);
}
const pcm=Buffer.alloc(44+n*4);pcm.write('RIFF',0);pcm.writeUInt32LE(36+n*4,4);pcm.write('WAVEfmt ',8);pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(2,22);pcm.writeUInt32LE(rate,24);pcm.writeUInt32LE(rate*4,28);pcm.writeUInt16LE(4,32);pcm.writeUInt16LE(16,34);pcm.write('data',36);pcm.writeUInt32LE(n*4,40);
for(let i=0;i<n;i++){const t=i/rate,fade=Math.min(1,t/.16,(seconds-t)/1.1);pcm.writeInt16LE(Math.round(Math.tanh(left[i]*1.3)*.86*fade*32767),44+i*4);pcm.writeInt16LE(Math.round(Math.tanh(right[i]*1.3)*.86*fade*32767),46+i*4);}
const out=path.resolve('../../artifacts/anylink-explainer/bgm-original.wav');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,pcm);console.log(JSON.stringify({file:out,bpm,key:'E minor',seconds,speech:false,samples:false}));
