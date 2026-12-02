# Frame Timing — AnyLink 协议实现与云端共享记忆

**状态：** 此帧表已用于 Remotion 实现。所有范围两端均包含。场景本地帧从 0 开始。最终版本无旁白；全片使用 132 BPM 原创 instrumental BGM，视觉提示与焦点按下方帧段驱动。

## 计算器原始输出

运行技能自带 frame_calculator.py；系统 Python 3.9 通过 future annotations 兼容包装执行同一份脚本，未修改计算器。参数：`--fps 30 --durations 222 330 414 354 330 426 336 294 --transition 12 --names Network Dispatch Execution Receipts Ingest Assemble Boundaries Start --last-anim 193 301 385 325 301 397 307 277 --springs pop:28:400 smooth:26:200`。

```text
======================================================================
  ABSOLUTE FRAME TIMELINE
  FPS: 30  |  Transition: 12f each  |  Total: 2622f = 87.40s
======================================================================

  [   0- 221]  SCENE 1: Network  (222f = 7.4s)
              local 0 = absolute 0  |  local 221 = absolute 221
              [ok] Hold: local 193-209 (17f idle -- within 22f budget)

  [ 210- 221]  -- TRANSITION 1->2  (12f) --
              Network               local 210-221  [exiting]
              Dispatch              local 0-11  [entering]
              Scene 2 local 0 = absolute 210

  [ 210- 539]  SCENE 2: Dispatch  (330f = 11.0s)
              local 0 = absolute 210  |  local 329 = absolute 539
              [ok] Hold: local 301-317 (17f idle -- within 22f budget)

  [ 528- 539]  -- TRANSITION 2->3  (12f) --
              Dispatch              local 318-329  [exiting]
              Execution             local 0-11  [entering]
              Scene 3 local 0 = absolute 528

  [ 528- 941]  SCENE 3: Execution  (414f = 13.8s)
              local 0 = absolute 528  |  local 413 = absolute 941
              [ok] Hold: local 385-401 (17f idle -- within 22f budget)

  [ 930- 941]  -- TRANSITION 3->4  (12f) --
              Execution             local 402-413  [exiting]
              Receipts              local 0-11  [entering]
              Scene 4 local 0 = absolute 930

  [ 930-1283]  SCENE 4: Receipts  (354f = 11.8s)
              local 0 = absolute 930  |  local 353 = absolute 1283
              [ok] Hold: local 325-341 (17f idle -- within 22f budget)

  [1272-1283]  -- TRANSITION 4->5  (12f) --
              Receipts              local 342-353  [exiting]
              Ingest                local 0-11  [entering]
              Scene 5 local 0 = absolute 1272

  [1272-1601]  SCENE 5: Ingest  (330f = 11.0s)
              local 0 = absolute 1272  |  local 329 = absolute 1601
              [ok] Hold: local 301-317 (17f idle -- within 22f budget)

  [1590-1601]  -- TRANSITION 5->6  (12f) --
              Ingest                local 318-329  [exiting]
              Assemble              local 0-11  [entering]
              Scene 6 local 0 = absolute 1590

  [1590-2015]  SCENE 6: Assemble  (426f = 14.2s)
              local 0 = absolute 1590  |  local 425 = absolute 2015
              [ok] Hold: local 397-413 (17f idle -- within 22f budget)

  [2004-2015]  -- TRANSITION 6->7  (12f) --
              Assemble              local 414-425  [exiting]
              Boundaries            local 0-11  [entering]
              Scene 7 local 0 = absolute 2004

  [2004-2339]  SCENE 7: Boundaries  (336f = 11.2s)
              local 0 = absolute 2004  |  local 335 = absolute 2339
              [ok] Hold: local 307-323 (17f idle -- within 22f budget)

  [2328-2339]  -- TRANSITION 7->8  (12f) --
              Boundaries            local 324-335  [exiting]
              Start                 local 0-11  [entering]
              Scene 8 local 0 = absolute 2328

  [2328-2621]  SCENE 8: Start  (294f = 9.8s)
              local 0 = absolute 2328  |  local 293 = absolute 2621
              [ok] Hold: local 277-281 (5f idle -- within 22f budget)

======================================================================
  TOTAL: 2622 frames = 87.40s
  Verify: sum(222 + 330 + 414 + 354 + 330 + 426 + 336 + 294) - (7 x 12) = 2706 - 84 = 2622
======================================================================

======================================================================
  SPRING ANALYSIS
======================================================================

  pop
    damping=28.0  stiffness=400.0  mass=1.0
    zeta = 0.700  ->  LIGHTLY UNDERDAMPED — single overshoot, snappy settle. Good.
    Settles in ~11f (0.37s)

  smooth
    damping=26.0  stiffness=200.0  mass=1.0
    zeta = 0.919  ->  NEAR-CRITICAL — smooth settle, no overshoot. Good for slides.
    Settles in ~22f (0.73s)

```

