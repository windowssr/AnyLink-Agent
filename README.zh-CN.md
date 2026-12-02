<h1 align="center">AnyLink Agent</h1>

<p align="center">
  <strong>连接手机、电脑和服务器上的 Agent，交接任务，共享长期记忆。</strong>
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/lang-English-0ea5e9?style=flat-square" alt="English" /></a>
  <a href="protocol/README.zh-CN.md"><img src="https://img.shields.io/badge/Protocol-v3.2-22d3ee?style=flat-square" alt="Protocol v3.2" /></a>
  <a href="https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.9.2"><img src="https://img.shields.io/badge/Release-v0.9.2-0284c7?style=flat-square" alt="Release v0.9.2" /></a>
  <a href="https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.10.0-preview.15"><img src="https://img.shields.io/badge/Android-v0.10.0--preview.15-0ea5e9?style=flat-square" alt="Android v0.10.0-preview.15" /></a>
  <a href="sdk-python/README.md"><img src="https://img.shields.io/badge/Python-anylink--agent-3776ab?style=flat-square&logo=python&logoColor=white" alt="Python SDK" /></a>
  <a href="sdk/README.zh-CN.md"><img src="https://img.shields.io/badge/TypeScript-@anylink--agent%2Fsdk-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript SDK" /></a>
  <a href="mcp/README.md"><img src="https://img.shields.io/badge/MCP-@anylink--agent%2Fmcp-10b981?style=flat-square" alt="MCP Server" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="#跨设备协作能做什么">实际用途</a> ·
  <a href="#快速上手">快速上手</a> ·
  <a href="#sdk-与-mcp-接入">SDK / MCP</a> ·
  <a href="#参考客户端与进阶配置">参考客户端</a> ·
  <a href="#整体架构">架构与协议</a>
</p>

---

## 跨设备协作能做什么？

**AnyLink 把同一个人的手机、电脑和服务器上的 Agent 连接起来，让它们互相交接任务，并共享长期记忆。** 每台设备使用自己的工具和权限执行任务；你部署的服务器负责记忆、任务传递和可选的模型 API 转发。

- **在手机上找电脑里的文件。** 例如，向手机 Agent 说“让 `@home-mac` 找一下项目目录里的周报，把文件发到手机”。Mac 在已授权目录中搜索，再把文件传回 Android；也可以附上整理文档的指令，由 Mac 的本地 Agent 处理。
- **把文件交给另一台设备继续处理。** 在 Android 选择附件，可以直接发送到 Mac，或附上“整理这份文档的重点”。Mac 也能把本机文件发回手机。文件传输会先检查接收开关、大小限制和可用空间。
- **在不同设备上使用同一份长期偏好和项目事实。** 在手机上保存的全局记忆，可以在电脑的新会话中检索。手机和电脑各自保留自己的会话与执行状态，Android 本机对话不要求 Mac 在线；聊天仍需要可用的 AnyLink 服务器和模型服务。

想接入自己的脚本、Linux 节点或 Agent 框架，也可以使用 [Python SDK](sdk-python/README.md)、[TypeScript SDK](sdk/README.zh-CN.md) 或 [MCP 适配器](mcp/README.md)。角色形象、桌宠和语音都是参考客户端的可选体验。

**87 秒动画：任务协议与云端共享记忆怎样配合。** 无旁白，通过步骤聚焦、移动卡片与中英文短提示演示任务交接、租约、回执、记忆摄入和检索，配原创动感 BGM。下方是节选，点击观看完整视频。

