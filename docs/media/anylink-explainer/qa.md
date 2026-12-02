# Explainer validation

- Final format: 1920×1080, H.264/AAC, 30 fps, 2622 frames, 87.403 seconds including the audio container duration.
- No narration: the composition includes one original 132 BPM instrumental and quiet synthesized UI cues. The initial voice draft and speech assets are excluded from the project and publication.
- Visual guidance: 32 synchronized beats, numbered focus outlines, moving task/token/event/memory cards, Chinese short prompts and matching English explanations. The overview image is extracted from the encoded final MP4.
- All eight scenes were rendered and visually inspected. Checks corrected an intro arrow crossing a device label, an overflowing execution note, crowded memory-context text, and a progress line crossing the outro title.
- Final encoded frames checked at 5.50, 13.33, 30.33, 41.67, 52.60, 65.50, 77.00 and 84.67 seconds. The final outro has no progress line across the title.
- Audio master: instrumental measured -14.1 LUFS integrated, -1.6 dBFS true peak before final encoding/mixing. The full video decodes successfully; the final mix measures -15.0 LUFS integrated and -2.6 dBFS true peak.
- `npm --prefix examples/explainer-video run check` and `npm --prefix examples/explainer-video run build` pass.
- Dependency audit reports zero known vulnerabilities after pinning the patched ws 8.23.1 transitive dependency.
- Public source audit passes. The MP4 is published as a release asset; the repository includes the source, local music/fonts/cues and a 12-second GIF excerpt.

Chinese and English guide timing is authored against the animation, not a speech transcript. The video is an illustrated explanation of the implementation, not recorded UI or a benchmark. Model-backed memory extraction and optional embeddings require the corresponding server configuration.