## Scene 1 — 设备自治，协议连接

Absolute 0–221；duration 222f；local 0 = absolute 0。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 0–11 | 首秒手机出现，Agent 网络开场 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–39 | 12–39 | 标题与 Android/Mac 依次入场 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 40–89 | 40–89 | 任务信封经过 Hub | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 90–139 | 90–139 | 共享记忆标记从 Hub 展开 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 140–193 | 140–193 | 两条主线完成连接 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 194–209 | 194–209 | 阅读保持；背景光域和任务标记呼吸 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 210–221 | 210–221 | 转场出口；信封保持可见 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## Transition 1→2

- **范围：** absolute 210–221；退出场景 local 210–221；进入场景 local 0–11。
- **Presentation：** `import { fade } from '@remotion/transitions/fade'`，调用 `fade()`。
- **Timing：** `springTiming({ config: { damping: 26, stiffness: 200, mass: 1 }, durationInFrames: 12 })`，由近临界弹簧驱动，精确 12 帧；避免线性生硬与反复回弹。
- **Editorial intent：** 保持同一工作流连续性，淡去上幕辅助图形，给下一概念留出认知空间。
- **Overlap behavior：** 退出幕保留已完成状态并保持微动；进入幕先显示背景与安静图形，标题及语义动作从 local 12 后开始。引导文字在离场前淡出，不重叠。
- **Risks：** 不在场景最外层设置额外入场 opacity/transform/clipPath；浅色执行幕的明暗变化仅交给该转场，避免单帧闪白；字幕位于全片独立层，不被两幕重复叠加。

## Scene 2 — 创建一次，路由到目标设备

Absolute 210–539；duration 330f；local 0 = absolute 210。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 210–221 | 转场进入；环境先入 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–35 | 222–245 | 标题与 API 入口 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 36–109 | 246–319 | 显示真实任务字段与目标 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 110–179 | 320–389 | 任务保存为 queued | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 180–249 | 390–459 | task.available 通知目标设备 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 250–301 | 460–511 | 同幂等键重投回到同一创建结果 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 302–317 | 512–527 | 阅读保持；队列标记微动 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 318–329 | 528–539 | 转场出口 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## Transition 2→3

- **范围：** absolute 528–539；退出场景 local 318–329；进入场景 local 0–11。
- **Presentation：** `import { slide } from '@remotion/transitions/slide'`，调用 `slide({ direction: 'from-right' })`。
- **Timing：** `springTiming({ config: { damping: 26, stiffness: 200, mass: 1 }, durationInFrames: 12 })`，由近临界弹簧驱动，精确 12 帧；避免线性生硬与反复回弹。
- **Editorial intent：** 沿消息/知识向右行进的方向进入更深一层，不旋转、不额外推拉。
- **Overlap behavior：** 退出幕保留已完成状态并保持微动；进入幕先显示背景与安静图形，标题及语义动作从 local 12 后开始。引导文字在离场前淡出，不重叠。
- **Risks：** 不在场景最外层设置额外入场 opacity/transform/clipPath；浅色执行幕的明暗变化仅交给该转场，避免单帧闪白；字幕位于全片独立层，不被两幕重复叠加。

## Scene 3 — 原子领取，本机执行

Absolute 528–941；duration 414f；local 0 = absolute 528。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 528–539 | 浅色环境进入 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–35 | 540–563 | 标题进入 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 36–109 | 564–637 | SQL 行锁说明与原子领取 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 110–189 | 638–717 | 签发 attempt/lease_token，本机执行 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 190–265 | 718–793 | heartbeat 续租 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 266–335 | 794–863 | 旧令牌更新返回 409 LEASE_FENCED | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 336–385 | 864–913 | unknown 与有条件重试提示 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 386–401 | 914–929 | 阅读保持；租约指示器微动 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 402–413 | 930–941 | 转场出口 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## Transition 3→4

