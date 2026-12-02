import {Composition} from 'remotion';
import {z} from 'zod';
import {Video} from './Video';
import {TOTAL,FPS} from './data';

const schema=z.object({music:z.boolean()});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="AnyLinkExplainer" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} schema={schema} defaultProps={{music:true}} calculateMetadata={()=>({durationInFrames:TOTAL})}/>
    </>
  );
};
