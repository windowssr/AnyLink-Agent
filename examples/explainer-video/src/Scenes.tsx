import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Arrow,Background,Device,Enter,Finish,Heading,Icon,Packet,Panel,Row,Text,phase,useDesignFrame} from './components';
import {SCENES} from './data';
import {theme} from './theme';

const C=theme.colors;

const Network:React.FC=()=> <>
  <Arrow from={[430,530]} to={[815,530]} at={36} end={62}/>
  <Arrow from={[1045,530]} to={[1200,530]} at={70} end={90}/>
  <Device kind="phone" x={135} y={345} at={0} label="Android Agent"><div style={{fontSize:34,lineHeight:1.5}}>请把周报<br/>发给我</div></Device>
  <Device kind="hub" x={820} y={420} at={24} label="Your hub"/>
  <Device kind="mac" x={1210} y={390} at={28} label="Mac · OpenClaw"><div style={{textAlign:'center',paddingTop:35}}><Icon type="file" size={100}/><div style={{fontSize:36,marginTop:12}}>周报.md</div></div></Device>
  <Packet from={[480,530]} to={[750,530]} at={40} end={89} text="任务信封" out={100}/>
  <Panel x={650} y={732} w={560} h={90} at={90}><div style={{fontSize:34,textAlign:'center'}}>任务协议 + 云端共享记忆</div></Panel>
  <Arrow from={[1040,610]} to={[1130,716]} at={140} end={174} accent/>
</>;

const Dispatch:React.FC=()=> <>
  <Panel x={110} y={340} w={1030} h={440} title="POST /edge/v1/tasks">
    <Enter at={40} x={32} y={104}><div style={{fontFamily:theme.fonts.mono,fontSize:34,lineHeight:1.7,whiteSpace:'pre'}}>{'{\n  target: { device_slug: "home-mac" },\n  instruction: "把周报发给我"\n}'}</div></Enter>
    <Enter at={250} x={30} y={355} w={970}><div style={{fontSize:31,borderTop:`1px solid ${C.line}`,paddingTop:20,color:C.muted}}>Idempotency-Key: same-key → 同一个任务</div></Enter>
  </Panel>
  <Arrow from={[1157,440]} to={[1210,440]} at={92} end={108}/>
  <Panel x={1230} y={340} w={570} h={185} at={110} title="云端队列"><Row items={['queued · 已持久化']} at={118}/></Panel>
  <Arrow from={[1515,542]} to={[1515,570]} at={164} end={180}/>
  <Panel x={1230} y={590} w={570} h={190} at={180} title="目标设备"><Row items={['task.available → claim']} at={186}/></Panel>
</>;

const Execution:React.FC=()=>{
  const f=useDesignFrame();
  return <>
    <Panel x={110} y={340} w={780} h={245} title="原子领取 → running" light><Row items={['FOR UPDATE · SKIP LOCKED','attempt + lease_token']} at={44} light/></Panel>
    <Arrow from={[910,460]} to={[990,460]} at={100} end={118}/>
    <Panel x={1010} y={340} w={790} h={245} at={110} title="本机 Agent + 工具" light>
      <Row items={['宿主控制工具与目录权限']} at={120} light/>
      <Enter at={190} x={30} y={166} w={710}><div style={{fontSize:34,color:C.line}}>heartbeat <span style={{display:'inline-block',width:18,height:18,borderRadius:9,margin:'0 16px',background:C.line,opacity:0.45+Math.sin(f/12)**2*0.5}}/> 延长租约</div></Enter>
    </Panel>
    <Packet from={[490,614]} to={[1450,614]} at={140} end={184} text="lease_token" w={240} out={196}/>
    <Panel x={110} y={618} w={1690} h={76} at={266} light style={{padding:'15px 28px'}}><div style={{fontSize:33,color:C.ink}}>携带旧令牌更新 → 409 LEASE_FENCED</div></Panel>
    <Panel x={110} y={718} w={1690} h={116} at={336} light style={{padding:'14px 28px'}}><div style={{fontSize:34,lineHeight:1.2,color:C.ink}}>租约 / 执行超时 → unknown</div><div style={{fontSize:27,lineHeight:1.2,color:C.line,marginTop:6}}>幂等且配置重试、满足期限条件的任务，才可自动重排。</div></Panel>
  </>;
};

const Receipts:React.FC=()=>{ const f=useDesignFrame(); return <>
  <Panel x={110} y={345} w={500} h={335} title="Mac · Worker"><Row items={['task.progress','task.completed']} at={40}/></Panel>
  <Panel x={710} y={345} w={500} h={335} at={44} title="AnyLink Hub"><Row items={['单调事件序列 seq']} at={50}/><Enter at={106} x={30} y={170}><div style={{fontSize:32,color:f<180?C.cyan:C.muted}}>resume_after_seq</div></Enter><Enter at={140} x={30} y={234}><div style={{fontSize:30,color:C.muted}}>从游标补取事件</div></Enter></Panel>
  <Panel x={1310} y={345} w={500} h={335} at={48} title="Android · Sender"><Row items={['收到完成结果']} at={100}/><Enter at={180} x={30} y={170}><div style={{fontSize:32,color:f<248?C.cyan:C.muted}}>task.receipt_ack</div></Enter><Enter at={212} x={30} y={234}><div style={{fontSize:31,color:C.muted}}>确认收到 · 可补发</div></Enter></Panel>
  <Arrow from={[625,490]} to={[695,490]} at={65} end={82}/>
  <Arrow from={[1225,490]} to={[1295,490]} at={87} end={104}/>
  <Arrow from={[1510,710]} to={[960,710]} at={182} end={224}/>
  <Panel x={390} y={754} w={1140} h={80} at={248} style={{padding:'17px 28px'}}><div style={{fontSize:32,textAlign:'center'}}>附件独立传输 → artifact_id → 打开文件</div></Panel>
  <Packet from={[280,635]} to={[520,635]} at={46} end={96} w={250} text="progress · result" out={106}/>
  <Packet from={[460,720]} to={[1450,720]} at={58} end={103} w={190} text="event · seq" out={108}/>
</>; };