- **范围：** absolute 930–941；退出场景 local 402–413；进入场景 local 0–11。
- **Presentation：** `import { fade } from '@remotion/transitions/fade'`，调用 `fade()`。
- **Timing：** `springTiming({ config: { damping: 26, stiffness: 200, mass: 1 }, durationInFrames: 12 })`，由近临界弹簧驱动，精确 12 帧；避免线性生硬与反复回弹。
- **Editorial intent：** 保持同一工作流连续性，淡去上幕辅助图形，给下一概念留出认知空间。
- **Overlap behavior：** 退出幕保留已完成状态并保持微动；进入幕先显示背景与安静图形，标题及语义动作从 local 12 后开始。引导文字在离场前淡出，不重叠。
- **Risks：** 不在场景最外层设置额外入场 opacity/transform/clipPath；浅色执行幕的明暗变化仅交给该转场，避免单帧闪白；字幕位于全片独立层，不被两幕重复叠加。

## Scene 4 — 事件可续接，结果有回执

Absolute 930–1283；duration 354f；local 0 = absolute 930。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 930–941 | 深蓝链路进入 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–35 | 942–965 | 标题与设备栏 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 36–105 | 966–1035 | progress/completed 按序回传 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 106–179 | 1036–1109 | 短断线后按游标重放事件 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 180–247 | 1110–1177 | sender 发回 receipt_ack | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 248–325 | 1178–1255 | 单独传附件，任务保留 artifact_id | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 326–341 | 1256–1271 | 阅读保持；回执标记呼吸 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 342–353 | 1272–1283 | 转场出口 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## Transition 4→5

- **范围：** absolute 1272–1283；退出场景 local 342–353；进入场景 local 0–11。
- **Presentation：** `import { fade } from '@remotion/transitions/fade'`，调用 `fade()`。
- **Timing：** `springTiming({ config: { damping: 26, stiffness: 200, mass: 1 }, durationInFrames: 12 })`，由近临界弹簧驱动，精确 12 帧；避免线性生硬与反复回弹。
- **Editorial intent：** 保持同一工作流连续性，淡去上幕辅助图形，给下一概念留出认知空间。
- **Overlap behavior：** 退出幕保留已完成状态并保持微动；进入幕先显示背景与安静图形，标题及语义动作从 local 12 后开始。引导文字在离场前淡出，不重叠。
- **Risks：** 不在场景最外层设置额外入场 opacity/transform/clipPath；浅色执行幕的明暗变化仅交给该转场，避免单帧闪白；字幕位于全片独立层，不被两幕重复叠加。

## Scene 5 — 云端把经历整理成记忆

Absolute 1272–1601；duration 330f；local 0 = absolute 1272。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 1272–1283 | 三段记忆管线进入 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–35 | 1284–1307 | 标题与 ingest 入口 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 36–105 | 1308–1377 | 三类事件依次摄入 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 106–177 | 1378–1449 | 形成事件摘要 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 178–249 | 1450–1521 | 模型提取与去重合并事实 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 250–301 | 1522–1573 | 写入 PostgreSQL，标明模型条件 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 302–317 | 1574–1589 | 阅读保持；记忆图标微动 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 318–329 | 1590–1601 | 转场出口 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## Transition 5→6

- **范围：** absolute 1590–1601；退出场景 local 318–329；进入场景 local 0–11。
- **Presentation：** `import { slide } from '@remotion/transitions/slide'`，调用 `slide({ direction: 'from-right' })`。
- **Timing：** `springTiming({ config: { damping: 26, stiffness: 200, mass: 1 }, durationInFrames: 12 })`，由近临界弹簧驱动，精确 12 帧；避免线性生硬与反复回弹。
- **Editorial intent：** 沿消息/知识向右行进的方向进入更深一层，不旋转、不额外推拉。
- **Overlap behavior：** 退出幕保留已完成状态并保持微动；进入幕先显示背景与安静图形，标题及语义动作从 local 12 后开始。引导文字在离场前淡出，不重叠。
- **Risks：** 不在场景最外层设置额外入场 opacity/transform/clipPath；浅色执行幕的明暗变化仅交给该转场，避免单帧闪白；字幕位于全片独立层，不被两幕重复叠加。

