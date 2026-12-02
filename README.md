<h1 align="center">AnyLink Agent</h1>

<p align="center">
  <strong>Connect the agents on your phone, computer, and server. Hand off work and share memory.</strong>
</p>

<p align="center">
  <a href="README.zh-CN.md"><img src="https://img.shields.io/badge/lang-简体中文-0ea5e9?style=flat-square" alt="简体中文" /></a>
  <a href="protocol/README.md"><img src="https://img.shields.io/badge/Protocol-v3.2-22d3ee?style=flat-square" alt="Protocol v3.2" /></a>
  <a href="https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.9.2"><img src="https://img.shields.io/badge/Release-v0.9.2-0284c7?style=flat-square" alt="Release v0.9.2" /></a>
  <a href="https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.10.0-preview.15"><img src="https://img.shields.io/badge/Android-v0.10.0--preview.15-0ea5e9?style=flat-square" alt="Android v0.10.0-preview.15" /></a>
  <a href="sdk-python/README.md"><img src="https://img.shields.io/badge/Python-anylink--agent-3776ab?style=flat-square&logo=python&logoColor=white" alt="Python SDK" /></a>
  <a href="sdk/README.md"><img src="https://img.shields.io/badge/TypeScript-@anylink--agent%2Fsdk-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript SDK" /></a>
  <a href="mcp/README.md"><img src="https://img.shields.io/badge/MCP-@anylink--agent%2Fmcp-10b981?style=flat-square" alt="MCP Server" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="#what-can-you-do-with-it">Use cases</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#sdk-and-mcp-integration">SDK / MCP</a> ·
  <a href="#reference-clients-and-advanced-configuration">Clients</a> ·
  <a href="#architecture">Architecture and protocol</a>
</p>

---

## What can you do with it?

**AnyLink connects the agents on your phone, computer, and server so they can hand off work and share long-term memory.** Each device executes tasks using its own tools and permissions. Your self-hosted hub manages memory, relays tasks, and optionally forwards model API requests.

- **Find a file on your Mac from your phone.** Ask the Android agent: “Have `@home-mac` find the weekly report in my project folder and send the file to my phone.” The Mac searches its allowed folders and sends the file back. You can also ask its local agent to work on the document.
- **Send a file to another device for the next step.** Pick an attachment on Android and send it directly to the Mac, or add an instruction such as “Summarize this document.” The Mac can send local files back to Android. Transfers check the recipient's receive policy, size limit, and free space first.
- **Reuse preferences and project facts across devices.** Global memories saved on your phone can be retrieved in a new conversation on your computer. Each device keeps its own conversations and execution state. Android conversations do not require the Mac to be online; chat still needs the AnyLink hub and a model service.

Connect your own scripts, Linux nodes, or agent frameworks with the [Python SDK](sdk-python/README.md), [TypeScript SDK](sdk/README.md), or [MCP adapter](mcp/README.md). Characters, desktop companions, and voice are optional features of the reference clients.

**87-second walkthrough: the task protocol and cloud shared memory.** Animated focus cues, moving cards, and short Chinese/English guides explain task handoffs, leases, receipts, memory ingestion and retrieval. Original energetic instrumental music; no narration. The preview below is an excerpt; click for the full video.