const Ingest:React.FC=()=> <>
  <Panel x={110} y={345} w={480} h={345} title="memory/ingest"><Row items={['对话轮次','任务结果','观察记录']} at={40}/></Panel>
  <Panel x={710} y={345} w={500} h={345} at={106} title="Cloud Memory Brain"><Row items={['事件摘要','长期事实 / 偏好','提取 · 去重 · 合并']} at={114}/></Panel>
  <Panel x={1330} y={345} w={480} h={345} at={250} title="PostgreSQL"><Row items={['memory_episodes','memories','版本化的记忆']} at={254}/></Panel>
  <Arrow from={[605,510]} to={[695,510]} at={90} end={108}/>
  <Arrow from={[1225,510]} to={[1315,510]} at={238} end={256}/>
  <Packet from={[725,750]} to={[1055,750]} at={178} end={235} text="重复事实 → 合并" w={360} out={246}/>
  <Text x={110} y={792} w={1690} at={270} size={29} dim align="center">自动提取需配置模型；也支持显式记忆与确定性摘要。</Text>
</>;

const Assemble:React.FC=()=> <>
  <Panel x={110} y={330} w={540} h={170} title="global"><Row items={['周报用中文，结论在前']} at={106}/></Panel>
  <Panel x={690} y={330} w={540} h={170} at={40} title="device"><Row items={['仅当前设备适用']} at={48}/></Panel>
  <Panel x={1270} y={330} w={540} h={170} at={44} title="agent"><Row items={['仅当前 Agent 适用']} at={52}/></Panel>
  <Arrow from={[380,515]} to={[380,544]} at={135} end={156}/>
  <Panel x={260} y={550} w={1400} h={95} at={120} style={{padding:'23px 30px'}}><div style={{fontSize:39,textAlign:'center'}}>POST /edge/v1/memory/assemble</div></Panel>
  <Packet from={[380,525]} to={[960,525]} at={130} end={175} text="全局周报偏好" w={290} out={180}/>
  {['关键词','可选向量','近期程度','重要度'].map((label,i)=><Panel key={label} x={220+i*385} y={682} w={330} h={78} at={178+i*18} style={{padding:'17px 24px'}}><div style={{fontSize:32,textAlign:'center'}}>{label}</div></Panel>)}
  <Text x={110} y={778} w={1690} at={250} size={32} dim align="center">max_chars → summary_text → Mac 新会话</Text>
  <Text x={110} y={825} w={1690} at={322} size={26} dim align="center">相关事实 + 事件摘要 + 设备边界 · 各设备会话保持独立</Text>
</>;

const Boundaries:React.FC=()=> <>
  <Panel x={110} y={350} w={480} h={350} title="目标设备"><Row items={['declined','缺少所需工具或权限','返回明确原因']} at={40}/></Panel>
  <Arrow from={[605,520]} to={[695,520]} at={94} end={112}/>
  <Panel x={710} y={350} w={500} h={350} at={110} title="云端边界记忆"><Row items={['kind: boundary','scope: global','记录目标设备与原因']} at={118}/></Panel>
  <Arrow from={[1225,520]} to={[1315,520]} at={166} end={184}/>
  <Panel x={1330} y={350} w={480} h={350} at={182} title="下一次上下文"><Row items={['memory/assemble','加载相关边界','辅助 Agent 决策']} at={190}/></Panel>
  <Packet from={[620,740]} to={[1270,740]} at={144} end={181} text="boundary" w={230} out={200}/>
  <Text x={110} y={785} w={1690} at={250} size={31} dim align="center">learn_boundary: false → 一次性拒绝可以不记为长期边界</Text>
</>;

const Start:React.FC=()=>{
  const f=useDesignFrame();
  return <>
    <Text x={110} y={240} w={1700} at={12} size={144} weight={700}>AnyLink Agent</Text>
    <Text x={114} y={438} w={1690} at={32} size={77} weight={500}>开放协议 · 云端记忆 · 本机执行</Text>
    <div style={{position:'absolute',left:115,top:592,width:420*phase(f,50,82),height:5,background:C.cyan}}/>
    <Text x={114} y={652} w={1690} at={60} size={48} weight={600}>github.com/windowssr/AnyLink-Agent</Text>
    <Text x={114} y={752} w={1700} at={120} size={35} dim>Protocol v3.2 / OpenAPI · Python / TypeScript / MCP</Text>
    <Text x={114} y={824} w={1690} at={180} size={29} dim>自部署中枢 · 自动记忆需模型 · 执行设备需在线</Text>
  </>;
};

const CONTENT=[Network,Dispatch,Execution,Receipts,Ingest,Assemble,Boundaries,Start];
export const Scene:React.FC<{index:number}>=({index})=>{
  const light=index===2,Content=CONTENT[index],data=SCENES[index];
  return <AbsoluteFill style={{fontFamily:theme.fonts.body,color:light?C.ink:C.text,overflow:'hidden'}}>
    <Background light={light}/>
    <div style={{position:'absolute',left:96,top:44,fontSize:24,color:light?C.line:C.muted,letterSpacing:1}}>ANYLINK / 流程示意 · Illustrated workflow</div>
    {index===7?null:<Heading title={data.title} subtitle={data.subtitle} light={light}/>}
    <Content/>
    <Finish light={light}/>
  </AbsoluteFill>;
};