## Scene 6 — 按作用域检索，按预算组装

Absolute 1590–2015；duration 426f；local 0 = absolute 1590。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 1590–1601 | 作用域环境进入 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–35 | 1602–1625 | 标题进入 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 36–105 | 1626–1695 | 三层 global/device/agent 错峰入场 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 106–177 | 1696–1767 | 手机全局偏好点亮，Mac 新会话提出查询 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 178–249 | 1768–1839 | 按关键词/可选向量/近期/重要度排序 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 250–321 | 1840–1911 | 在 max_chars 预算内挑选记忆 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 322–397 | 1912–1987 | 相关事实、事件和边界形成 summary_text | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 398–413 | 1988–2003 | 阅读保持；被检索卡片呼吸 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 414–425 | 2004–2015 | 转场出口 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## Transition 6→7

- **范围：** absolute 2004–2015；退出场景 local 414–425；进入场景 local 0–11。
- **Presentation：** `import { fade } from '@remotion/transitions/fade'`，调用 `fade()`。
- **Timing：** `springTiming({ config: { damping: 26, stiffness: 200, mass: 1 }, durationInFrames: 12 })`，由近临界弹簧驱动，精确 12 帧；避免线性生硬与反复回弹。
- **Editorial intent：** 保持同一工作流连续性，淡去上幕辅助图形，给下一概念留出认知空间。
- **Overlap behavior：** 退出幕保留已完成状态并保持微动；进入幕先显示背景与安静图形，标题及语义动作从 local 12 后开始。引导文字在离场前淡出，不重叠。
- **Risks：** 不在场景最外层设置额外入场 opacity/transform/clipPath；浅色执行幕的明暗变化仅交给该转场，避免单帧闪白；字幕位于全片独立层，不被两幕重复叠加。

## Scene 7 — 把设备边界带给下一次任务

Absolute 2004–2339；duration 336f；local 0 = absolute 2004。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 2004–2015 | 边界链路进入 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–35 | 2016–2039 | 标题与目标设备 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 36–109 | 2040–2113 | declined 与原因 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 110–181 | 2114–2185 | 保存 global boundary | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 182–249 | 2186–2253 | assemble 带入下次上下文，Agent 判断 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 250–307 | 2254–2311 | learn_boundary:false 例外提示 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 308–323 | 2312–2327 | 阅读保持；边界卡轻微呼吸 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 324–335 | 2328–2339 | 转场出口，管线收束 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## Transition 7→8

- **范围：** absolute 2328–2339；退出场景 local 324–335；进入场景 local 0–11。
- **Presentation：** `import { fade } from '@remotion/transitions/fade'`，调用 `fade()`。
- **Timing：** `springTiming({ config: { damping: 26, stiffness: 200, mass: 1 }, durationInFrames: 12 })`，由近临界弹簧驱动，精确 12 帧；避免线性生硬与反复回弹。
- **Editorial intent：** 保持同一工作流连续性，淡去上幕辅助图形，给下一概念留出认知空间。
- **Overlap behavior：** 退出幕保留已完成状态并保持微动；进入幕先显示背景与安静图形，标题及语义动作从 local 12 后开始。引导文字在离场前淡出，不重叠。
- **Risks：** 不在场景最外层设置额外入场 opacity/transform/clipPath；浅色执行幕的明暗变化仅交给该转场，避免单帧闪白；字幕位于全片独立层，不被两幕重复叠加。

## Scene 8 — AnyLink Agent

Absolute 2328–2621；duration 294f；local 0 = absolute 2328。


| 本地帧 | 绝对帧 | 动作 | 尺寸 / 风险 |
|---|---|---|---|
| 0–11 | 2328–2339 | 退去图形，片尾环境进入 | 仅子元素入场；最外层容器无 transform/opacity/clipPath 动画。 |
| 12–59 | 2340–2387 | 项目名与三项主题依次进入 | 标题约 100px，API/字段 ≥34px；双语字幕独立底部安全区。 |
| 60–119 | 2388–2447 | 仓库地址出现 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 120–179 | 2448–2507 | 协议/OpenAPI/SDK 入口 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 180–237 | 2508–2565 | 部署与运行条件 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 238–277 | 2566–2605 | 阅读地址；下划线与光域缓慢运动 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |
| 278–293 | 2606–2621 | 结尾保持；BGM 收尾与柔和提示音 | 阶段起点由前阶段终点 + 1 推导；阅读段保留微动。 |