[![Task protocol and cloud shared memory animated preview](docs/media/anylink-explainer/preview.gif)](https://github.com/windowssr/AnyLink-Agent/releases/download/media-explainer-20261203/anylink-explainer-zh-en.mp4)

[Full MP4 / download](https://github.com/windowssr/AnyLink-Agent/releases/tag/media-explainer-20261203) · [Remotion source and production notes](examples/explainer-video/README.md). Illustrated workflow.

## Quickstart

This project currently targets developers comfortable with self-hosting. The hub supports a single owner. **Phone-to-computer collaboration needs a reachable AnyLink server and an online agent on each device.** This repository does not provide a public hosted service or shared credentials.

### Have a server? Connect Android and Mac

1. **Get your connection details.** Use your own HTTPS server URL and its configured login password or join key. Configure a model provider on the hub for chat and natural-language task handling.
2. **Connect your Mac.** Follow the [Mac setup guide](examples/mac-openclaw/README.md) to prepare Node/OpenClaw, join the hub, and start the background service; the example device slug is `home-mac`. The public [Mac 0.9.3 app](https://github.com/windowssr/AnyLink-Agent/releases/tag/mac-v0.9.3) requires Apple Silicon and macOS 15+. On first launch, select your configured local project directory.
3. **Connect Android.** Install the [Android preview.15 public APK](https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.10.0-preview.15), enter the same server URL and login password or join key, and tap Verify and Connect. See the [Android setup guide](examples/android-native/README.md) for permissions and background operation.

**Try a handoff:** Put `hello-anylink.txt` in a folder the Mac agent can access. With both agents online, ask the phone: “Have `@home-mac` find `hello-anylink.txt` and send me the file.” Replace `home-mac` if you chose another device slug. Check the Mac's task result and the file card on Android.

### Need a server? Start the hub locally

Requirements: **Node.js 22.12+ (24 recommended), npm, and a running Docker Compose installation**. These commands use Bash/zsh. PostgreSQL uses a standard image with no extra database extensions.

```bash
git clone https://github.com/windowssr/AnyLink-Agent.git
cd AnyLink-Agent
npm ci
node scripts/init-local.mjs
docker compose --env-file .env -f deploy/compose.local.yaml up -d --wait
npm run build
node --env-file=.env dist/server/index.js
```

Open `http://127.0.0.1:3180` and sign in with the token stored in `secrets/local-dev-owner-token`. Initialization creates private local configuration and stops if `.env` or local credentials already exist, rather than replacing them.

**You can test memory CRUD and task relay without a model API key.** For chat, configure `DEEPSEEK_API_KEY` or `ANYLINK_MODELS_JSON` in `.env` and restart the service. This loopback address is local-only. Before connecting a real phone or another computer, set up a reachable HTTPS endpoint using the [self-hosting guide](docs/open-source/self-hosting.md).

<details>
<summary><strong>Complete your first task: reverse text without a model API key</strong></summary>

This example runs two logical devices on one computer to verify joining, dispatch, execution, and the result receipt. It only reverses text; it does not access user files or execute system commands.

Leave the hub running. In a second terminal, enter the repository directory and start the built-in worker. Wait for `Quickstart worker` to appear online in the admin console:

```bash
ANYLINK_BASE_URL=http://127.0.0.1:3180 \
ANYLINK_JOIN_KEY="$(cat secrets/local-dev-join-key)" \
ANYLINK_INSTALL_ID=anylink-quickstart-worker \
ANYLINK_DEVICE_NAME="Quickstart worker" \
ANYLINK_STATE_DIR=data/quickstart-worker \
node sdk/examples/worker.mjs
```

In a third terminal, enter the same repository directory and send a task:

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

Expected output: `succeeded kniLynA`. The admin console also shows the two logical devices and their task. Press Ctrl+C in the worker terminal when finished. For real devices, use a reachable HTTPS URL and a separate identity and journal directory on each device.

</details>

**Connect your own tools next:** [SDK and MCP examples](#sdk-and-mcp-integration) · [Mac guide](examples/mac-openclaw/README.md) · [Android guide](examples/android-native/README.md) · [Deployment and operations](docs/open-source/self-hosting.md)

---

## Architecture

<p align="center">
  <img src="docs/assets/architecture.svg" alt="AnyLink Protocol v3 Architecture" width="100%" />
</p>

### Capability-Free Invocation & Self-Learning Boundaries

Edge agents **only manage their own local environment and safety policy** — they never maintain remote capability matrices:

<p align="center">
  <img src="docs/assets/boundary-learning.svg" alt="Capability-free invocation and automatic boundary learning" width="100%" />
</p>

- **Simple Login Password (`ANYLINK_LOGIN_PASSWORD`)**: Optional memorable server passcode (≥6 chars) so non-technical users can connect Android/Mac apps and sign into the Web Admin Console with just the server URL + password (automatically exchanges for an encrypted high-entropy device token; password is never stored on disk).
- **Unique Short Device Slugs (`device_slug`)**: Address multiple machines cleanly (`@home-mac`, `@office-mac`, `@gpu-box`). Ambiguous display names return `409 AMBIGUOUS_TARGET_DEVICE` with candidate slugs.
- **Smart Debouncing & Chitchat Filtering**: Rapid turns in the same session are debounced (default 15s / 6 turns) into a **single** Cloud Memory consolidation call, while trivial greetings ("ok / hi") are skipped at zero LLM cost. Declined/failed task boundaries consolidate immediately, with crash recovery and per-owner serialization.

### Protocol v3.2 Resilient Task State Machine & Multi-Agent Primitives

Designed for real-world mobile networks, NAT drops, sleeping laptops, and multi-agent loops:

<p align="center">
  <img src="docs/assets/protocol-v3.2-state-machine.png" alt="AnyLink Protocol v3.2 Task State Machine" width="100%" />
</p>

- **Network-Hardened WebSocket Bus**: Application-level ping/pong zombie eviction, slow-consumer backpressure guard, monotonic `edge_events` sequence cursor (`resume_after_seq`) with zero-gap replay, and explicit receipt delivery ACKs (`task.receipt_ack` / `POST /edge/v1/tasks/:id/ack`) so completed tasks are never silently lost across reconnects.
- **Split-Brain Prevention & Safe Queueing**: Atomic `claim` issues a per-attempt **Fencing Token** (`attempt` + `lease_token`, rejecting stale workers with `409 LEASE_FENCED`); idempotent tasks (`idempotent: true`) safely auto-requeue up to `max_retries`; unified Reaper actively pushes queued TTL expirations (`expired`), interactive waiting timeouts, and hard execution timeouts (`execution_timeout_seconds`).
- **Queue Governance & Loop Protection**: `priority` (0–10), `require_online` fail-fast (`409 TARGET_OFFLINE`), `concurrency_key` per-resource serialization, queue quotas (`429 QUEUE_FULL`), and `trace_id` / `parent_task_id` / `call_depth` recursion guard (`409 CALL_DEPTH_EXCEEDED`).
- **Human-in-the-Loop & Large Payloads**: Workers can suspend into `awaiting_input` or `awaiting_approval` (`/suspend` & `/reply`) without burning lease time; binary/file handoffs stream directly to disk via `POST/GET /edge/v1/artifacts` (O(1) RAM, SHA-256 verified, default 200 MiB / file, 2 GiB owner quota, auto-TTL cleanup).
- **Detached SSE Resume & Offline Outbox**: Pass `X-AnyLink-Detach-On-Disconnect: on` on `/model/v1/chat/completions` to let long LLM generations finish cleanly if mobile Wi-Fi/4G drops, then fetch the snapshot via `GET /model/v1/requests/:id`; offline memory turns queue locally in an outbox and flush automatically on reconnect.

---

## SDK and MCP integration

Start your hub and prepare its URL and join key first. These examples connect an existing script or agent. The receiving host supplies its own execution engine; the SDK handles communication.

### Python: scripts, Linux nodes, and custom agents

Set `ANYLINK_BASE_URL` and `ANYLINK_JOIN_KEY` before running. The callback below demonstrates receiving a task, reporting progress, and returning text; add your own tool execution in `handle`. See the [Python SDK guide](sdk-python/README.md) for the full API.

The Python SDK is available on [PyPI](https://pypi.org/project/anylink-agent/). SDK releases use independent `python-v<version>` tags and GitHub Actions Trusted Publishing; see [publisher setup](sdk-python/README.md#github-actions-trusted-publishing).

```bash
python -m pip install anylink-agent
# From a local checkout: python -m pip install ./sdk-python
```

```python
import asyncio, os
from anylink import AnyLinkAgent, AnyLinkClient, TaskContext, TaskDeclined

async def main():
    joined = await AnyLinkClient.connect(
        base_url=os.environ["ANYLINK_BASE_URL"], join_key=os.environ["ANYLINK_JOIN_KEY"],
        install_id="gpu-server-01", device_name="GPU Server", device_slug="gpu-box",
        platform="linux", agent_key="worker", agent_name="GPU Agent",
    )
    async with AnyLinkClient(os.environ["ANYLINK_BASE_URL"], joined["token"]) as client:
        mem = await client.assemble_memory(query="Which training run is active?")
        reply = await client.chat_completions(model="default", messages=[{"role": "user", "content": "Summarize progress"}], auto_memory=True)

        agent = AnyLinkAgent(client, journal_path="./private-state/journal.jsonl")

        @agent.on_invoke
        async def handle(task: dict, ctx: TaskContext):
            if "wechat" in (task.get("instruction") or "").lower():
                raise TaskDeclined("UNSUPPORTED", "This Linux server cannot access WeChat")
            await ctx.report_progress(stage="working", message="Example handler received the task", percent=50)
            return {"reply": f"Received instruction: {task['instruction']}"}

        await agent.run()

asyncio.run(main())
```

### TypeScript: integrate an existing Node.js project

Run `npm install /absolute/path/to/AnyLink-Agent/sdk` in your own project to install the SDK from this checkout. The `gpu-box` below must already be connected and running its own task handler.

```js
import { AnyLinkClient } from '@anylink-agent/sdk';

const joined = await AnyLinkClient.connect({
  baseUrl: process.env.ANYLINK_BASE_URL, joinKey: process.env.ANYLINK_JOIN_KEY,
  installId: 'home-mac-01',
  device: { name: 'MacBook Pro', slug: 'home-mac', platform: 'macos' },
  agent: { key: 'desktop', name: 'Mac Agent' },
});
const client = new AnyLinkClient({ baseUrl: process.env.ANYLINK_BASE_URL, token: joined.token });

const task = await client.invoke({ target: { device_slug: 'gpu-box' }, instruction: 'Check current VRAM usage' });
const done = await client.waitForTask(task.id);
```

### MCP: shared memory and task dispatch for an existing assistant

Add the adapter below to an MCP-compatible client using an issued device token. It exposes memory and task-dispatch tools. The target device still needs its own worker; this adapter does not turn the current desktop conversation into a remote execution endpoint.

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

## Reference clients and advanced configuration

[Mac setup](examples/mac-openclaw/README.md) · [Android setup](examples/android-native/README.md) · [Client integration boundaries](docs/open-source/clients.md)

<details>
<summary>Expand client features, transfer limits, and operations notes</summary>

AnyLink's core is the **framework-agnostic Protocol v3, Cloud Hub, SDKs, and MCP Server**. To demonstrate the end-to-end user experience, two companion apps featuring the deep-sea blue whale mascot **"蓝色大肥鱼 (Dafeiyu)"** are cleanly isolated under [`examples/`](examples/README.md) with zero coupling into the core protocol:

1. **macOS Desktop Agent (OpenClaw + Worker)** — Setup Guide: [`examples/mac-openclaw/README.md`](examples/mac-openclaw/README.md)
   - **Desktop 0.9.3 (`mac-v0.9.3`)**: [GitHub download](https://github.com/windowssr/AnyLink-Agent/releases/tag/mac-v0.9.3) · [Gitee download](https://gitee.com/windowssr/anylink-agent/releases/tag/mac-v0.9.3). Fixes Peekaboo readiness checks and automatic host recovery. Public Apple Silicon build for macOS 15+; requires a configured local project/runtime. [Release and upgrade notes](docs/open-source/release-mac-v0.9.3.md).
   - Runs persistently in the background via macOS LaunchAgent (`com.anylink.openclaw`) over direct HTTPS (no SSH tunnel required), integrating Cloud Memory Brain, `anylink_invoke` + `anylink_task_reply`, **bidirectional streaming file transfer** (`anylink_file_send` / `file.deliver` → `~/Downloads/AnyLink/`), concurrent WebSocket worker (`maxConcurrency=2`), default directory sandbox or opt-in `--full-access` host permissions with automatic stale-boundary self-healing, Peekaboo macOS GUI control (App Nap disabled automatically + prefers standalone Apple-signed `Peekaboo.app` so ad-hoc `AnyLink.app` rebuilds never invalidate Screen Recording grants), and optional Live2D desktop companion.
2. **Android Native Independent Agent** — Setup Guide: [`examples/android-native/README.md`](examples/android-native/README.md)
   - Runs independently on-device (works even when Mac is offline); **Deep-Sea Glass Companion UI** with full-bleed unobstructed Live2D stage (pure-ASCII model paths, non-occluded WebView compositing, built-in Live2D diagnostic status & one-tap reload in settings), Companion ↔ Reading mode toggle, **native Jetpack Compose Markdown rendering** (headings, bold/italic, inline & fenced code blocks, lists, blockquotes, tables, clickable links), interactive v3.2 approval/choice cards, quick password login, foreground service keep-alive + high-priority proactive notifications;
   - **Symmetric Bidirectional Remote Control**: incoming `agent.invoke` tasks from Mac/other devices execute directly on the phone's `DeviceAgent` using Accessibility UI tools (`phone_open_app`, `phone_screen`, `phone_tap`, `phone_type`, `phone_scroll`, etc.) with live progress push and an in-app owner toggle;
   - **Local/offline, system and optional cloud speech recognition**: download the pinned Chinese/English model (about 199 MiB) in **Keep-Alive → Local offline recognition**. Files are SHA-256 verified before use; local transcription needs no cloud ASR key. Automatic mode prefers an installed local model; system recognition remains selectable. Transcripts use the normal server chat flow.
   - **Optional Aliyun Momo speech**: the server can use Qwen realtime TTS (`Momo`, default rate 1.12), falling back to the original Microsoft neural voice and Android system TTS. Preview.15 streams text throughout a reply and plays its PCM through one audio stream/player, reducing sentence-boundary resets. Older gateways retain WAV/MP3 and per-sentence PCM compatibility; see [server-side configuration](examples/android-native/README.md#云端-momo-配置仅服务器). Keys stay on the hub; local offline speech recognition remains separate.
   - **Phone-style calls with voice interruption**: entry/hang-up cues, mute, hang up, system-confirmed earpiece/speaker routing, full-screen character framing and playback-driven mouth/gesture synchronization. Local Silero VAD, available device echo cancellation/noise suppression and transcription confirm an interruption while preserving an in-memory preroll. Tap-to-interrupt remains available; speaker/headset routes and nearby speech need broader validation.
   - **Android v0.10.0-preview.15**: [public APK and release notes](https://github.com/windowssr/AnyLink-Agent/releases/tag/v0.10.0-preview.15). Adds local voice interruption and continuous Momo synthesis/playback; retains original voice fallback, deferred call notifications, local ASR, file previews and avatar fixes. This preview changes Android **and its server speech gateway**. The service package version stays v0.9.2 and protocol stays v3.2; SDKs, MCP, web UI and macOS are unchanged. The public APK uses original SVG artwork; licensed Live2D models/Core and private APKs stay local.
   - **Bidirectional 200 MiB streaming file transfer** (with `file_policy` negotiation & large-file confirmation cards) + **configurable step budget (`50 / 100 / 200 / Unlimited`, default 100) with in-loop screen pruning and one-tap Continue** + detached SSE resume + offline SQLite memory outbox.

### Cross-Device Bidirectional File Transfer, Policy Negotiation & Upload Limits

Edge devices exchange files end-to-end with **O(1)-RAM HTTP streaming**, SHA-256 verification, disk-backed cloud staging (`/edge/v1/artifacts`), the `file.deliver` task capability, and **Protocol v3.2 `file_policy` capability & capacity negotiation**:

- **Pre-Flight Negotiation (Zero Wasted Bandwidth)**:
  - `GET /edge/v1/protocol` advertises live server `limits` (`artifact_max_bytes`, `artifact_quota_bytes`, `artifact_default_ttl_seconds`) so clients negotiate limits dynamically instead of hardcoding sizes.
  - Each edge agent declares structured `file_policy` (`accepts_files`, `max_file_bytes`, `confirm_over_bytes`, `available_bytes`, `allowed_mime_prefixes`) via `POST /edge/v1/link/capabilities`, `PATCH /edge/v1/agent/profile`, or `POST /edge/v1/connect`, exposed in `GET /edge/v1/directory`.
  - **Client Pre-Flight + Server Enforcement**: Before uploading a single byte (and again on `POST /edge/v1/tasks`), sender and server verify whether the recipient accepts files, fits within `max_file_bytes` & `available_bytes`, and matches MIME filters — failing fast with `TARGET_FILE_RECEIVE_DISABLED` / `TARGET_FILE_TOO_LARGE` / `TARGET_INSUFFICIENT_STORAGE` / `TARGET_FILE_TYPE_NOT_ALLOWED`. Transient per-file declines pass `learn_boundary: false` so Cloud Memory Brain never falsely records that a device cannot receive any files.
- **Android → Mac**: Tap the attachment button in the Android composer to pick any file. Leave the message blank and tap **Send File** for pre-flight checked, instant zero-LLM transfer straight to Mac (`~/Downloads/AnyLink/`), or add an instruction so the Mac Agent processes the uploaded `artifact_id`.
- **Mac → Android (with Large-File Confirmation)**: Ask the Mac Agent (or call `anylink_file_send`) to send a local file to your phone. Before downloading, Android validates its receive toggle, max size, and `StatFs` free space; files above the phone's **large-file confirmation threshold (default 50 MB)** post an urgent notification + in-chat approval card so the owner confirms before downloading, then stream into `Downloads/AnyLink` with an Open/Share File Card.
- **In-App Phone File Policy Controls**: In Android's **Keep-Alive (`保活`)** sheet, toggle incoming file reception, pick max single-file receive size (`50 MB / 200 MB / 500 MB / 1 GB`), and set the large-file confirmation threshold (`Off / 20 MB / 50 MB / 100 MB`) — synced immediately to the cloud directory.
- **SDK / Script Nodes**: Use `@anylink-agent/sdk` `client.checkFileTransferTarget(...)`, `client.uploadArtifact(...)`, `client.downloadArtifactToFile(...)`, or `AnyLinkWorker({ filePolicy })`.

#### Where to Adjust File Size Limits & Quotas

| Location | Setting | Default | Range / Notes |
| :--- | :--- | :--- | :--- |
| **Cloud Hub** (`.env` or `/opt/anylink-agent/secrets/app.env`) | `ANYLINK_ARTIFACT_MAX_BYTES` | `209715200` (**200 MiB**) | Max size per file, configurable up to `1073741824` (**1 GiB**) |
| **Cloud Hub** (same) | `ANYLINK_ARTIFACT_QUOTA_BYTES` | `2147483648` (**2 GiB**) | Total active artifact quota per owner, up to `21474836480` (**20 GiB**) |
| **Cloud Hub** (same) | `ANYLINK_ARTIFACT_TTL_SECONDS` | `3600` (1 hour) | Auto-expiry & disk cleanup TTL (`60`–`86400` seconds) |
| **Cloud Hub** (`deploy/compose.yaml`) | `ANYLINK_ARTIFACT_DIR` | `/data/artifacts` | Disk storage volume inside container (mounted from `/opt/anylink-agent/data/artifacts`) |
| **Cloud Hub** (optional, same `app.env`) | `ANYLINK_MAX_AGENT_RPM` | `60` | Per-agent model calls/min (max `600`); raise if running intense multi-step phone loops |
| **Cloud Hub** (optional, same `app.env`) | `ANYLINK_ASR_BASE_URL` / `ANYLINK_ASR_API_KEY` / `ANYLINK_ASR_MODEL` | Disabled (default model `FunAudioLLM/SenseVoiceSmall`) | Enables `POST /model/v1/audio/transcriptions` with any OpenAI-compatible ASR provider (SiliconFlow, Groq/OpenAI Whisper, or local Whisper) for universal voice input & real-time calls |
| **Mac Client Cap** | `MAX_ARTIFACT_BYTES` | `200 MiB` | Update in [`examples/mac-openclaw/plugin/index.mjs`](examples/mac-openclaw/plugin/index.mjs) if raising server above 200 MiB |
| **Android Client Cap** | `AnyLinkFiles.MAX_BYTES` | `200 MiB` | Update in [`examples/android-native/overlay/.../AnyLinkFiles.kt`](examples/android-native/overlay/app/src/main/java/ai/openclaw/app/anylink/AnyLinkFiles.kt) and rebuild APK if raising above 200 MiB |

> Restart the `app` container after editing `/opt/anylink-agent/secrets/app.env`. If you place a custom Nginx reverse proxy in front of AnyLink, make sure `client_max_body_size` is at least your configured limit (the bundled Caddy reverse proxy has no body-size cap).

### Quick Operations Tips (Mac Background Service)

- **Tail live background logs**: `tail -f data/mac/logs/service.log`
- **Open Mac Agent chat UI**: `http://127.0.0.1:18791/openclaw/`
- **Open Cloud Admin Console** (Shared Memory Brain, Cross-Device Episodes, Online Devices): `http://127.0.0.1:3181/` (sign in with `ANYLINK_LOGIN_PASSWORD` or `OWNER_TOKEN`)
- **Pause / resume background LaunchAgent**:
  - Pause: `launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.anylink.openclaw.plist`
  - Resume: `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.anylink.openclaw.plist`
  - Restart: `launchctl kickstart -k gui/$(id -u)/com.anylink.openclaw`

### Credentials & Login Passcode Cheat Sheet

| Credential / Passcode | Where It Lives | Purpose |
| :--- | :--- | :--- |
| **Login Password (Recommended, optional)** | Server `app.env` / `.env` (`ANYLINK_LOGIN_PASSWORD`, ≥6 chars) | **Easiest login for everyday users**: one-step connect in Android/Mac apps AND Web Admin Console login (`127.0.0.1:3181/`) |
| **Gateway Token** | Local `secrets/mac-gateway-token` | Sign in to local Mac OpenClaw Web UI (`127.0.0.1:18791/openclaw/`) |
| **Owner Token** | Server `/opt/anylink-agent/secrets/app.env` (`OWNER_TOKEN`) | High-entropy admin token for Cloud Admin Console (`127.0.0.1:3181/`) |
| **Join Key** | Local `secrets/ywc-join-key` (server `ANYLINK_JOIN_KEY`) | High-entropy device onboarding key for phones, laptops, or SDK nodes |
| **Device Token (`ak_...`)** | Local `secrets/mac-connection.json` / Android Keystore | Per-agent token minted automatically after connect; never needs manual entry |

<p align="center">
  <img src="docs/assets/android-public.jpg" alt="Public placeholder character preview" width="42%" />
  <img src="docs/assets/android-optional-character.jpg" alt="Optional locally configured third-party character (not bundled)" width="42%" />
</p>

<p align="center">
  <sub>Left: original public placeholder artwork. Right: optional third-party character configured locally (desktop browser composition previews, not hardware screenshots).<br/>
  Public packages <strong>exclude</strong> third-party Live2D models, textures, and Cubism Core. See <a href="THIRD_PARTY_NOTICES.md">THIRD_PARTY_NOTICES.md</a>.</sub>
</p>

</details>

---

## Repository Layout & Roadmap

```text
├── protocol/           # Core: Protocol v3 spec & generated OpenAPI 3.1 contract
├── server/             # Core: Cloud Hub (Memory Brain, Multi-Model Gateway, WebSocket Bus, Admin API)
├── sdk/                # Core: @anylink-agent/sdk — Zero-dependency JS/TS SDK (npm)
├── sdk-python/         # Core: anylink-agent — Async Python SDK & decorator edge node (PyPI)
├── mcp/                # Core: @anylink-agent/mcp — Stdio MCP server for Claude Code / Cursor / Codex
├── web/                # Core: Owner administration console (React + Vite)
└── examples/           # Isolated showcase clients (zero coupling into core protocol)
    ├── mac-openclaw/   # Reference: Mac OpenClaw background agent & desktop companion (with README)
    ├── android-native/ # Reference: Native Android independent agent (with README)
    └── persona/        # Optional shared persona baseline (core protocol is 100% neutral)
```

- [x] **Phase 1**: Protocol v3.0, Cloud Memory Brain (hybrid search + debounced batch consolidation + auto boundary learning), Multi-Model Gateway + 1A Auto-Memory, WebSocket real-time bus + lease reaper, unique device slugs, Python SDK, TypeScript SDK, MCP Server.
- [x] **Phase 2**: Migrated Mac OpenClaw plugins & workers and Android native companion app to Protocol v3, with clean `examples/` isolation and quick password onboarding (`ANYLINK_LOGIN_PASSWORD`).
- [x] **Phase 3 (`v0.9.0` / Protocol v3.2)**: Full network-reliability & multi-agent hardening — WS zombie eviction, monotonic event cursor replay, receipt ACK, Fencing Token (`lease_token`), queue governance & call-depth loop guard, interactive `awaiting_input` / `awaiting_approval`, disk-backed streaming artifacts, detached SSE resume, offline outbox, Mac full-access boundary self-healing, Android Deep-Sea Glass UI & Live2D WebGL stability fix, and persona-consistent TTS.
- [x] **Python SDK distribution**: `anylink-agent` is available on PyPI, with independent SDK versions and Trusted Publishing.
- [ ] **Next integrations**: publish the TypeScript SDK and MCP adapter to npm, and add more framework adapters (LangGraph, CrewAI, AutoGen).

---

## License & Mirrors

Original code, diagrams, artwork, and documentation are [MIT licensed](LICENSE). See [SECURITY.md](SECURITY.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
Mirrored on [GitHub](https://github.com/windowssr/AnyLink-Agent) and [Gitee](https://gitee.com/windowssr/anylink-agent). If you like the "Cloud Memory Brain + Autonomous Edge" approach, drop a **Star** or open a PR!
