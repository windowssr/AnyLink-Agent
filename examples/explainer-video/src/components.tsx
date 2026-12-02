import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from './theme';

const C=theme.colors;
export const phase=(frame:number,start:number,end:number)=>interpolate(frame,[start,end],[0,1],{easing:theme.ease.inOut,extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const useDesignFrame=()=>useCurrentFrame()*30/useVideoConfig().fps;

export const Enter:React.FC<React.PropsWithChildren<{at?:number;x?:number;y?:number;w?:number;h?:number;style?:React.CSSProperties}>>=({at=12,x=0,y=0,w,h,style,children})=>{
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  const p=spring({frame:frame-at*fps/30,fps,config:theme.spring.smooth});
  return <div style={{position:'absolute',left:x,top:y,width:w,height:h,opacity:Math.min(1,p),translate:`0px ${(1-p)*24}px`,scale:0.97+0.03*p,...style}}>{children}</div>;
};

export const Background:React.FC<{light?:boolean}>=({light=false})=>{
  const frame=useDesignFrame();
  return <AbsoluteFill style={{background:light?C.light:C.bg,overflow:'hidden'}}>
    <AbsoluteFill style={{backgroundImage:`linear-gradient(${light?C.lightLine:C.panel}66 1px, ${C.clear} 1px),linear-gradient(90deg,${light?C.lightLine:C.panel}66 1px,${C.clear} 1px)`,backgroundSize:'120px 120px',backgroundPosition:`${Math.sin(frame/190)*14}px ${Math.cos(frame/220)*10}px`}}/>
    <div style={{position:'absolute',left:230+Math.sin(frame/130)*65,top:30+Math.cos(frame/140)*45,width:1450,height:1100,background:`radial-gradient(ellipse,${light?C.paper:C.line}66,${C.clear} 67%)`}}/>
  </AbsoluteFill>;
};

export const Finish:React.FC<{light?:boolean}>=({light=false})=>{
  const frame=useDesignFrame();
  const noise=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.78' numOctaves='2' seed='7'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{pointerEvents:'none'}}>
    <AbsoluteFill style={{background:`linear-gradient(160deg,${C.cyan}07,${C.clear} 55%,${C.bg}0A)`}}/>
    <AbsoluteFill style={{backgroundImage:noise,backgroundPosition:`${Math.floor(frame/8)%3}px 0px`,opacity:0.025}}/>
    <AbsoluteFill style={{background:`radial-gradient(ellipse at center,${C.clear} 40%,${C.bg}${light?'0A':'66'} 100%)`}}/>
  </AbsoluteFill>;
};

export const Heading:React.FC<{title:string;subtitle:string;light?:boolean}>=({title,subtitle,light=false})=><>
  <Enter at={12} x={96} y={108} w={1728}><div style={{fontSize:92,fontWeight:700,letterSpacing:-3,lineHeight:1.17,color:light?C.ink:C.text}}>{title}</div></Enter>
  <Enter at={18} x={100} y={240} w={1720}><div style={{fontSize:34,color:light?C.line:C.muted,fontWeight:500}}>{subtitle}</div></Enter>
</>;

export const Icon:React.FC<{type?:'file'|'hub'|'check'|'db';size?:number;color?:string}>=({type='file',size=64,color=C.text})=><svg width={size} height={size} viewBox="0 0 80 80" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
  {type==='file'?<><rect x="18" y="8" width="45" height="62" rx="6"/><path d="M28 26h25M28 38h25M28 50h16"/></>:type==='hub'?<><path d="M20 54L40 20l20 34H20Z"/><circle cx="40" cy="20" r="7" fill={color}/><circle cx="20" cy="54" r="7" fill={color}/><circle cx="60" cy="54" r="7" fill={color}/></>:type==='check'?<path d="m18 39 15 16 30-32"/>:<><ellipse cx="40" cy="18" rx="26" ry="10"/><path d="M14 18v38c0 13 52 13 52 0V18M14 37c0 13 52 13 52 0"/></>}
</svg>;

export const Panel:React.FC<React.PropsWithChildren<{x:number;y:number;w:number;h:number;at?:number;title?:string;light?:boolean;style?:React.CSSProperties}>>=({x,y,w,h,at=36,title,light=false,children,style})=>{
  return <Enter at={at} x={x} y={y} w={w} h={h}><div style={{width:'100%',height:'100%',boxSizing:'border-box',border:`2px solid ${light?C.lightLine:C.line}`,borderRadius:22,background:light?C.paper:C.panel,padding:'26px 30px',...style}}>
    {title?<div style={{fontSize:38,fontWeight:600,color:light?C.ink:C.text,lineHeight:1.25}}>{title}</div>:null}
    {children}
  </div></Enter>;
};

export const Text:React.FC<React.PropsWithChildren<{x:number;y:number;w?:number;at?:number;size?:number;dim?:boolean;light?:boolean;accent?:boolean;align?:'center'|'left';weight?:number}>>=({x,y,w,at=36,size=36,dim=false,light=false,accent=false,align='left',weight=400,children})=><Enter at={at} x={x} y={y} w={w}><div style={{fontSize:size,fontWeight:weight,lineHeight:1.35,textAlign:align,color:accent?C.cyan:dim?(light?C.line:C.muted):light?C.ink:C.text}}>{children}</div></Enter>;

export const Arrow:React.FC<{from:[number,number];to:[number,number];at:number;end:number;accent?:boolean}>=({from,to,at,end,accent=false})=>{
  const f=useDesignFrame(),p=phase(f,at,end),length=Math.hypot(to[0]-from[0],to[1]-from[1]),angle=Math.atan2(to[1]-from[1],to[0]-from[0]);
  const x=from[0]+(to[0]-from[0])*p,y=from[1]+(to[1]-from[1])*p;
  return <svg style={{position:'absolute',inset:0}} width={1920} height={1080}>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={accent?C.cyan:C.line} strokeWidth={3} strokeDasharray={length} strokeDashoffset={length*(1-p)}/>
    <path d={`M${x-14*Math.cos(angle-.5)},${y-14*Math.sin(angle-.5)} L${x},${y} L${x-14*Math.cos(angle+.5)},${y-14*Math.sin(angle+.5)}`} stroke={accent?C.cyan:C.line} strokeWidth={3} fill="none" opacity={phase(f,at,at+10)}/>
  </svg>;
};

export const Packet:React.FC<{from:[number,number];to:[number,number];at:number;end:number;text:string;w?:number;out?:number}>=({from,to,at,end,text,w=230,out})=>{
  const f=useDesignFrame(),p=phase(f,at,end),o=phase(f,at,at+10)*(out===undefined?1:1-phase(f,out,out+10));
  return <div style={{position:'absolute',left:from[0]+(to[0]-from[0])*p-w/2,top:from[1]+(to[1]-from[1])*p-34,width:w,height:68,display:'flex',justifyContent:'center',alignItems:'center',borderRadius:14,background:C.cyan,color:C.bg,fontWeight:650,fontSize:30,opacity:o,scale:0.94+0.06*phase(f,at,at+16),boxShadow:`0 6px 35px ${C.cyan}20`}}>{text}</div>;
};

export const Device:React.FC<{kind:'phone'|'mac'|'hub';x:number;y:number;at:number;label:string;children?:React.ReactNode}>=({kind,x,y,at,label,children})=>{
  const f=useDesignFrame();
  const w=kind==='phone'?280:kind==='hub'?220:600,h=kind==='phone'?420:kind==='hub'?220:330;
  return <Enter at={at} x={x} y={y} w={w} h={h} style={{translate:`0px ${(1-phase(f,at,at+22))*24+Math.sin(f/60)*2}px`}}>
    <div style={{width:w,height:h,boxSizing:'border-box',border:`3px solid ${C.line}`,borderRadius:kind==='hub'?110:kind==='phone'?32:20,background:C.panel,position:'relative',padding:kind==='phone'?'85px 26px 25px':40}}>
      {kind==='phone'?<div style={{position:'absolute',top:20,left:110,width:60,height:7,borderRadius:4,background:C.line}}/>:kind==='mac'?<><div style={{position:'absolute',left:0,right:0,top:44,height:2,background:C.line}}/><div style={{position:'absolute',left:20,right:20,bottom:-18,height:10,borderRadius:5,background:C.line}}/></>:<div style={{position:'absolute',inset:60}}><Icon type="hub" size={94}/></div>}
      {children}
    </div>
    <div style={{textAlign:'center',color:C.muted,fontSize:30,fontWeight:500,marginTop:28}}>{label}</div>
  </Enter>;
};

export const Row:React.FC<{items:string[];at:number;light?:boolean}>=({items,at,light=false})=><>{items.map((t,i)=><Enter key={t} at={at+i*4} x={30} y={100+i*62} w={undefined}><div style={{fontSize:33,color:light?C.line:C.muted,whiteSpace:'nowrap'}}>{t}</div></Enter>)}</>;
