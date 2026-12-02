# Visual Script — AnyLink 协议实现与云端共享记忆

**最终方向：** 无旁白，以动画演示、聚焦描边、步骤编号与短提示说明机制，配激情动感的无人声电子 BGM。
**规格：** 1920×1080，30 fps，2622 帧 / 87.40 秒；中文视觉引导与英文辅助说明。
**音乐：** 原创程序合成，132 BPM，E 小调，鼓组、贝斯、分解和弦与旋律；无语音、无第三方音乐采样。
**状态：** Remotion 源码已实现，成片校验结果见 qa.md。
**说明：** 全程“流程示意 / Illustrated workflow”，不冒充实机录像或性能测试。

## 逐幕视觉引导

### 01 · 0.00–7.40s | 设备自治，协议连接

让设备上的 Agent 交接任务，共享记忆。底层靠的是 AnyLink 协议。

- local 0f：先看两端：手机发出请求，Mac 处理本机文件 / Start with a phone request and a file on the Mac.
- local 40f：任务通过自己的中枢交给另一台设备 / The task travels through your own hub.
- local 90f：同一个中枢，也提供共享记忆 / The same hub also provides shared memory.

### 02 · 7.00–18.00s | 创建一次，路由到目标设备

手机先创建任务，指定目标设备和指令。中枢保存任务并通知对方，同一个幂等键可以避免重复创建。

- local 12f：① 写明目标设备和指令 / Specify the target device and instruction.
- local 110f：② 中枢保存任务：queued / The hub persists the queued task.
- local 180f：③ 通知目标设备，等待 Worker 领取 / Notify the device; its worker claims the task.
- local 250f：④ 相同幂等键，复用同一创建结果 / The same idempotency key reuses the creation result.

### 03 · 17.60–31.40s | 原子领取，本机执行

目标设备原子领取任务，获得本次租约，再用本机工具执行。心跳续租，租约令牌拦截旧执行者；不确定的执行结果会被明确标记。

- local 12f：① 原子领取：多个 Worker 不抢同一行 / An atomic database claim selects the queued task.
- local 110f：② 签发本次 attempt 和 lease_token / Issue an attempt number and lease token.
- local 190f：③ 本机执行，心跳持续续租 / Run local tools and renew the lease with heartbeats.
- local 266f：④ 旧令牌提交更新，会被拒绝 / Reject updates carrying a stale lease token.
- local 336f：⑤ 不确定就标记 unknown；重试有条件 / Represent uncertainty explicitly; retries are conditional.

### 04 · 31.00–42.80s | 事件可续接，结果有回执

进度和结果通过事件回传，断线后按游标补取，完成回执需要确认。文件单独上传，任务里只传附件引用。

- local 12f：① 进度与结果按事件序列回传 / Return progress and results as ordered events.
- local 106f：② 断线后，用游标补取事件 / After reconnecting, resume from an event cursor.
- local 180f：③ 收到完成结果，再确认回执 / Acknowledge receipt of the completed result.
- local 248f：④ 文件走附件通道；任务只保留引用 / Transfer files separately and reference their artifact IDs.

### 05 · 42.40–53.40s | 云端把经历整理成记忆

对话和任务结果，也可以上报到云端记忆。云端整理事件摘要，提取长期事实和偏好，去重合并后保存。

- local 12f：① 对话、任务结果、观察进入云端 / Ingest turns, task outcomes and observations.
- local 106f：② 先形成事件摘要 / First, create an episode summary.
- local 178f：③ 提取长期事实，去重并合并 / Extract durable knowledge, then deduplicate and merge.
- local 250f：④ 保存事件与长期记忆，供之后检索 / Persist episodes and memories for future retrieval.

### 06 · 53.00–67.20s | 按作用域检索，按预算组装

记忆分为全局、设备和 Agent 三层。手机保存的全局偏好，Mac 的新会话可以按需取回，再和相关事件、设备边界一起组装成上下文。

