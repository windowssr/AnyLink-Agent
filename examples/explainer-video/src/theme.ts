import {Easing, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';

void Promise.all([
  loadFont({family:'AnyLink Inter',url:staticFile('fonts/Inter-subset.woff'),weight:'100 900',display:'block'}),
  loadFont({family:'AnyLink Sans',url:staticFile('fonts/NotoSansSC-subset.woff'),weight:'100 900',display:'block'}),
]);

export const theme = {
  colors: {bg:'#071521',panel:'#102838',line:'#355363',text:'#F0F9FF',muted:'#9AB0BF',cyan:'#22D3EE',light:'#F1F6F8',ink:'#162D3B',paper:'#FFFFFF',lightLine:'#CBD9DF',clear:'transparent'},
  fonts: {body:'"AnyLink Inter", "AnyLink Sans", sans-serif',mono:'"AnyLink Inter", "AnyLink Sans", monospace'},
  ease: {out:Easing.bezier(0.16,1,0.3,1),inOut:Easing.bezier(0.65,0,0.35,1),exit:Easing.bezier(0.7,0,0.84,0)},
  spring: {pop:{damping:28,stiffness:400,mass:1},smooth:{damping:26,stiffness:200,mass:1}},
} as const;