[![协议实现与云端共享记忆动画节选](docs/media/anylink-explainer/preview.gif)](https://github.com/windowssr/AnyLink-Agent/releases/download/media-explainer-20261203/anylink-explainer-zh-en.mp4)

[完整 MP4 / 下载](https://github.com/windowssr/AnyLink-Agent/releases/tag/media-explainer-20261203) · [Remotion 源码与制作说明](examples/explainer-video/README.md)。画面为流程示意。

## 快速上手

当前项目面向愿意自部署的个人开发者，服务端为单所有者部署。**体验手机与电脑协作，需要一台可访问的 AnyLink 服务器，以及两端在线的 Agent。** 本仓库不提供公共托管服务或共享凭据。

### 已有服务器：连接手机和 Mac

1. **准备连接信息。** 使用自己的 HTTPS 服务器地址，以及服务器配置的登录密码或加入密钥。需要聊天、理解自然语言指令时，服务器还要配置模型提供商。
2. **连接 Mac。** 按 [Mac 安装与配置指南](examples/mac-openclaw/README.md#一首次安装与配置步骤) 准备 Node/OpenClaw 运行时、接入服务器并启动后台服务；示例别名为 `home-mac`。公开 [Mac 0.9.3 安装包](https://github.com/windowssr/AnyLink-Agent/releases/tag/mac-v0.9.3) 适用于 Apple Silicon、macOS 15+，首次打开仍需选择已配置的本地项目目录。
3. **连接 Android。** 安装 [Android preview.15 公开 APK](https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.10.0-preview.15)，填写同一服务器地址和登录密码／加入密钥，点击“验证并连接”。详见 [Android 使用与保活配置](examples/android-native/README.md#四真机使用与后台保活配置)。

**试一次协作：** 在 Mac 已授权的目录里放一个 `hello-anylink.txt`，确认两端在线，再在手机上说“让 `@home-mac` 搜索 `hello-anylink.txt`，把文件发给我”。如果用了其他设备别名，替换指令里的 `home-mac`。检查 Mac 的执行结果和手机里的收件卡片。

### 还没有服务器：先在本地启动中枢

需要 **Node.js 22.12+（推荐 24）、npm 和已启动的 Docker Compose**。以下命令使用 Bash/zsh；PostgreSQL 使用标准镜像，不需要额外数据库扩展。

```bash
git clone https://github.com/windowssr/AnyLink-Agent.git
cd AnyLink-Agent
npm ci
node scripts/init-local.mjs
docker compose --env-file .env -f deploy/compose.local.yaml up -d --wait
npm run build
node --env-file=.env dist/server/index.js
```

打开 `http://127.0.0.1:3180`，使用 `secrets/local-dev-owner-token` 文件里的令牌登录管理台。初始化脚本会生成本机私有配置；已有 `.env` 或本地凭据时会停止，避免覆盖。

**不填模型 Key，也能验证记忆读写和任务传递。** 需要聊天时，在 `.env` 中配置 `DEEPSEEK_API_KEY` 或 `ANYLINK_MODELS_JSON`，然后重启服务。此本地地址只供本机使用；连接真实手机或其他电脑前，按 [自部署指南](docs/open-source/self-hosting.md) 配置可访问的 HTTPS 入口。

<details>
<summary><strong>验证第一个任务：无需模型 Key 的文本反转示例</strong></summary>

以下示例在同一台电脑上启动两个逻辑设备，验证“接入 → 派发 → 执行 → 回执”。它只反转文本，不会读写用户文件或运行系统命令。

保持中枢运行，在第二个终端进入仓库目录并启动内置 Worker，等管理台出现在线的 `Quickstart worker`：

```bash
ANYLINK_BASE_URL=http://127.0.0.1:3180 \
ANYLINK_JOIN_KEY="$(cat secrets/local-dev-join-key)" \
ANYLINK_INSTALL_ID=anylink-quickstart-worker \
ANYLINK_DEVICE_NAME="Quickstart worker" \
ANYLINK_STATE_DIR=data/quickstart-worker \
node sdk/examples/worker.mjs
```

在第三个终端进入同一仓库目录，发送任务：

```bash
node --input-type=module <<'JS'
import fs from 'node:fs';
import { AnyLinkClient } from './sdk/src/client.mjs';

const baseUrl = 'http://127.0.0.1:3180';
const joined = await AnyLinkClient.connect({
  baseUrl, joinKey: fs.readFileSync('secrets/local-dev-join-key', 'utf8').trim(),
  installId: 'anylink-quickstart-sender',
  device: { name: 'Quickstart sender', platform: 'other' },
  agent: { key: 'sender', name: 'Quickstart sender' },
});
const client = new AnyLinkClient({ baseUrl, token: joined.token });
const task = await client.invoke({
  target: { device_name: 'Quickstart worker' },
  capability: 'text.reverse', input: { text: 'AnyLink' },
});
const done = await client.waitForTask(task.id);
console.log(done.state, done.result?.output?.text);
JS
```

预期输出：`succeeded kniLynA`。管理台也能看到两个逻辑设备和对应任务。完成后在 Worker 终端按 Ctrl+C 停止；跨真实设备运行时，使用可访问的 HTTPS 地址和各设备自己的身份、日志目录。

</details>

**继续接入自己的工具：** [SDK 与 MCP 示例](#sdk-与-mcp-接入) · [Mac 指南](examples/mac-openclaw/README.md) · [Android 指南](examples/android-native/README.md) · [部署与运维](docs/open-source/self-hosting.md)

---

## 整体架构

<p align="center">
  <img src="docs/assets/architecture.svg" alt="AnyLink Protocol v3 Architecture" width="100%" />
</p>

### 本地执行、共享记忆与设备边界

每台边缘设备**不需要关心其他设备有什么能力**，只需要管好自己所在的本地环境和安全策略：

<p align="center">
  <img src="docs/assets/boundary-learning.svg" alt="Capability-free invocation and automatic boundary learning" width="100%" />
</p>

- **快捷登录密码（`ANYLINK_LOGIN_PASSWORD`）**：面向普通用户，服务端可选配置一个好记的预设密码（至少 6 位）；在手机端、电脑端或 Web 管理后台直接输入服务器地址和该密码即可一键连接，云端自动签发高熵加密设备令牌（密码不落盘）。
- **唯一短别名（`device_slug`）**：即使你有两台同名的 Mac，也能用 `@home-mac`、`@office-mac` 精确寻址；同名歧义自动返回 `409 AMBIGUOUS_TARGET_DEVICE` 并提示候选别名。
- **去抖动 + 闲聊过滤 + 崩溃恢复**：连续对话按会话窗口（默认 15 秒 / 6 轮）合并为**单次**云端记忆整理调用，短闲聊（“好的 / 你好 / 嗯”）直接跳过 0 消耗；跨设备拒绝/失败边界立即落盘学习，服务端重启自动恢复待处理批次并按 Owner 串行化防止竞态。

### Protocol v3.2 任务状态机与弱网 / 多 Agent 可靠性架构

面向真实公网、Wi-Fi/4G 切换、笔记本休眠与多 Agent 协作场景，Protocol v3.2 补齐了端到端网络韧性与协作原语：

<p align="center">
  <img src="docs/assets/protocol-v3.2-state-machine.png" alt="AnyLink Protocol v3.2 任务状态机" width="100%" />
</p>

- **弱网加固的 WebSocket 实时总线**：应用层双向心跳与僵尸连接剔除、慢消费者背压保护、单调递增 `edge_events` 事件序列游标（`resume_after_seq` 断线续传零丢帧），以及回执送达确认（`task.receipt_ack` / `POST /edge/v1/tasks/:id/ack`），未确认的跨设备回执在重连后自动补发。
- **防脑裂 Fencing Token 与可靠超时回报**：每次原子 `claim` 签发递增 `attempt` 与随机 `lease_token`，失联复活的旧 Worker 回传会被 `409 LEASE_FENCED` 拦截；声明 `idempotent: true` 的只读任务租约超时可自动安全重试，带副作用任务绝不盲目重跑；统一 Reaper 主动推送排队过期（`expired`）、等待追问/审批超时与硬执行超时（`execution_timeout_seconds`）。
- **队列治理与循环调用防护**：支持任务优先级 `priority`（0–10）、要求在线快速失败 `require_online`（`409 TARGET_OFFLINE`）、资源级并发互斥键 `concurrency_key`、队列水位限流（`429 QUEUE_FULL`），以及 `trace_id` / `parent_task_id` / `call_depth` 防无限互相调用（`409 CALL_DEPTH_EXCEEDED`）。
- **人机协同挂起与大附件流式直传**：Worker 可通过 `/suspend` 挂起为 `awaiting_input`（追问）或 `awaiting_approval`（高危审批）并暂停租约扣减，主人回复 `/reply` 后无缝恢复；视频、文档、压缩包等大文件通过 `POST/GET /edge/v1/artifacts` 零内存流式直传与独立磁盘卷存储（SHA-256 校验、默认单文件 200 MiB / 总配额 2 GiB，可调至 1 GiB、到期自动清理）。
- **SSE 断线脱钩续接与离线 Outbox**：对话流携带 `X-AnyLink-Detach-On-Disconnect: on` 后，即使手机切网断开，云端也会继续跑完生成并缓存快照，重连通过 `GET /model/v1/requests/:id` 补拉完整结果；离线产生的记忆先入本地 Outbox 队列，恢复联网自动补发。

---

## SDK 与 MCP 接入

先启动自己的中枢，准备服务器地址与加入密钥；以下示例用于接入已有的脚本或 Agent。自然语言任务由接收端的执行引擎处理，SDK 本身只负责通信。

### Python：脚本、Linux 节点与自定义 Agent

设置 `ANYLINK_BASE_URL` 和 `ANYLINK_JOIN_KEY` 后运行。下面的回调演示接单、上报进度和返回文本；实际工具操作需要接入你自己的 `handle` 实现。完整用法见 [Python SDK](sdk-python/README.md)。

```bash
pip install anylink-agent   # 或本地源码安装：uv pip install -e ./sdk-python
```

```python
import asyncio, os
from anylink import AnyLinkAgent, AnyLinkClient, TaskContext, TaskDeclined

async def main():
    joined = await AnyLinkClient.connect(
        base_url=os.environ["ANYLINK_BASE_URL"], join_key=os.environ["ANYLINK_JOIN_KEY"],
        install_id="gpu-server-01", device_name="GPU 服务器", device_slug="gpu-box",
        platform="linux", agent_key="worker", agent_name="GPU Agent",
    )
    async with AnyLinkClient(os.environ["ANYLINK_BASE_URL"], joined["token"]) as client:
        # 1. 拉取跨设备共享记忆与设备边界
        mem = await client.assemble_memory(query="最近在跑哪个训练任务？")
        # 2. 调云端多模型网关（可选开启自动共享记忆）
        reply = await client.chat_completions(model="default", messages=[{"role": "user", "content": "总结进度"}], auto_memory=True)
        # 3. WebSocket 实时接单：只需管好本机环境，做不到直接 TaskDeclined
        agent = AnyLinkAgent(client, journal_path="./private-state/journal.jsonl")

        @agent.on_invoke
        async def handle(task: dict, ctx: TaskContext):
            if "微信" in (task.get("instruction") or ""):
                raise TaskDeclined("UNSUPPORTED", "Linux 服务器没有微信")
            await ctx.report_progress(stage="working", message="示例处理器已接单", percent=50)
            return {"reply": f"收到指令：{task['instruction']}"}

        await agent.run()

asyncio.run(main())
```

### TypeScript：接入现有 Node.js 项目

在你的项目中运行 `npm install /absolute/path/to/AnyLink-Agent/sdk`，使用仓库内的 SDK。下面的 `gpu-box` 需要已经接入并运行自己的任务处理器。

```js
import { AnyLinkClient } from '@anylink-agent/sdk';

const joined = await AnyLinkClient.connect({
  baseUrl: process.env.ANYLINK_BASE_URL, joinKey: process.env.ANYLINK_JOIN_KEY,
  installId: 'home-mac-01',
  device: { name: 'MacBook Pro', slug: 'home-mac', platform: 'macos' },
  agent: { key: 'desktop', name: 'Mac Agent' },
});
const client = new AnyLinkClient({ baseUrl: process.env.ANYLINK_BASE_URL, token: joined.token });

// 直接按唯一短别名向另一台设备发任务并实时等待完成
const task = await client.invoke({ target: { device_slug: 'gpu-box' }, instruction: '查看当前显存占用' });
const done = await client.waitForTask(task.id);
```

### MCP：让现有助手检索记忆、派发任务

把 [mcp/bin/anylink-mcp.mjs](mcp/bin/anylink-mcp.mjs) 配进支持 MCP 的客户端，填入已签发的设备令牌，即可检索／保存共享记忆并向已连接的设备派发任务。目标设备仍需自己的 Worker；此适配器不会把当前桌面会话变成远程执行端。

```json
{
  "mcpServers": {
    "anylink": {
      "command": "node",
      "args": ["/path/to/anylink-agent/mcp/bin/anylink-mcp.mjs"],
      "env": {
        "ANYLINK_BASE_URL": "https://your-anylink-server.example",
        "ANYLINK_TOKEN": "ak_..."
      }
    }
  }
}
```

---

## 参考客户端与进阶配置

[Mac 配置指南](examples/mac-openclaw/README.md) · [Android 配置指南](examples/android-native/README.md) · [客户端接入边界](docs/open-source/clients.md)

<details>
<summary>展开客户端特性、文件传输限制与运维说明</summary>

AnyLink 的核心价值是**中立、通用的个人 Agent 互联协议（Protocol v3）与云端中枢/SDK**。为了方便直接体验，仓库在 [`examples/`](examples/README.md) 目录下额外隔离提供了两款以深海蓝白鲸鱼娘「大肥鱼」为交互卖点的完整展示客户端（核心协议层与角色完全解耦，二次开发可完全不引入 `examples/`）：

1. **电脑端（Mac + OpenClaw 后台常驻 Agent）** — 详见配置文档：[`examples/mac-openclaw/README.md`](examples/mac-openclaw/README.md)
   - **Mac 桌面端 0.9.3（`mac-v0.9.3`）**：[GitHub 下载](https://github.com/windowssr/AnyLink-Agent/releases/tag/mac-v0.9.3) · [Gitee 下载](https://gitee.com/windowssr/anylink-agent/releases/tag/mac-v0.9.3)。包含 Peekaboo 就绪检查及自动恢复修复；公开安装包适用于 Apple Silicon、macOS 15+，使用已配置的本地项目与运行时。[发布与升级说明](docs/open-source/release-mac-v0.9.3.md)。
   - 基于 OpenClaw + Protocol v3.2 插件与并发 WebSocket Worker（`maxConcurrency=2`），支持直连公网 HTTPS（无需常驻 SSH 隧道），由 macOS LaunchAgent 后台常驻运行，支持云端记忆同步、`anylink_invoke` / `anylink_task_reply`、**跨设备双向大文件互传**（`anylink_file_send` / `file.deliver`，默认保存至 `~/Downloads/AnyLink/`）、默认白名单安全沙箱或 `--full-access` 全权限模式（启动时自动清理历史 `OUTSIDE_ROOT` 陈旧边界记忆）、Peekaboo 电脑操控（自动禁用 App Nap 并优先启动独立官方签名 `Peekaboo.app`，避免重编 `AnyLink.app` 导致录屏权限失效）、可选桌面 Live2D 桌宠与本地语音。
2. **手机端（Android 原生独立 Agent）** — 详见配置文档：[`examples/android-native/README.md`](examples/android-native/README.md)
   - 手机本地运行完整对话循环与 SQLite 幂等账本，**不依赖 Mac 在线**；全新「深海玻璃陪伴」视觉设计：全屏无遮挡 Live2D 舞台（纯 ASCII 模型资产路径 + 无遮挡 WebView 渲染 +「保活」内实时引擎状态诊断与一键重载）+ 陪伴/阅读双视图切换 + **原生 Compose Markdown 渲染**（标题、加粗、行内/多行代码块、列表、引用、表格、可点链接）+ v3.2 高危审批/追问交互卡片 + 预设密码一键登录 + 后台保活与高优先级主动消息弹窗通知；
   - **双向跨设备操控**：与 Mac 完全对等，收到来自电脑的 `agent.invoke` 后直接调用手机无障碍工具（打开 App、看屏、点击、输入、滚动等）实际执行并实时汇报进度（可在「保活」页一键开关远程操控权限）；
   - **本地离线、系统与可选云端语音识别**：在「保活 → 本地离线识别」下载约 199 MiB 的中英模型，逐文件校验 SHA-256；本地转文字无需云端 ASR 密钥。自动模式优先使用已安装的本地模型，也可手动选择系统识别；识别后的文字仍按正常流程交给服务器处理。
   - **电话式对话与语音插话**：接通/挂断音效、静音、挂断、系统确认的听筒/外放切换及随实际播放同步的口型和动作。preview.15 在本地识别模式下，通过语音检测、设备回声消除／降噪和转写确认插话；保留点人物打断。外放、耳机及旁人讲话干扰仍需扩大验证。
   - **阿里云 Momo 播报与同步字幕**：服务器配置百炼 Key 后，优先使用茉兔 Momo（默认 1.12 倍语速），preview.15 使用整轮连续文本合成和单个 PCM 音频流／播放器；兼容旧网关的逐句 PCM、WAV／MP3，原微软神经语音和手机系统 TTS 继续兜底。普通聊天按原句提前播报，陪伴/通话字幕跟随实际播放，展开阅读可随时查看全文。配置见 [Android README](examples/android-native/README.md#云端-momo-配置仅服务器)。密钥仅保存在服务器，本地离线识别继续保留。
   - **Android v0.10.0-preview.15**：[公开 APK 与发布说明](https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.10.0-preview.15)。新增本地语音插话与整轮连续 Momo 合成／播放，保留语音兜底、通话通知延后、本地识别、文件预览和人物显示修复。新连续合成能力需要配套服务器更新。**本次修改 Android App 及配套服务器语音网关**；服务端包版本号仍为 v0.9.2，SDK、MCP 和 Mac 客户端没有修改。公开 APK 使用原创 SVG 形象；含授权 Live2D 模型/Core 的私有 APK 仅保留本地。
   - **跨设备双向传文件**（200 MiB 流式读写、事前能力/容量协商、大文件确认弹窗与收件卡片）+ **手机 Agent 默认 100 步执行上限**（`50 / 100 / 200 / 不限`、循环内自动裁剪旧屏幕与一键「继续执行」）+ 离线 Outbox / SSE 断线续接。

### 跨设备双向文件互传、能力协商与上传上限配置

边缘设备之间通过云端临时附件中转（`/edge/v1/artifacts`）+ `file.deliver` 跨设备任务实现**全链路 O(1) 内存流式传输**（边传边算 SHA-256 校验，云端独立磁盘卷落盘，到期自动清理），并内置 **Protocol v3.2 文件接收能力与容量事前协商（`file_policy`）**：

- **事前协商防浪费流量（Pre-flight）**：
  - `GET /edge/v1/protocol` 动态下发云端当前真实 `limits`（`artifact_max_bytes` / `artifact_quota_bytes` / `artifact_default_ttl_seconds`），各端不再依赖硬编码。
  - 每个边缘 Agent 通过 `POST /edge/v1/link/capabilities` 或 `PATCH /edge/v1/agent/profile` 声明结构化 `file_policy`（`accepts_files`、`max_file_bytes`、`confirm_over_bytes`、`available_bytes`、`allowed_mime_prefixes`），并在 `GET /edge/v1/directory` 公开。
  - **上传前预检 + 服务端兜底拦截**：发送方与云端在上传/派发前即核对对方是否允许收文件、单文件接收上限与剩余磁盘空间，不满足时直接返回明确错误提示（`TARGET_FILE_RECEIVE_DISABLED` / `TARGET_FILE_TOO_LARGE` / `TARGET_INSUFFICIENT_STORAGE` / `TARGET_FILE_TYPE_NOT_ALLOWED`），**不白白浪费上传流量**；因单次文件过大、空间不足或主人拒收导致的 `declined` 显式标记 `learn_boundary: false`，绝不污染云端能力边界记忆。
- **手机 → 电脑**：在 Android 对话框左下角点附件按钮选文件（支持文档、图片、音视频、压缩包等）；**留空附言点「发文件」**直接事前校验并零延迟传给在线 Mac 保存到 `~/Downloads/AnyLink/`；也可**附加文字指令**（如"帮我整理这份 PDF 的重点"），手机上传后自动带 `artifact_id` 派发给电脑处理。
- **电脑 → 手机（含大文件确认弹窗）**：在 Mac 或手机对话中直接让大肥鱼发送本机文件（如"把桌面的周报发到我手机"），Mac 预检通过后调用 `anylink_file_send` 流式上传并派发 `file.deliver`；手机端下载前先校验本机开关、上限与剩余存储空间——若文件超过手机设置的**大文件确认阈值（默认 50 MB）**，会先弹出高优先级横幅通知与聊天确认卡片，等主人点头后再开始流式下载（防止流量环境下偷跑大文件）；完成后写入 `下载/AnyLink/` 并生成带「打开文件 / 分享」按钮的文件卡片。
- **手机端可视化策略开关**：在手机右上角 **「保活」→「跨设备接收文件策略」** 中可一键开关是否允许接收文件、切换单文件最大接收上限（`50 MB / 200 MB / 500 MB / 1 GB`）与大文件弹窗确认阈值（`不弹窗 / 20 MB / 50 MB / 100 MB`），修改后实时同步到云端目录。
- **SDK / 服务器脚本节点**：使用 `@anylink-agent/sdk` 的 `client.checkFileTransferTarget(...)`、`client.uploadArtifact(...)` / `client.downloadArtifactToFile(...)` 或 `AnyLinkWorker({ filePolicy })`。

#### 上传上限与配额在哪里修改？

| 位置 | 配置项 | 默认值 | 可调范围 / 说明 |
| :--- | :--- | :--- | :--- |
| **云端服务端**（本地 `.env` 或服务器 `/opt/anylink-agent/secrets/app.env`） | `ANYLINK_ARTIFACT_MAX_BYTES` | `209715200`（**200 MiB**） | 单文件上传上限，最高支持 `1073741824`（**1 GiB**） |
| **云端服务端**（同上） | `ANYLINK_ARTIFACT_QUOTA_BYTES` | `2147483648`（**2 GiB**） | 单 Owner 未过期附件总配额，最高支持 `21474836480`（**20 GiB**） |
| **云端服务端**（同上） | `ANYLINK_ARTIFACT_TTL_SECONDS` | `3600`（1 小时） | 临时附件保留时长（`60`–`86400` 秒），过期自动删除磁盘文件 |
| **云端服务端**（`deploy/compose.yaml`） | `ANYLINK_ARTIFACT_DIR` | `/data/artifacts` | 容器内附件落盘目录（生产环境默认挂载宿主机 `/opt/anylink-agent/data/artifacts`） |
| **云端服务端**（可选，同上 `app.env`） | `ANYLINK_MAX_AGENT_RPM` | `60` | 单 Agent 每分钟模型请求限速（最高 `600`），重度多步控屏时可按需调大 |
| **云端服务端**（可选，同上 `app.env`） | `ANYLINK_ASR_BASE_URL` / `ANYLINK_ASR_API_KEY` / `ANYLINK_ASR_MODEL` | 未启用（默认模型 `FunAudioLLM/SenseVoiceSmall`） | 启用 `POST /model/v1/audio/transcriptions` 云端语音转文字，兼容硅基流动、Groq/OpenAI Whisper 或本地 Whisper，让无 GMS 国产手机也能直接语音输入与实时通话 |
| **Mac 端客户端安全阀** | `MAX_ARTIFACT_BYTES` | `200 MiB` | 若服务端调大超过 200 MiB，同步修改 [`examples/mac-openclaw/plugin/index.mjs`](examples/mac-openclaw/plugin/index.mjs) |
| **Android 端客户端安全阀** | `AnyLinkFiles.MAX_BYTES` | `200 MiB` | 若服务端调大超过 200 MiB，同步修改 [`examples/android-native/overlay/.../AnyLinkFiles.kt`](examples/android-native/overlay/app/src/main/java/ai/openclaw/app/anylink/AnyLinkFiles.kt) 并重新打包 APK |

> 修改服务器 `/opt/anylink-agent/secrets/app.env` 后重启容器生效（例如 `docker compose -f /opt/anylink-agent/current/compose.yaml --env-file /opt/anylink-agent/current/release.env up -d --force-recreate app`）；如前面有自定义 Nginx 反向代理，请同时确保 `client_max_body_size` 不小于该值（项目内置的 Caddy 网关默认不设体积上限）。

### Mac 端常用控制小技巧

- **看实时后台日志**：`tail -f data/mac/logs/service.log`
- **电脑端打开对话界面**：浏览器访问 `http://127.0.0.1:18791/openclaw/`
- **查看云端管理后台**（记忆大脑、跨设备任务记录、设备在线状态）：浏览器访问 `http://127.0.0.1:3181/`（使用预设登录密码 `ANYLINK_LOGIN_PASSWORD` 或 `OWNER_TOKEN` 登录）
- **临时暂停 / 恢复后台服务**：
  - 暂停：`launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.anylink.openclaw.plist`
  - 恢复：`launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.anylink.openclaw.plist`
  - 重启：`launchctl kickstart -k gui/$(id -u)/com.anylink.openclaw`

### 区分项目里的密钥与登录密码（避免填混）

| 密钥 / 密码 | 存放位置 | 用途 |
| :--- | :--- | :--- |
| **登录密码（推荐，可选）** | 服务器 `app.env` / `.env` (`ANYLINK_LOGIN_PASSWORD`，≥6 位) | **普通用户最简方式**：手机端、电脑端一键接入，以及登录云端管理后台 `127.0.0.1:3181/` |
| **Gateway Token** | 本地 `secrets/mac-gateway-token` | 登录本机电脑端 OpenClaw 网页 `127.0.0.1:18791/openclaw/` |
| **Owner Token** | 服务器 `/opt/anylink-agent/secrets/app.env` (`OWNER_TOKEN`) | 登录云端管理后台 `127.0.0.1:3181/`（管理员长随机令牌） |
| **Join Key** | 本地 `secrets/ywc-join-key`（同服务器 `ANYLINK_JOIN_KEY`） | 手机、其他电脑或 SDK 接入云端网络时的长随机「加入密钥」 |
| **Device Token (`ak_...`)** | 本地 `secrets/mac-connection.json` / 手机 Keystore 加密库 | 单个设备 Agent 自动认证云端用，连接成功后自动签发保存，平时无需手动填写 |

<p align="center">
  <img src="docs/assets/android-public.jpg" alt="公开版原创占位形象预览" width="42%" />
  <img src="docs/assets/android-optional-character.jpg" alt="自行配置可选第三方大肥鱼角色预览（公开包不含）" width="42%" />
</p>

<p align="center">
  <sub>左：公开版原创占位形象；右：本地自行配置第三方角色预览（两图均为桌面浏览器构图预览，非真机截图）。<br/>
  公开仓库与发布包<strong>不包含</strong>第三方 Live2D 模型、纹理与 Cubism Core；DeepSeek-chan 原画/拆分：神宫凉子，Live2D：霓虹猫_NeonNeko，详见 <a href="THIRD_PARTY_NOTICES.md">THIRD_PARTY_NOTICES.md</a>。</sub>
</p>

</details>

---

## 仓库结构与路线图

```text
├── protocol/           # 核心：Protocol v3 规范文档与自动生成的 OpenAPI 3.1 契约
├── server/             # 核心：云端中枢（记忆大脑 + 多模型网关 + WebSocket 实时总线 + 管理台 API）
├── sdk/                # 核心：@anylink-agent/sdk — 零依赖 TypeScript/JS SDK (npm)
├── sdk-python/         # 核心：anylink-agent — Python 异步 SDK 与装饰器边缘节点 (PyPI)
├── mcp/                # 核心：@anylink-agent/mcp — Claude Code / Cursor / Codex MCP 适配器
├── web/                # 核心：云端管理后台（React + Vite）
└── examples/           # 隔离的配套展示实例（与核心协议零耦合）
    ├── mac-openclaw/   # 参考展示：Mac OpenClaw 后台 Agent、文件/全权限工具与桌面伴侣（含独立 README）
    ├── android-native/ # 参考展示：Android 原生大肥鱼客户端、独立对话流与后台保活（含独立 README）
    └── persona/        # 可选共享人设模板（核心协议完全中立）
```

- [x] **第一阶段**：Protocol v3.0 规范、云端记忆大脑（混合检索 + 去抖批整理 + 边界自动学习）、多模型网关与 1A 自动记忆、WebSocket 实时总线与租约回收、设备唯一短别名 `slug`、Python SDK、TypeScript SDK、MCP Server。
- [x] **第二阶段**：Mac OpenClaw 插件与 Worker 及 Android 原生大肥鱼客户端全面迁移至 Protocol v3，完成 `examples/` 彻底隔离与预设密码快捷接入。
- [x] **第三阶段（`v0.9.0` / Protocol v3.2）**：弱网与多 Agent 全链路可靠性升级——WS 僵尸连接剔除、事件序列游标续传、回执送达 ACK、Fencing Token 防脑裂、队列治理与递归深度防护、人机协同挂起（`awaiting_input` / `awaiting_approval`）、二进制大附件直传、SSE 断线脱钩续接、离线 Outbox、Mac 全权限陈旧边界自愈、Android 深海玻璃重设计与 Live2D 渲染根因修复，以及贴合「蓝色大肥鱼」人设的语音播报。
- [x] **Python SDK 分发**：`anylink-agent` 已在 PyPI 提供，使用独立的 SDK 版本与 Trusted Publishing 流程。
- [ ] **后续生态接入**：发布 TypeScript SDK 与 MCP 至 npm，以及更多生态框架适配器（LangGraph / CrewAI / AutoGen）。

---

## 开源与安全

- 本项目原创代码与文档采用 [MIT License](LICENSE)，详见 [SECURITY.md](SECURITY.md) 与 [CONTRIBUTING.md](CONTRIBUTING.md)。
- 代码同步托管于 [GitHub](https://github.com/windowssr/AnyLink-Agent) 与 [Gitee](https://gitee.com/windowssr/anylink-agent)。如果这套「云端记忆大脑 + 边缘自治」的个人 Agent 网络思路对你有启发，欢迎点个 **Star** 或提交适配器 PR！
