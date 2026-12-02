import React from 'react';
import type {Caption} from '@remotion/captions';
import {AbsoluteFill} from 'remotion';
import guides from './guides.json';
import {SCENES} from './data';
import {phase,useDesignFrame} from './components';
import {theme} from './theme';

type Guide=Caption&{frame:number;english:string;focus:number[]|null};
export const VisualGuide:React.FC<{index:number}>=({index})=>{
  const frame=useDesignFrame(),items:Guide[]=guides[index].captions;
  const active=items.findIndex(g=>frame>=g.frame&&frame<g.endMs/1000*30);
  const guide=items[active],light=index===2,C=theme.colors;
  const visible=guide?phase(frame,guide.frame,guide.frame+10)*(1-phase(frame,guide.endMs/1000*30-8,guide.endMs/1000*30)):0;
  const focus=guide?.focus;
  return <AbsoluteFill style={{pointerEvents:'none',fontFamily:theme.fonts.body}}>
    <div style={{position:'absolute',right:104,top:48,fontSize:23,color:light?C.line:C.muted,fontWeight:500}}>{index<4?'任务协议':index<7?'云端共享记忆':'接入自己的设备'} · {String(index+1).padStart(2,'0')} / 08</div>
    {index===7?null:<div style={{position:'absolute',left:96,right:96,top:300,height:3,background:light?C.lightLine:C.line,opacity:.7}}><div style={{height:3,width:`${Math.min(100,frame/SCENES[index].durationFrames*100)}%`,background:C.cyan}}/></div>}
    {focus?<div style={{position:'absolute',left:focus[0],top:focus[1],width:focus[2],height:focus[3],boxSizing:'border-box',border:`3px solid ${C.cyan}`,borderRadius:24,opacity:visible,boxShadow:`0 0 ${16+Math.sin(frame/12)*3}px ${C.cyan}33`,scale:.995+.005*phase(frame,guide.frame,guide.frame+18)}}><div style={{position:'absolute',left:12,top:-18,width:36,height:36,borderRadius:18,background:C.cyan,color:C.bg,fontSize:22,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center'}}>{active+1}</div></div>:null}
    <div style={{position:'absolute',left:96,right:96,top:880,height:54,textAlign:'center',fontSize:40,lineHeight:'54px',fontWeight:600,color:light?C.ink:C.text,opacity:visible,translate:`0px ${(1-visible)*8}px`}}>{guide?.text}</div>
    <div style={{position:'absolute',left:106,right:106,top:947,height:64,textSizeAdjust:'none',textAlign:'center',fontSize:31,lineHeight:'36px',fontWeight:450,color:light?C.line:C.muted,opacity:visible,textWrap:'balance'}}>{guide?.english}</div>
  </AbsoluteFill>;
};
