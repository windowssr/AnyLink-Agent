# Video Design — 协议实现与云端共享记忆

**修订状态：** 保留深蓝/青色视觉方向。源码位于 examples/explainer-video。
**规格：** 横屏 1920 × 1080，30 fps，87.40 秒 / 2622 帧，8 幕。

## Visual Identity

- 配色：深蓝 `#071521`、青色 `#22D3EE`、浅色执行工作区 `#F1F6F8`、主文字 `#F0F9FF`、辅助文字 `#9AB0BF`。青色只表示当前流转的任务或被选中的知识，浅色表示进入本机执行近景。
- 字体：成片 Inter + Noto Sans SC（公开许可版本）；分镜用本机字体仅作构图审阅，不复制系统字体文件。主标题 100px 左右，API/代码 34–46px，中文视觉短提示 40–44px，英文辅助字幕 32–36px。
- 核心隐喻：同一任务信封从创建走到回执，随后任务结果成为记忆管线的一项输入。记忆以可检索、有作用域的事实卡表示。
- 叙事：连接设备 → 创建 → 领取/租约 → 事件/回执 → 云端摄入/整理 → 检索/组装 → 边界学习 → SDK 入口。
- 固定运动语言：带轻微弹性的短程入场，4 帧左右的错峰；任务/事实沿路径移动；状态以描边与文字更新。退场约 10 帧，快于入场。
- 每幕五层：低对比背景网格/光域 → 设备与存储图形 → 字段/标签/字幕 → 克制色彩统一 → 轻颗粒与暗角。静态阅读段仍有背景或状态呼吸。
- 安全区：四边至少 96px，关键图形止于 y=850；双语字幕放底部独立区域。全程“流程示意 / Illustrated workflow”。不展示虚构日志、速度或强一致保证。
- 音频：无旁白，使用原创程序合成的 132 BPM 动感电子 BGM（鼓组、贝斯、分解和弦与旋律）；轻提示音辅助交接与落盘。

## 用户重点与实现依据

协议实现占前四幕；云端共享记忆占第五至七幕，包含摄入、存储、作用域、混合检索、上下文预算以及边界学习。源码依据和功能条件见 [脚本](script-anylink.md)。本片解释当前实现，不扩展到未实现的公共多租户、离线云记忆或 exactly-once 副作用执行。

## 0.00–7.40s | 设备自治，协议连接

**Backgrounds & Tints:** 深蓝网络全景；低对比网格与缓慢光域。手机、Hub、Mac 构成稳定的三点空间关系。

**Motion Graphics & Typography:** 首秒手机进入，任务信封沿链路移动；随后云端记忆标记从 Hub 下方展开。标题“设备自治，协议连接”，用实际请求气泡给术语提供上下文。设备、任务与记忆依次出现，青色只跟随当前正在解释的链路。

**Transitions & Pacing:** 手机与 Mac 保持轻微呼吸；结束时信封对齐下一幕任务 JSON。12 帧 fade 将视线从设备全景带入消息近景。

**Editorial Thinking/Intent:** 直接给出本片的两条技术主线，让开发者知道协议协调什么，以及执行位于何处。保留一个日常请求，降低抽象概念的进入门槛。


## 7.00–18.00s | 创建一次，路由到目标设备

**Backgrounds & Tints:** 同一深蓝环境，左侧 1030px 消息信封，右侧上下分布云端队列与目标设备。

**Motion Graphics & Typography:** 36px 以上关键字段只展示真实 taskCreateSchema 接受的 target.device_slug 与 instruction；下方 Idempotency-Key。先建立信封，再写入 queued 队列，再发出 task.available 通知。最后同键重投的信封回到同一个任务标记。

**Transitions & Pacing:** 每个动作组间有短阅读停顿；静态期任务状态光点微动。12 帧向左 slide 到执行近景，进入场景的主要内容从本地第 12 帧后再展开。

**Editorial Thinking/Intent:** 区分任务创建、云端保存和设备领取。幂等键的作用局限在创建层，画面不把去重解释为一次且仅一次的外部执行。


## 17.60–31.40s | 原子领取，本机执行

**Backgrounds & Tints:** 全片唯一浅色近景，像进入本机工作区；深色文字、低对比网格和纸感。

**Motion Graphics & Typography:** 两栏展示原子领取和本机工具；FOR UPDATE · SKIP LOCKED 以 34–36px 显示，再发放 attempt + lease_token，心跳按节奏续租。过期令牌被 409 LEASE_FENCED 挡回，不绘制成远程强制停止任意工具。下方独立条解释 unknown 与有条件自动重试。

**Transitions & Pacing:** 分领取、执行、续租、旧令牌、未知结果五拍。12 帧 fade 回深蓝事件链路；重试提示在离场前仍可读。

**Editorial Thinking/Intent:** 用视觉节奏变化强调协议的工程价值：可追踪状态、协作式租约和诚实的未知结果。宿主执行权限仍由本机负责。


## 31.00–42.80s | 事件可续接，结果有回执

**Backgrounds & Tints:** 恢复深蓝的 Worker—Hub—Sender 全景；下方保留独立的附件传输条。

