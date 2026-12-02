import plan from '../../../docs/media/anylink-explainer/scenes.json';

export const SCENES = plan.scenes;
export type SceneData = typeof SCENES[number];
export const FPS = plan.fps;
export const TRANSITION = plan.transitionFrames;
export const TOTAL = SCENES.reduce((sum,s)=>sum+s.durationFrames,0)-(SCENES.length-1)*TRANSITION;
export const STARTS = SCENES.map((_,i)=>SCENES.slice(0,i).reduce((n,s)=>n+s.durationFrames-TRANSITION,0));