- local 12f：① 三层作用域：global / device / agent / Memory applicability has three scopes.
- local 106f：② 手机保存的全局偏好，Mac 也能检索 / A Mac can retrieve a global preference saved on the phone.
- local 178f：③ 结合关键词、可选向量、近期与重要度 / Rank with keywords, optional vectors, recency and importance.
- local 250f：④ 在 max_chars 预算内选择内容 / Select relevant content within a character budget.
- local 322f：⑤ 事实、事件与设备边界，进入新会话上下文 / Assemble facts, episodes and boundaries into the new context.

### 07 · 66.80–78.00s | 把设备边界带给下一次任务

目标设备做不了的任务，可以返回拒绝和原因。符合规则的结果会形成边界记忆，帮助下一次派发做判断。

- local 12f：① 做不了的任务，返回 declined 和原因 / A device can decline and explain its limitations.
- local 110f：② 符合规则的结果，形成共享边界记忆 / Eligible outcomes become shared boundary memories.
- local 182f：③ 下次检索时，把边界交给 Agent 判断 / Retrieve boundaries to inform the next agent decision.
- local 250f：④ 一次性拒绝，可以跳过长期学习 / One-off refusals can opt out of boundary learning.

### 08 · 77.60–87.40s | AnyLink Agent

AnyLink Agent。开放协议，共享记忆，本机执行。用 SDK 接入你自己的设备。

- local 12f：开放协议 · 云端共享记忆 · 本机自主执行 / Open protocol. Cloud memory. Autonomous local execution.
- local 60f：从仓库里的协议文档与 SDK 开始 / Start with the protocol documentation and SDKs.
- local 180f：自部署中枢；自动记忆需模型；执行设备需在线 / Self-host the hub; configure a memory model; keep workers online.

## 代码依据与表述边界

- **任务创建与幂等：** [server/link.ts](../../../server/link.ts) — taskCreateSchema / createTask；server/db.ts 的 idempotent。相同键与相同请求体复用创建结果；不同请求体冲突。不等同外部副作用 exactly-once。
- **原子领取与租约：** [server/link.ts](../../../server/link.ts) — claimTask 事务中的 FOR UPDATE OF t SKIP LOCKED；attempt、lease_token、heartbeat、reapExpiredLeases。携带不匹配令牌的更新被拒绝；SDK 配合终止本地工作。旧客户端允许省略令牌，不宣称强制覆盖所有客户端。
- **重试与未知结果：** [server/link.ts](../../../server/link.ts) — idempotent=true、配置重试、未过期、未超过执行上限等条件同时满足才重排；其他运行中租约/执行超时可为 unknown。
- **事件与完成回执：** [server/ws-hub.ts](../../../server/ws-hub.ts) — 持久化 edge_events、resume_after_seq、task.receipt_ack；未确认终态回执重连补发。重放事件不等于重新执行任务。
- **附件：** [server/artifacts.ts](../../../server/artifacts.ts) — 附件单独传输与保存，任务 payload 引用 artifact_id；本片不展示虚构吞吐、时延或总是直连。
- **摄入与整理：** [server/memory-brain.ts](../../../server/memory-brain.ts) — ingest、按会话批处理、consolidateRow、LLM create/update/delete、确定性降级；事件与长期事实分别保存到 PostgreSQL。
- **作用域与检索：** [server/memory-brain.ts](../../../server/memory-brain.ts) — assemble 先按 owner/device/agent 适用性过滤，再结合 lexicalScore、可选 embedding/cosine、时间与重要度，组装记忆、边界及近期事件。向量相似度在应用层计算，不声称使用 pgvector 或独立向量数据库。
- **设备边界：** [server/memory-brain.ts](../../../server/memory-brain.ts) — recordTaskOutcome 默认对 declined 学习边界；其他符合规则的结果及 learn_boundary 显式控制同样影响行为。一次性拒绝可 learn_boundary:false；最终派发仍由 Agent 判断。


## 素材与公开范围

- 原创 React/SVG 图形与程序合成 BGM；字体为 Inter / Noto Sans SC，保留 OFL 许可。
- 最终工程没有旁白轨，也不包含先前试制的语音文件。
- 成片通过检查后，将完整 MP4 作为 GitHub 媒体发布附件；README 展示短 GIF 并链接成片；OpenClaw 更新原帖。
