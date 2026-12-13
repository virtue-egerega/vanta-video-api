# Scene Image Generation

Generate a keyframe image for every scene in parallel, conditioned on locked character references.

- [ ] Claude scene prompt generator: scene data + character bible → Flux prompt
- [ ] Scene image generation jobs (parallel, 5 concurrent max via BullMQ concurrency setting)
- [ ] SSE progress stream endpoint: per-scene status (queued / generating / done / failed)
- [ ] Scene image review UI: approve or trigger regeneration per scene
