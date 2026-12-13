# Assembly

Stitch video clips, mix dialogue audio, and render the final MP4. No AI models — deterministic FFmpeg.

- [ ] FFmpeg Python worker: Dockerfile + BullMQ job consumer
- [ ] Video clip concat with crossfade (0.3 s) using FFmpeg concat demuxer
- [ ] Dialogue audio mixing: each line placed at calculated timestamp per scene
- [ ] Final MP4 export (H.264 1080p ~8 Mbps) → upload to R2 → generate signed download URL
