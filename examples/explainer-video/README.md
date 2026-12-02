# AnyLink protocol and cloud memory explainer

An original 87.4-second illustrated workflow: 1920×1080, 30 fps, Chinese and English visual guidance, and an energetic instrumental soundtrack, without narration. It follows task creation, worker leases, event receipts, memory ingestion, scoped retrieval and boundary learning. It explains the implementation; it is not recorded UI or a benchmark.

From this directory, with Node.js 22.13+ or 24+:

```bash
npm ci
npm run dev
```

Open the local Studio URL printed by Remotion and select `AnyLinkExplainer`. The `music` prop controls the instrumental track. There is no narration track. Fonts, music and synthesized cues are local assets, so rendering makes no model API calls.

```bash
npm run check
npm run build
npm run render
```

The MP4 is written to the repository's ignored `artifacts/anylink-explainer/` directory. Remotion downloads its official render browser on the first render.

Content and duration come from [scenes.json](../../docs/media/anylink-explainer/scenes.json); all transition overlaps are subtracted from the total. [The script](../../docs/media/anylink-explainer/script-anylink.md) records the implementation evidence and conditions. The 32 visual guide beats use Remotion's `Caption` JSON shape plus focus coordinates. Their timings follow the animation steps; they are not speech transcripts. Regenerate with `node scripts/prepare-guides.mjs`.

Source is split into scenes, reusable SVG/React primitives, a shared theme, captions, and the audiovisual timeline. See [asset provenance and font licenses](public/ASSETS.md). Original code is MIT; font licenses accompany the subsets. The dependency override selects patched `ws` 8.23.1 without changing Remotion's version.

Production used the official Remotion rules for compositions, parameters, metadata, sequencing, transitions, local fonts, audio and captions. Design and frame calculations live in `docs/media/anylink-explainer/` at the repository root.

The original 132 BPM instrumental can be regenerated with `node scripts/make-bgm.mjs`, followed by FFmpeg loudness normalization to -14 LUFS and MP3 encoding into `public/bgm.mp3`. No speech or third-party music samples are used.