**Motion Graphics & Typography:** task.progress、task.completed 事件按 seq 依次推进；一次短断线后 resume_after_seq 补取事件。Sender 发回 task.receipt_ack 后终态标记确认。随后文件图标沿附件通道移动，任务内只留下 artifact_id。

**Transitions & Pacing:** 每次新状态入场错开 4 帧；回执和附件分别解释，避免同时点亮所有箭头。12 帧 fade 用 task outcome 便笺连到下一幕摄入入口。

**Editorial Thinking/Intent:** 把事件投递与任务执行分清，再用完成回执和附件引用说明协议返回的实际结果。游标重放不会在画面中触发第二次工具执行。


## 42.40–53.40s | 云端把经历整理成记忆

**Backgrounds & Tints:** 深蓝三段管线：设备事件 → Cloud Memory Brain → PostgreSQL。记忆提取仍发生在用户部署的云端。

**Motion Graphics & Typography:** 对话轮次、任务结果、观察记录按顺序进入 memory/ingest；经历先成事件摘要，再从中抽出事实和偏好，重复便笺合并，写入 memories。屏幕明确“自动提取需配置模型”，未配置时只展示确定性摘要/显式记忆能力。

**Transitions & Pacing:** 事件有轻微排队运动，合并只演示一组，给读者看清结果。12 帧 slide 延续数据向右流动，进入可检索的三层记忆。

**Editorial Thinking/Intent:** 让云端共享记忆成为片中可理解的实现链路。事件保存、摘要与长期事实不是同一个层次，画面分别承载。


## 53.00–67.20s | 按作用域检索，按预算组装

**Backgrounds & Tints:** 深蓝低密度版面，三层作用域在上、assemble 入口居中、检索与上下文输出在下。

**Motion Graphics & Typography:** global/device/agent 三张卡按 4 帧错开；手机保存的全局偏好“周报用中文，结论放在前面”在 global 卡点亮。Mac 的新会话发起 memory/assemble，关键词、可选向量、近期程度与重要度依次进入排序器，再在 max_chars 预算内输出 summary_text。相关事件与边界在最后加入上下文。

**Transitions & Pacing:** 14.2 秒场景中每 2–3 秒引入一个新步骤。标题与 API 保持可读，记忆卡呼吸。12 帧 fade 到设备边界例子。

**Editorial Thinking/Intent:** 这是共享记忆主场景。先说明适用范围，再说明怎样查找和怎样送给模型；各设备会话保持独立，不画成聊天记录整段同步。


## 66.80–78.00s | 把设备边界带给下一次任务

**Backgrounds & Tints:** 深蓝三段链路，设备拒绝、云端边界记忆、下一次上下文分别占一栏。拒绝采用中性颜色，青色只强调新增知识。

**Motion Graphics & Typography:** 设备返回 declined 和工具/权限原因；云端形成 kind:boundary、scope:global 的记录，带目标设备标记。下次 assemble 将边界加入上下文，Agent 根据当前情况判断是否派发。learn_boundary:false 在最后单独出现，说明一次性拒绝可以跳过长期学习。

**Transitions & Pacing:** 拒绝、记录、检索、判断四拍。12 帧 fade 清掉三栏，保留一条青色路径化为片尾下划线。

**Editorial Thinking/Intent:** 把任务协议与共享记忆连接起来，展示失败信息如何成为下次协作的依据。边界是上下文知识，不是假装存在云端硬路由阻断或永远正确的能力清单。


## 77.60–87.40s | AnyLink Agent

**Backgrounds & Tints:** 深蓝视觉留白，仅有慢光域、颗粒与暗角；设备和管线全部退出。

**Motion Graphics & Typography:** AnyLink Agent、开放协议/云端记忆/本机执行、完整仓库地址按顺序入场。下方 Protocol v3.2 / OpenAPI 与 Python/TypeScript/MCP；最后呈现自部署、自动记忆需模型、执行设备需在线。网址 49px，关键标签不低于 32px。

**Transitions & Pacing:** 地址出现后不再引入架构概念。背景微动与一条柔和结束提示音覆盖阅读段；不留黑尾，BGM 自然淡出。

**Editorial Thinking/Intent:** 开发者看完应能判断接入层次与试用条件，并知道到哪里阅读协议和 SDK。片尾把注意力集中到下一步入口。

## 审阅资料

- [八幕分镜图](storyboard.png) / [SVG 源图](storyboard.svg)
- [视觉脚本与源码依据](script-anylink.md)
- [帧级节奏表](frame-timing-anylink.md)
- [结构化内容](scenes.json)

Remotion 实现已完成；成片检查通过后同步 GitHub 和已发布 OpenClaw 帖子。

## 最终视觉引导修订

用户要求通过动画讲解、无旁白，配激情动感 BGM。已增加 32 个短提示与焦点、当前步骤编号、场景进度线，任务/租约/事件/偏好/边界卡沿路径移动。片尾移除进度线，避免干扰品牌阅读。所有静态强调改为当前步骤的聚焦描边；详细坐标与时间来自 src/guides.json。
