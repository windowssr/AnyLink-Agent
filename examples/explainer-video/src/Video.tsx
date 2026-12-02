import React from 'react';
import {AbsoluteFill,staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries,springTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {SCENES,TRANSITION} from './data';
import {Scene} from './Scenes';
import {VisualGuide} from './VisualGuide';
import {theme} from './theme';

export const Video:React.FC<{music:boolean}>=({music})=><AbsoluteFill style={{background:theme.colors.bg}}>
  {music?<Audio src={staticFile('bgm.mp3')} volume={0.90}/>:null}
  <TransitionSeries>
    {SCENES.map((scene,i)=><React.Fragment key={scene.id}>
      {i===0?null:<TransitionSeries.Transition presentation={i===2||i===5?slide({direction:'from-right'}):fade()} timing={springTiming({config:theme.spring.smooth,durationInFrames:TRANSITION})}/>}
      <TransitionSeries.Sequence durationInFrames={scene.durationFrames} name={scene.title}>
        <Scene index={i}/>
        <VisualGuide index={i}/>
        <Audio src={staticFile('sfx/tick.wav')} from={34} volume={0.12}/>
        {i===3||i===4||i===7?<Audio src={staticFile('sfx/confirm.wav')} from={i===7?270:248} volume={0.10}/>:null}
      </TransitionSeries.Sequence>
    </React.Fragment>)}
  </TransitionSeries>
</AbsoluteFill>;