Dead air：最后 authored 动作至出口前保持 ≤22f；之后持续背景/状态微动。pop ζ=0.700；smooth ζ=0.919，均来自上方计算器。

## 帧数与音频验证

```text
TOTAL = 222 + 330 + 414 + 354 + 330 + 426 + 336 + 294 - (7 × 12)
      = 2706 - 84
      = 2622 frames / 30 fps = 87.40 seconds
Root durationInFrames = SCENE_TIMING.TOTAL = 2622（已实现）
```

最终版全片无旁白。BGM 覆盖 0–2621，末尾 1.1 秒淡出；ffprobe 核对时长，ebur128 核对响度。

## 视觉焦点与短提示（最终无旁白版本）

以下数据直接来自 src/guides.json；旧分镜动作时间仍保留为画面结构。提示文字和焦点在每次切换的前后 8–10 帧淡出/进入。

### 设备自治，协议连接

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 0–39 | 0–39 | 先看两端：手机发出请求，Mac 处理本机文件 |
| 40–89 | 40–89 | 任务通过自己的中枢交给另一台设备 |
| 90–209 | 90–209 | 同一个中枢，也提供共享记忆 |

### 创建一次，路由到目标设备

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 12–109 | 222–319 | ① 写明目标设备和指令 |
| 110–179 | 320–389 | ② 中枢保存任务：queued |
| 180–249 | 390–459 | ③ 通知目标设备，等待 Worker 领取 |
| 250–317 | 460–527 | ④ 相同幂等键，复用同一创建结果 |

### 原子领取，本机执行

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 12–109 | 540–637 | ① 原子领取：多个 Worker 不抢同一行 |
| 110–189 | 638–717 | ② 签发本次 attempt 和 lease_token |
| 190–265 | 718–793 | ③ 本机执行，心跳持续续租 |
| 266–335 | 794–863 | ④ 旧令牌提交更新，会被拒绝 |
| 336–401 | 864–929 | ⑤ 不确定就标记 unknown；重试有条件 |

### 事件可续接，结果有回执

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 12–105 | 942–1035 | ① 进度与结果按事件序列回传 |
| 106–179 | 1036–1109 | ② 断线后，用游标补取事件 |
| 180–247 | 1110–1177 | ③ 收到完成结果，再确认回执 |
| 248–341 | 1178–1271 | ④ 文件走附件通道；任务只保留引用 |

### 云端把经历整理成记忆

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 12–105 | 1284–1377 | ① 对话、任务结果、观察进入云端 |
| 106–177 | 1378–1449 | ② 先形成事件摘要 |
| 178–249 | 1450–1521 | ③ 提取长期事实，去重并合并 |
| 250–317 | 1522–1589 | ④ 保存事件与长期记忆，供之后检索 |

### 按作用域检索，按预算组装

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 12–105 | 1602–1695 | ① 三层作用域：global / device / agent |
| 106–177 | 1696–1767 | ② 手机保存的全局偏好，Mac 也能检索 |
| 178–249 | 1768–1839 | ③ 结合关键词、可选向量、近期与重要度 |
| 250–321 | 1840–1911 | ④ 在 max_chars 预算内选择内容 |
| 322–413 | 1912–2003 | ⑤ 事实、事件与设备边界，进入新会话上下文 |

### 把设备边界带给下一次任务

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 12–109 | 2016–2113 | ① 做不了的任务，返回 declined 和原因 |
| 110–181 | 2114–2185 | ② 符合规则的结果，形成共享边界记忆 |
| 182–249 | 2186–2253 | ③ 下次检索时，把边界交给 Agent 判断 |
| 250–323 | 2254–2327 | ④ 一次性拒绝，可以跳过长期学习 |

### AnyLink Agent

| 本地帧 | 绝对帧 | 引导内容 |
|---|---|---|
| 12–59 | 2340–2387 | 开放协议 · 云端共享记忆 · 本机自主执行 |
| 60–179 | 2388–2507 | 从仓库里的协议文档与 SDK 开始 |
| 180–281 | 2508–2609 | 自部署中枢；自动记忆需模型；执行设备需在线 |
